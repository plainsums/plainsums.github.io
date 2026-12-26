(function () {
  var C = window.Calc, K = window.Common, t = K.t, el = K.el, fmt = K.fmt;
  var $ = function (id) { return document.getElementById(id); };
  function card(title, big, sub) {
    var c = el('div', { 'class': 'card' }); c.appendChild(el('h3', null, title)); c.appendChild(el('div', { 'class': 'big' }, big)); if (sub) c.appendChild(el('div', { 'class': 'hint' }, sub)); return c;
  }
  function update() {
    var out = $('results'); out.textContent = '';
    var r = C.hourlyRate($('net').value, $('exp').value, $('tax').value, $('hpw').value, $('off').value);
    if (!(r.hours > 0)) { out.appendChild(el('p', { 'class': 'hint' }, t('Enter billable hours per week and weeks off (fewer than 52).', 'Saisissez les heures facturables par semaine et les semaines de congé (moins de 52).'))); return; }
    var cards = el('div', { 'class': 'cards' });
    cards.appendChild(card(t('Minimum hourly rate', 'Taux horaire minimum'), fmt(r.rate), t('to reach your target after expenses and tax', 'pour atteindre votre objectif après charges et impôts')));
    cards.appendChild(card(t('Revenue needed per year', 'Chiffre d\'affaires annuel nécessaire'), fmt(r.revenue), fmt(r.monthly) + t(' per month', ' par mois')));
    cards.appendChild(card(t('Billable hours per year', 'Heures facturables par an'), fmt(r.hours, 0), fmt(r.weeks, 0) + t(' working weeks', ' semaines travaillées')));
    cards.appendChild(card(t('Estimated tax to set aside', 'Impôt estimé à provisionner'), fmt(r.tax), t('on revenue minus expenses', 'sur le chiffre d\'affaires moins les charges')));
    out.appendChild(cards);
    out.appendChild(el('p', { 'class': 'hint' }, t('Treat this as a floor, not a price: add margin for slow months, unpaid admin time and growth.', 'Considérez ce taux comme un plancher, pas un prix : prévoyez une marge pour les mois creux, le temps administratif non facturé et la croissance.')));
  }
  $('rate-form').addEventListener('input', update);
  update();
})();
