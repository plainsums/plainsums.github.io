(function () {
  var C = window.Calc, K = window.Common, t = K.t, el = K.el, fmt = K.fmt;
  var $ = function (id) { return document.getElementById(id); };
  function card(title, big, sub) {
    var c = el('div', { 'class': 'card' }); c.appendChild(el('h3', null, title)); c.appendChild(el('div', { 'class': 'big' }, big)); if (sub) c.appendChild(el('div', { 'class': 'hint' }, sub)); return c;
  }
  function update() {
    var out = $('results'); out.textContent = '';
    if ($('amount').value === '' || $('apr').value === '' || $('years').value === '') { out.appendChild(el('p', { 'class': 'hint' }, t('Fill in all the fields to see results.', 'Remplissez tous les champs pour voir les résultats.'))); return; }
    var months = Math.round(C.num($('years').value) * 12);
    var r = C.loanPayment($('amount').value, $('apr').value, months);
    if (!r.ok) { out.appendChild(el('p', { 'class': 'err' }, t('Enter an amount above zero and a term of at least one month (0.1 years).', 'Saisissez un montant supérieur à zéro et une durée d\'au moins un mois (0,1 an).'))); return; }
    var P = C.num($('amount').value);
    var cards = el('div', { 'class': 'cards c3' });
    cards.appendChild(card(t('Monthly payment', 'Mensualité'), fmt(r.payment), t('For ', 'Pendant ') + r.months + t(' months', ' mois')));
    cards.appendChild(card(t('Total interest', 'Coût des intérêts'), fmt(r.interest), fmt(r.interest / P * 100, 1) + t('% of the amount borrowed', ' % du montant emprunté')));
    cards.appendChild(card(t('Total repaid', 'Total remboursé'), fmt(r.total)));
    out.appendChild(cards);
    out.appendChild(el('h3', null, t('Year by year', 'Année par année')));
    var wrap = el('div', { 'class': 'scroll tall' }), tb = el('table'), th = el('thead'), tr = el('tr');
    [t('Year', 'Année'), t('Principal repaid', 'Capital remboursé'), t('Interest paid', 'Intérêts payés'), t('Balance at year end', 'Capital restant dû')].forEach(function (h) { tr.appendChild(el('th', { scope: 'col' }, h)); });
    th.appendChild(tr); tb.appendChild(th);
    var body = el('tbody');
    r.years.forEach(function (y) {
      var row = el('tr');
      [y.year, fmt(y.principal), fmt(y.interest), fmt(y.balance)].forEach(function (v) { row.appendChild(el('td', null, String(v))); });
      body.appendChild(row);
    });
    tb.appendChild(body); wrap.appendChild(tb); out.appendChild(wrap);
    out.appendChild(el('p', { 'class': 'hint' }, t('Assumes a fixed rate, monthly payments, interest charged monthly at the annual rate/12, and no fees or insurance. Lenders round payments to the cent, so their figures can differ by a few cents.', 'Suppose un taux fixe, des mensualités constantes, des intérêts mensuels au taux annuel/12, sans frais ni assurance. Les banques arrondissent au centime : leurs chiffres peuvent différer de quelques centimes.')));
  }
  $('loan-form').addEventListener('input', update);
  $('loan-form').addEventListener('change', update);
  update();
})();
