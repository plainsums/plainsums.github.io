(function () {
  var C = window.Calc, K = window.Common, t = K.t, el = K.el, fmt = K.fmt;
  var $ = function (id) { return document.getElementById(id); };
  function card(title, big, sub) {
    var c = el('div', { 'class': 'card' }); c.appendChild(el('h3', null, title)); c.appendChild(el('div', { 'class': 'big' }, big)); if (sub) c.appendChild(el('div', { 'class': 'hint' }, sub)); return c;
  }
  function sync() {
    var m = $('mode').value;
    $('lab-value').textContent = m === 'price' ? t('Selling price', 'Prix de vente') : m === 'margin' ? t('Desired margin % (profit / price)', 'Taux de marque souhaité % (marge / prix)') : t('Desired markup % (profit / cost)', 'Taux de marge souhaité % (marge / coût)');
  }
  function update() {
    sync();
    var out = $('results'); out.textContent = '';
    var m = $('mode').value, cost = C.num($('cost').value), val = C.num($('value').value);
    if ($('cost').value === '' || $('value').value === '') { out.appendChild(el('p', { 'class': 'hint' }, t('Enter a cost and a value to see results.', 'Saisissez un coût et une valeur pour voir les résultats.'))); return; }
    if (m === 'margin' && val >= 100) { out.appendChild(el('p', { 'class': 'err' }, t('A margin of 100% or more is impossible.', 'Un taux de marque de 100 % ou plus est impossible.'))); return; }
    var r = C.margin(m, cost, val);
    var cards = el('div', { 'class': 'cards' });
    cards.appendChild(card(t('Selling price', 'Prix de vente'), fmt(r.price)));
    cards.appendChild(card(t('Profit per unit', 'Marge par unité'), fmt(r.profit)));
    cards.appendChild(card(t('Margin (profit / price)', 'Taux de marque (marge / prix)'), fmt(r.margin, 2) + '%'));
    cards.appendChild(card(t('Markup (profit / cost)', 'Taux de marge (marge / coût)'), fmt(r.markup, 2) + '%'));
    out.appendChild(cards);
    var q = C.num($('qty').value);
    if (q > 0) out.appendChild(el('p', null, t('For ', 'Pour ') + fmt(q, 0) + (q === 1 ? t(' unit: revenue ', ' unité : chiffre d\'affaires ') : t(' units: revenue ', ' unités : chiffre d\'affaires ')) + fmt(r.price * q) + t(', cost ', ', coût ') + fmt(r.cost * q) + t(', profit ', ', marge ') + fmt(r.profit * q) + '.'));
  }
  $('margin-form').addEventListener('input', update);
  $('margin-form').addEventListener('change', update);
  update();
})();
