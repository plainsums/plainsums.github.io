(function () {
  var C = window.Calc, K = window.Common, t = K.t, el = K.el, fmt = K.fmt;
  var $ = function (id) { return document.getElementById(id); };
  function card(title, big, sub) {
    var c = el('div', { 'class': 'card' }); c.appendChild(el('h3', null, title)); c.appendChild(el('div', { 'class': 'big' }, big)); if (sub) c.appendChild(el('div', { 'class': 'hint' }, sub)); return c;
  }
  function update() {
    var out = $('results'); out.textContent = '';
    var ids = ['fixed', 'price', 'vc'];
    if (ids.some(function (i) { return $(i).value === ''; })) { out.appendChild(el('p', { 'class': 'hint' }, t('Enter fixed costs, price and variable cost per unit.', 'Saisissez les coûts fixes, le prix et le coût variable par unité.'))); return; }
    var r = C.breakeven($('fixed').value, $('price').value, $('vc').value, $('target').value);
    if (!r.ok) { out.appendChild(el('p', { 'class': 'err' }, t('The price must be higher than the variable cost per unit, otherwise each sale loses money and there is no break-even point.', 'Le prix doit dépasser le coût variable par unité, sinon chaque vente perd de l\'argent et il n\'y a pas de seuil de rentabilité.'))); return; }
    var hasT = C.num($('target').value) > 0;
    var cards = el('div', { 'class': 'cards' });
    cards.appendChild(card(hasT ? t('Units for your target profit', 'Unités pour le bénéfice visé') : t('Break-even units', 'Seuil de rentabilité (unités)'), fmt(r.units, 0), t('Rounded up from ', 'Arrondi au supérieur de ') + fmt(r.unitsExact, 2)));
    cards.appendChild(card(t('Revenue needed', 'Chiffre d\'affaires nécessaire'), fmt(r.revenue), t('At ', 'À ') + fmt(r.revenueAtUnits) + t(' with whole units', ' avec des unités entières')));
    cards.appendChild(card(t('Contribution per unit', 'Marge sur coût variable par unité'), fmt(r.cm), fmt(r.cmRatio, 1) + t('% of the price', ' % du prix')));
    cards.appendChild(card(t('Profit at that volume', 'Bénéfice à ce volume'), fmt(r.profitAtUnits), hasT ? t('Target: ', 'Objectif : ') + fmt(C.num($('target').value)) : t('Close to zero by definition', 'Proche de zéro par définition')));
    out.appendChild(cards);
    var cap = C.num($('cap').value);
    if (cap > 0) out.appendChild(el('p', null, r.units <= cap ? t('That is ' + fmt(r.units / cap * 100, 0) + '% of your capacity of ' + fmt(cap, 0) + ' units per period.', 'Cela représente ' + fmt(r.units / cap * 100, 0) + ' % de votre capacité de ' + fmt(cap, 0) + ' unités par période.') : t('That is above your capacity of ' + fmt(cap, 0) + ' units per period: at this price and cost you cannot break even within that capacity.', 'C\'est supérieur à votre capacité de ' + fmt(cap, 0) + ' unités par période : à ce prix et ce coût, vous ne pouvez pas atteindre le seuil dans cette capacité.')));
  }
  $('be-form').addEventListener('input', update);
  $('be-form').addEventListener('change', update);
  update();
})();
