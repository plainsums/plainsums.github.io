(function () {
  var C = window.Calc, K = window.Common, t = K.t, el = K.el, fmt = K.fmt;
  var $ = function (id) { return document.getElementById(id); };
  function card(title, big, sub) {
    var c = el('div', { 'class': 'card' }); c.appendChild(el('h3', null, title)); c.appendChild(el('div', { 'class': 'big' }, big)); if (sub) c.appendChild(el('div', { 'class': 'hint' }, sub)); return c;
  }
  function sync() {
    var m = $('mode').value;
    $('w-pay').hidden = m !== 'payment';
    $('w-months').hidden = m !== 'target';
  }
  function update() {
    sync();
    var out = $('results'); out.textContent = '';
    var m = $('mode').value, bal = C.num($('bal').value), apr = $('apr').value;
    var need = m === 'payment' ? $('pay').value : $('months').value;
    if ($('bal').value === '' || apr === '' || need === '') { out.appendChild(el('p', { 'class': 'hint' }, t('Fill in all the fields to see results.', 'Remplissez tous les champs pour voir les résultats.'))); return; }
    if (!(bal > 0)) { out.appendChild(el('p', { 'class': 'hint' }, t('Enter a balance above zero.', 'Saisissez un solde supérieur à zéro.'))); return; }
    var pay = m === 'payment' ? C.num($('pay').value) : C.cardPaymentFor(bal, apr, $('months').value);
    if (!isFinite(pay)) { out.appendChild(el('p', { 'class': 'err' }, t('Enter at least 1 month.', 'Saisissez au moins 1 mois.'))); return; }
    var r = C.cardPayoff(bal, apr, pay);
    if (!r.done) {
      out.appendChild(el('p', { 'class': 'err' }, t('This payment does not pay the card off: the first month\'s interest is about ' + fmt(r.firstInterest || bal * C.num(apr) / 1200) + ', so the payment must be higher than that for the balance to fall.', 'Ce paiement ne rembourse pas la carte : les intérêts du premier mois sont d\'environ ' + fmt(r.firstInterest || bal * C.num(apr) / 1200) + ', le paiement doit donc être supérieur pour que le solde baisse.')));
      return;
    }
    var d = new Date(); d.setMonth(d.getMonth() + r.months);
    var when = new Intl.DateTimeFormat(K.lang === 'fr' ? 'fr-FR' : 'en-US', { month: 'long', year: 'numeric' }).format(d);
    var cards = el('div', { 'class': 'cards c3' });
    cards.appendChild(card(m === 'target' ? t('Payment needed per month', 'Paiement mensuel nécessaire') : t('Time to pay off', 'Durée de remboursement'), m === 'target' ? fmt(pay) : r.months + ' ' + t('months', 'mois'), t('Done by about ', 'Terminé vers ') + when + (r.months >= 12 ? ' (' + fmt(r.months / 12, 1) + t(' years)', ' ans)') : '')));
    cards.appendChild(card(t('Total interest', 'Intérêts totaux'), fmt(r.interest)));
    cards.appendChild(card(t('Total paid', 'Total payé'), fmt(r.paid), fmt(r.interest / bal * 100, 0) + t('% of the starting balance went to interest', ' % du solde initial en intérêts')));
    out.appendChild(cards);
    out.appendChild(el('p', { 'class': 'hint' }, t('Assumes a fixed APR, no new purchases, no fees and interest charged monthly at APR/12. Your statement may differ (daily compounding, grace periods, minimum-payment rules).', 'Suppose un TAEG fixe, aucun nouvel achat, aucuns frais et des intérêts mensuels au taux annuel/12. Votre relevé peut différer (calcul quotidien, délais de grâce, règles de paiement minimum).')));
  }
  $('cc-form').addEventListener('input', update);
  $('cc-form').addEventListener('change', update);
  update();
})();
