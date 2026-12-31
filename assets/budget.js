(function () {
  var C = window.Calc, K = window.Common, t = K.t, el = K.el, fmt = K.fmt;
  var $ = function (id) { return document.getElementById(id); };
  function update() {
    var inc = C.num($('income').value), out = $('results'); out.textContent = '';
    if (inc <= 0) { out.appendChild(el('p', { 'class': 'hint' }, t('Enter your monthly after-tax income to see your 50/30/20 targets.', 'Saisissez votre revenu mensuel net pour voir vos objectifs 50/30/20.'))); return; }
    var hasActual = ['needs', 'wants', 'savings'].some(function (k) { return $(k).value !== ''; });
    var r = C.budget503020(inc, $('needs').value, $('wants').value, $('savings').value);
    var names = {
      needs: [t('Needs (50%)', 'Besoins (50 %)'), t('rent, food, utilities, insurance, minimum debt payments', 'loyer, alimentation, charges, assurance, paiements minimums de dettes')],
      wants: [t('Wants (30%)', 'Envies (30 %)'), t('dining out, hobbies, subscriptions, travel', 'restaurants, loisirs, abonnements, voyages')],
      savings: [t('Savings and extra debt payments (20%)', 'Épargne et remboursement de dettes en plus (20 %)'), t('emergency fund, investing, extra debt payments', 'fonds d\'urgence, placements, remboursements supplémentaires')]
    };
    var cards = el('div', { 'class': 'cards c3' });
    ['needs', 'wants', 'savings'].forEach(function (k) {
      var c = el('div', { 'class': 'card' });
      c.appendChild(el('h3', null, names[k][0]));
      c.appendChild(el('div', { 'class': 'big' }, fmt(r.targets[k])));
      c.appendChild(el('div', { 'class': 'hint' }, names[k][1]));
      if (hasActual) {
        c.appendChild(el('div', null, t('Your plan: ', 'Votre budget : ') + fmt(r.actual[k]) + ' (' + fmt(r.pct[k], 1) + '%)'));
        var bar = el('div', { 'class': 'bar', role: 'img', 'aria-label': fmt(r.pct[k], 1) + '%' }), sp = el('span');
        sp.style.width = Math.min(100, r.pct[k]) + '%'; bar.appendChild(sp); c.appendChild(bar);
        var d = r.diff[k], good = k === 'savings' ? d >= 0 : d <= 0;
        c.appendChild(el('div', { 'class': good ? 'pos' : 'neg' }, (d > 0 ? '+' : d < 0 ? '-' : '') + fmt(Math.abs(d)) + ' ' + t('vs target', 'par rapport à l\'objectif')));
      }
      cards.appendChild(c);
    });
    out.appendChild(cards);
    if (hasActual) out.appendChild(el('p', null, t('Not yet assigned: ', 'Non affecté : ') + fmt(r.unallocated) + t(' (income minus the three amounts).', ' (revenu moins les trois montants).')));
  }
  $('budget-form').addEventListener('input', update);
  update();
})();
