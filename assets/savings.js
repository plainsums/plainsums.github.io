(function () {
  var C = window.Calc, K = window.Common, t = K.t, el = K.el, fmt = K.fmt;
  var $ = function (id) { return document.getElementById(id); };
  function card(title, big, sub) {
    var c = el('div', { 'class': 'card' }); c.appendChild(el('h3', null, title)); c.appendChild(el('div', { 'class': 'big' }, big)); if (sub) c.appendChild(el('div', { 'class': 'hint' }, sub)); return c;
  }
  function update() {
    var out = $('results'); out.textContent = '';
    if ($('target').value === '' || $('months').value === '') { out.appendChild(el('p', { 'class': 'hint' }, t('Enter a target amount and a number of months.', 'Saisissez un objectif et un nombre de mois.'))); return; }
    var r = C.savingsGoal($('target').value, $('current').value, $('months').value, $('apr').value);
    if (!r.ok) { out.appendChild(el('p', { 'class': 'err' }, t('Enter at least 1 month.', 'Saisissez au moins 1 mois.'))); return; }
    if (r.already) { out.appendChild(el('p', { 'class': 'pos' }, t('You are already on track: your current savings alone reach the target by then. Nothing more is needed.', 'Vous y êtes déjà : votre épargne actuelle suffit à atteindre l\'objectif d\'ici là. Rien de plus n\'est nécessaire.'))); return; }
    var d = new Date(); d.setMonth(d.getMonth() + r.months);
    var when = new Intl.DateTimeFormat(K.lang === 'fr' ? 'fr-FR' : 'en-US', { month: 'long', year: 'numeric' }).format(d);
    var cards = el('div', { 'class': 'cards c3' });
    cards.appendChild(card(t('Save per month', 'À épargner par mois'), fmt(r.monthly), t('For ', 'Pendant ') + r.months + t(' months, until ', ' mois, jusqu\'à ') + when));
    cards.appendChild(card(t('Total you deposit', 'Total que vous versez'), fmt(r.deposits)));
    cards.appendChild(card(t('Interest earned (estimate)', 'Intérêts gagnés (estimation)'), fmt(r.interest)));
    out.appendChild(cards);
    out.appendChild(el('p', { 'class': 'hint' }, t('Assumes one deposit at the end of each month, monthly compounding and a constant rate. Real accounts vary, and interest may be taxable.', 'Suppose un versement à la fin de chaque mois, des intérêts composés mensuellement et un taux constant. Les comptes réels varient et les intérêts peuvent être imposables.')));
  }
  $('sv-form').addEventListener('input', update);
  $('sv-form').addEventListener('change', update);
  update();
})();
