(function () {
  var C = window.Calc, K = window.Common, t = K.t, el = K.el, fmt = K.fmt;
  var $ = function (id) { return document.getElementById(id); };
  function card(title, big, sub) {
    var c = el('div', { 'class': 'card' }); c.appendChild(el('h3', null, title)); c.appendChild(el('div', { 'class': 'big' }, big)); if (sub) c.appendChild(el('div', { 'class': 'hint' }, sub)); return c;
  }
  function update() {
    var out = $('results'); out.textContent = '';
    if ($('amount').value === '' || $('rate').value === '' || $('due').value === '' || $('paid').value === '') { out.appendChild(el('p', { 'class': 'hint' }, t('Fill in the amount, the rate and both dates to see results.', 'Remplissez le montant, le taux et les deux dates pour voir les résultats.'))); return; }
    var days = C.daysBetween($('due').value, $('paid').value);
    if (!isFinite(days)) { out.appendChild(el('p', { 'class': 'err' }, t('Enter valid dates.', 'Saisissez des dates valides.'))); return; }
    if (days <= 0) { out.appendChild(el('p', null, t('Paid on or before the due date: the invoice is not late, so no interest is due.', 'Payée au plus tard à l\'échéance : la facture n\'est pas en retard, aucune pénalité n\'est due.'))); return; }
    var r = C.lateInterest($('amount').value, $('rate').value, days, $('fee').value);
    if (!r.ok) { out.appendChild(el('p', { 'class': 'err' }, t('Enter an invoice amount above zero.', 'Saisissez un montant de facture supérieur à zéro.'))); return; }
    var cards = el('div', { 'class': 'cards' });
    cards.appendChild(card(t('Days late', 'Jours de retard'), fmt(r.days, 0), t('Interest per day: ', 'Pénalité par jour : ') + fmt(r.daily)));
    cards.appendChild(card(t('Interest', 'Pénalités'), fmt(r.interest)));
    cards.appendChild(card(t('Total to claim', 'Total à réclamer'), fmt(r.claim), r.fee > 0 ? t('Interest + fixed fee ', 'Pénalités + indemnité ') + fmt(r.fee) : t('Interest only', 'Pénalités seules')));
    cards.appendChild(card(t('Total due with the invoice', 'Total dû avec la facture'), fmt(r.total)));
    out.appendChild(cards);
    out.appendChild(el('p', { 'class': 'hint' }, t('Simple interest on the invoice amount, 365-day year, counted from the day after the due date. Check the rate in your contract or the current statutory rate; this is not legal advice.', 'Intérêts simples sur le montant de la facture, année de 365 jours, à partir du lendemain de l\'échéance. Vérifiez le taux de votre contrat ou le taux légal en vigueur ; ceci n\'est pas un conseil juridique.')));
  }
  $('late-form').addEventListener('input', update);
  $('late-form').addEventListener('change', update);
  update();
})();
