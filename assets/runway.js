(function () {
  var C = window.Calc, K = window.Common, t = K.t, el = K.el, fmt = K.fmt;
  var $ = function (id) { return document.getElementById(id); };
  function card(title, big, sub) {
    var c = el('div', { 'class': 'card' }); c.appendChild(el('h3', null, title)); c.appendChild(el('div', { 'class': 'big' }, big)); if (sub) c.appendChild(el('div', { 'class': 'hint' }, sub)); return c;
  }
  function monthName(n) {
    var d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + n);
    return new Intl.DateTimeFormat(K.lang === 'fr' ? 'fr-FR' : 'en-US', { month: 'long', year: 'numeric' }).format(d);
  }
  function update() {
    var out = $('results'); out.textContent = '';
    if ($('cash').value === '' || $('out').value === '') { out.appendChild(el('p', { 'class': 'hint' }, t('Enter the cash you have and what goes out each month to see results.', 'Saisissez votre trésorerie et ce qui sort chaque mois pour voir les résultats.'))); return; }
    var r = C.runway($('cash').value, $('in').value, $('out').value, $('growth').value);
    if (!r.ok) { out.appendChild(el('p', { 'class': 'err' }, t('Enter amounts of zero or more, and a monthly growth above -100%.', 'Saisissez des montants positifs ou nuls, et une croissance mensuelle supérieure à -100 %.'))); return; }
    var cards = el('div', { 'class': 'cards' });
    cards.appendChild(card(r.burn > 0 ? t('Net burn this month', 'Consommation nette ce mois-ci') : t('Net gain this month', 'Excédent net ce mois-ci'), fmt(Math.abs(r.burn)), t('Money out minus money in', 'Sorties moins entrées')));
    if (r.runsOut) {
      cards.appendChild(card(t('Cash lasts', 'La trésorerie tient'), fmt(r.months, 1) + t(' months', ' mois'), t('Runs out around ', 'Épuisée vers ') + monthName(Math.floor(r.months))));
    } else if (r.breakeven === 1) {
      cards.appendChild(card(t('Cash does not run out', 'La trésorerie ne s\'épuise pas'), t('Cash-flow positive', 'Flux positif'), t('Money in already covers money out.', 'Les entrées couvrent déjà les sorties.')));
    } else if (r.breakeven) {
      cards.appendChild(card(t('Cash does not run out', 'La trésorerie ne s\'épuise pas'), t('Break-even in month ', 'Équilibre au mois ') + r.breakeven, t('Lowest cash balance: ', 'Trésorerie la plus basse : ') + fmt(r.low)));
    } else {
      cards.appendChild(card(t('Cash lasts', 'La trésorerie tient'), t('50+ years', '50 ans et plus'), t('Lowest cash balance: ', 'Trésorerie la plus basse : ') + fmt(r.low)));
    }
    out.appendChild(cards);
    out.appendChild(el('p', { 'class': 'hint' }, t('Assumes money out stays the same every month and money in changes by the growth rate each month. Real months vary: keep a margin and recheck with real numbers.', 'Suppose des sorties identiques chaque mois et des entrées qui évoluent du taux de croissance chaque mois. Les vrais mois varient : gardez une marge et refaites le calcul avec vos chiffres réels.')));
  }
  $('runway-form').addEventListener('input', update);
  $('runway-form').addEventListener('change', update);
  update();
})();
