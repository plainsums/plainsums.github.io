(function () {
  var C = window.Calc, K = window.Common, t = K.t, el = K.el, fmt = K.fmt;
  var $ = function (id) { return document.getElementById(id); };
  function card(title, big, sub) {
    var c = el('div', { 'class': 'card' }); c.appendChild(el('h3', null, title)); c.appendChild(el('div', { 'class': 'big' }, big)); if (sub) c.appendChild(el('div', { 'class': 'hint' }, sub)); return c;
  }
  function update() {
    var out = $('results'); out.textContent = '';
    if ($('price').value === '' || $('pct').value === '') { out.appendChild(el('p', { 'class': 'hint' }, t('Enter a price and a discount to see results.', 'Saisissez un prix et une remise pour voir les résultats.'))); return; }
    var r = C.discount($('price').value, $('pct').value, $('pct2').value, $('cost').value);
    if (!r.ok) { out.appendChild(el('p', { 'class': 'err' }, t('Enter a price above zero and discounts between 0% and 100%.', 'Saisissez un prix supérieur à zéro et des remises entre 0 % et 100 %.'))); return; }
    var cards = el('div', { 'class': 'cards' });
    cards.appendChild(card(t('Sale price', 'Prix soldé'), fmt(r.sale)));
    cards.appendChild(card(t('Saving', 'Économie'), fmt(r.saving), fmt(r.effective, 2) + t('% off in total', ' % de remise au total')));
    if (r.hasCost) {
      cards.appendChild(card(t('Profit per unit after discount', 'Marge par unité après remise'), fmt(r.profitAfter), t('Before: ', 'Avant : ') + fmt(r.profitBefore) + (isFinite(r.marginAfter) ? t(' · margin now ', ' · taux de marque ') + fmt(r.marginAfter, 1) + t('%', ' %') : '')));
      var extra;
      if (r.profitBefore <= 0) extra = card(t('Extra sales needed', 'Ventes en plus'), '-', t('The original price already makes no profit.', 'Le prix initial ne dégage déjà aucune marge.'));
      else if (r.profitAfter <= 0) extra = card(t('Extra sales needed', 'Ventes en plus'), t('Not possible', 'Impossible'), t('Every sale at this price loses money.', 'Chaque vente à ce prix fait perdre de l\'argent.'));
      else extra = card(t('Extra sales needed', 'Ventes en plus'), '+' + fmt(r.extraSales, 1) + t('%', ' %'), t('To earn the same total profit as before', 'Pour garder la même marge totale qu\'avant'));
      cards.appendChild(extra);
    }
    out.appendChild(cards);
    if (!r.hasCost) out.appendChild(el('p', { 'class': 'hint' }, t('Selling this product? Add your cost per unit to see the profit left after the discount.', 'Vous vendez ce produit ? Ajoutez votre coût par unité pour voir la marge restante après la remise.')));
  }
  $('discount-form').addEventListener('input', update);
  $('discount-form').addEventListener('change', update);
  update();
})();
