/* Shared helpers: formatting, buy-box link sync. No cookies, no network calls. */
(function () {
  var lang = document.documentElement.lang === 'fr' ? 'fr' : 'en';
  function t(en, fr) { return lang === 'fr' ? fr : en; }
  function fmt(n, dec) {
    if (n === null || n === undefined || !isFinite(n)) return '-';
    dec = dec === undefined ? 2 : dec;
    return new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }).format(n);
  }
  function money(n, cur) {
    if (!isFinite(n)) return '-';
    try {
      return new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-US', { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
    } catch (e) { return fmt(n, 2) + ' ' + cur; }
  }
  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (text !== undefined) e.textContent = text;
    return e;
  }
  window.Common = { lang: lang, t: t, fmt: fmt, money: money, el: el };

  /* Buy boxes and template cards are rendered at build time (build_site.py) with data-product.
     Here the checkout link is re-read from products.js, so a new or removed checkout_url takes effect
     without rebuilding the HTML. No checkout link = the box or card stays hidden. */
  if (!window.PRODUCTS) return;
  var list = window.PRODUCTS.products || [];
  var nodes = document.querySelectorAll('[data-product]');
  Array.prototype.forEach.call(nodes, function (node) {
    var pid = node.getAttribute('data-product'), url = null;
    for (var i = 0; i < list.length; i++) if (list[i].id === pid) url = list[i].checkout_url;
    if (!url) { node.hidden = true; return; }
    Array.prototype.forEach.call(node.querySelectorAll('a[data-checkout]'), function (a) { a.href = url; });
    node.hidden = false;
  });
})();
