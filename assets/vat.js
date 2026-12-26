(function () {
  var C = window.Calc, K = window.Common, t = K.t, el = K.el, fmt = K.fmt;
  var $ = function (id) { return document.getElementById(id); };
  function card(title, big, sub) {
    var c = el('div', { 'class': 'card' }); c.appendChild(el('h3', null, title)); c.appendChild(el('div', { 'class': 'big' }, big)); if (sub) c.appendChild(el('div', { 'class': 'hint' }, sub)); return c;
  }
  function update() {
    var out = $('results'); out.textContent = '';
    var mode = $('mode').value;
    $('lab-amount').textContent = mode === 'add' ? t('Price before tax', 'Prix hors taxes') : t('Price including tax', 'Prix toutes taxes comprises');
    if ($('amount').value === '' || $('rate').value === '') { out.appendChild(el('p', { 'class': 'hint' }, t('Enter an amount and a tax rate to see results.', 'Saisissez un montant et un taux de taxe pour voir les résultats.'))); return; }
    var r = C.vat($('amount').value, $('rate').value, mode);
    var cards = el('div', { 'class': 'cards c3' });
    cards.appendChild(card(t('Price before tax', 'Prix hors taxes'), fmt(r.netR)));
    cards.appendChild(card(t('Tax amount', 'Montant de la taxe'), fmt(r.taxR)));
    cards.appendChild(card(t('Price including tax', 'Prix toutes taxes comprises'), fmt(r.grossR)));
    out.appendChild(cards);
    out.appendChild(el('p', { 'class': 'hint' }, t('Rounded to two decimals. Check the rounding rules of your tax authority for invoices with many lines.', 'Arrondi à deux décimales. Vérifiez les règles d\'arrondi de votre administration fiscale pour les factures à plusieurs lignes.')));
  }
  $('vat-form').addEventListener('input', update);
  $('vat-form').addEventListener('change', update);
  $('rates').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-r]'); if (!b) return;
    $('rate').value = b.getAttribute('data-r'); update();
  });
  update();
})();
