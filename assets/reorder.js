(function () {
  var C = window.Calc, K = window.Common, t = K.t, el = K.el, fmt = K.fmt;
  var $ = function (id) { return document.getElementById(id); };
  function card(title, big, sub) {
    var c = el('div', { 'class': 'card' }); c.appendChild(el('h3', null, title)); c.appendChild(el('div', { 'class': 'big' }, big)); if (sub) c.appendChild(el('div', { 'class': 'hint' }, sub)); return c;
  }
  function update() {
    var out = $('results'); out.textContent = '';
    var d = C.num($('d').value), L = C.num($('L').value);
    if (d <= 0 || L <= 0) { out.appendChild(el('p', { 'class': 'hint' }, t('Enter average daily demand and lead time (both above zero).', 'Saisissez la demande moyenne par jour et le délai d\'approvisionnement (supérieurs à zéro).'))); return; }
    var r = C.reorder(d, $('sd').value, L, $('sdL').value, $('sl').value);
    var cards = el('div', { 'class': 'cards c3' });
    cards.appendChild(card(t('Safety stock', 'Stock de sécurité'), String(Math.ceil(r.safety - 1e-9)), t('units (exact: ', 'unités (exact : ') + fmt(r.safety) + ', z = ' + fmt(r.z, 3) + ')'));
    cards.appendChild(card(t('Demand during lead time', 'Demande pendant le délai'), fmt(r.demandLT, 1), t('units', 'unités')));
    cards.appendChild(card(t('Reorder point', 'Point de commande'), String(Math.ceil(r.rop - 1e-9)), t('units (exact: ', 'unités (exact : ') + fmt(r.rop) + ')'));
    out.appendChild(cards);
    out.appendChild(el('p', null, t('Place a new order when your stock on hand plus stock already on order falls to ', 'Passez une nouvelle commande quand votre stock disponible plus les commandes en cours descend à ') + Math.ceil(r.rop - 1e-9) + t(' units.', ' unités.')));
  }
  $('reorder-form').addEventListener('input', update);
  update();
})();
