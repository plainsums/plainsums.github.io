(function () {
  var C = window.Calc, K = window.Common, t = K.t, el = K.el, fmt = K.fmt;
  var $ = function (id) { return document.getElementById(id); };
  function card(title, big, sub) {
    var c = el('div', { 'class': 'card' }); c.appendChild(el('h3', null, title)); c.appendChild(el('div', { 'class': 'big' }, big)); if (sub) c.appendChild(el('div', { 'class': 'hint' }, sub)); return c;
  }
  function update() {
    var out = $('results'); out.textContent = '';
    if ($('amount').value === '' || $('disc').value === '' || $('ddays').value === '' || $('ndays').value === '') { out.appendChild(el('p', { 'class': 'hint' }, t('Enter the invoice amount and the payment terms to see results.', 'Saisissez le montant de la facture et les conditions de paiement pour voir les résultats.'))); return; }
    var r = C.earlyPay($('amount').value, $('disc').value, $('ddays').value, $('ndays').value, $('rate').value);
    if (!r.ok) { out.appendChild(el('p', { 'class': 'err' }, t('Enter an amount above zero, a discount between 0% and 100%, and a full-payment delay longer than the discount delay.', 'Saisissez un montant supérieur à zéro, un escompte entre 0 % et 100 %, et un délai de paiement total plus long que le délai de l\'escompte.'))); return; }
    var cards = el('div', { 'class': 'cards' });
    cards.appendChild(card(t('Pay early', 'Paiement anticipé'), fmt(r.pay), t('Saving: ', 'Économie : ') + fmt(r.saving) + t(' for paying ', ' pour ') + fmt(r.days, 0) + t(' days sooner', ' jours d\'avance')));
    cards.appendChild(card(t('Annual rate of the discount', 'Taux annuel de l\'escompte'), fmt(r.simple, 2) + t('%', ' %'), t('Compounded: ', 'Composé : ') + fmt(r.compound, 2) + t('%', ' %')));
    if (r.hasRate) {
      var sub = t('Interest on ', 'Intérêts sur ') + fmt(r.pay) + t(' for ', ' pendant ') + fmt(r.days, 0) + t(' days: ', ' jours : ') + fmt(r.funding);
      if (r.net > 0) cards.appendChild(card(t('Gain from paying early', 'Gain du paiement anticipé'), fmt(r.net), sub));
      else cards.appendChild(card(t('Paying early does not pay', 'Payer en avance n\'est pas rentable'), fmt(r.net), sub));
    }
    out.appendChild(cards);
    out.appendChild(el('p', { 'class': 'hint' }, r.hasRate
      ? t('Paying early comes out ahead whenever your cost of money is below the annual rate of the discount. Sellers: this rate is what offering the discount costs you.', 'Payer en avance est gagnant tant que votre coût de l\'argent est inférieur au taux annuel de l\'escompte. Vendeurs : ce taux est ce que vous coûte l\'escompte offert.')
      : t('Add your cost of money (a loan or overdraft rate, or what your cash earns) to see the gain in money.', 'Ajoutez votre coût de l\'argent (taux d\'emprunt ou de découvert, ou rendement de votre trésorerie) pour voir le gain en argent.')));
  }
  $('earlypay-form').addEventListener('input', update);
  $('earlypay-form').addEventListener('change', update);
  update();
})();
