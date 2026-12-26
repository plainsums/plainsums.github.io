(function () {
  var C = window.Calc, K = window.Common, t = K.t, el = K.el, fmt = K.fmt;
  var $ = function (id) { return document.getElementById(id); };
  var box = $('debts');
  var SAMPLE = [[t('Credit card', 'Carte de crédit'), 3200, 24.9, 96], [t('Store card', 'Carte de magasin'), 850, 19.99, 35], [t('Car loan', 'Prêt auto'), 7400, 6.5, 210], [t('Student loan', 'Prêt étudiant'), 12500, 4.8, 140]];

  var uid = 0;
  function field(label, attrs, val) {
    attrs.id = 'debt-f' + (++uid);
    var w = el('div'); w.appendChild(el('label', { 'for': attrs.id }, label));
    var i = el('input', attrs); i.value = val; w.appendChild(i); return w;
  }
  function addDebt(n, b, a, m) {
    var r = el('div', { 'class': 'line' });
    var nw = field(t('Name', 'Nom'), { type: 'text', 'data-f': 'name', maxlength: '40' }, n); nw.className = 'd'; r.appendChild(nw);
    r.appendChild(field(t('Balance', 'Solde'), { type: 'number', inputmode: 'decimal', step: 'any', min: '0', 'data-f': 'balance' }, b));
    r.appendChild(field(t('Interest rate (APR %)', 'Taux annuel (%)'), { type: 'number', inputmode: 'decimal', step: 'any', min: '0', 'data-f': 'apr' }, a));
    var mw = field(t('Minimum payment per month', 'Paiement minimum par mois'), { type: 'number', inputmode: 'decimal', step: 'any', min: '0', 'data-f': 'min' }, m); r.appendChild(mw);
    var rm = el('button', { type: 'button', 'class': 'sec' }, t('Remove', 'Supprimer'));
    rm.addEventListener('click', function () { r.parentNode.removeChild(r); update(); });
    r.appendChild(rm); box.appendChild(r);
  }
  function getDebts() {
    return Array.prototype.map.call(box.children, function (r) {
      var g = function (f) { return r.querySelector('[data-f=' + f + ']').value; };
      return { name: g('name') || t('Debt', 'Dette'), balance: g('balance'), apr: g('apr'), min: g('min') };
    });
  }
  function monthLabel(startVal, n) {
    var p = (startVal || '').split('-'), y = +p[0], m = +p[1];
    if (!y || !m) return '';
    var d = new Date(y, m - 1 + (n - 1), 1);
    return new Intl.DateTimeFormat(K.lang === 'fr' ? 'fr-FR' : 'en-US', { month: 'short', year: 'numeric' }).format(d);
  }
  function summaryCard(title, r, start) {
    var c = el('div', { 'class': 'card' });
    c.appendChild(el('h3', null, title));
    if (!r.done) { c.appendChild(el('p', { 'class': 'err' }, t('Not paid off within 50 years: the payments do not cover the interest. Raise the payments.', 'Non remboursé en 50 ans : les paiements ne couvrent pas les intérêts. Augmentez les paiements.'))); return c; }
    c.appendChild(el('div', { 'class': 'big' }, r.months + ' ' + t('months', 'mois')));
    c.appendChild(el('div', null, t('Debt-free: ', 'Fin des dettes : ') + monthLabel(start, r.months)));
    c.appendChild(el('div', null, t('Total interest: ', 'Intérêts totaux : ') + fmt(r.interest)));
    c.appendChild(el('div', null, t('Total paid: ', 'Total payé : ') + fmt(r.paid)));
    return c;
  }
  function update() {
    var debts = getDebts(), extra = $('extra').value, start = $('start').value;
    var out = $('results'); out.textContent = '';
    var valid = debts.some(function (d) { return C.num(d.balance) > 0; });
    if (!valid) { out.appendChild(el('p', { 'class': 'hint' }, t('Enter at least one debt with a balance above zero.', 'Saisissez au moins une dette avec un solde supérieur à zéro.'))); return; }
    var s = C.debtPayoff(debts, extra, 'snowball'), a = C.debtPayoff(debts, extra, 'avalanche');
    var cards = el('div', { 'class': 'cards' });
    cards.appendChild(summaryCard(t('Snowball (smallest balance first)', 'Boule de neige (plus petit solde d\'abord)'), s, start));
    cards.appendChild(summaryCard(t('Avalanche (highest rate first)', 'Avalanche (taux le plus élevé d\'abord)'), a, start));
    out.appendChild(cards);
    if (s.done && a.done) {
      var diff = C.r2(s.interest - a.interest);
      var msg = diff > 0 ? t('Avalanche saves ' + fmt(diff) + ' in interest with this data.', 'L\'avalanche économise ' + fmt(diff) + ' d\'intérêts avec ces données.')
        : diff < 0 ? t('Snowball costs ' + fmt(-diff) + ' less interest with this data.', 'La boule de neige coûte ' + fmt(-diff) + ' d\'intérêts de moins avec ces données.')
        : t('Both methods cost the same interest with this data.', 'Les deux méthodes coûtent les mêmes intérêts avec ces données.');
      out.appendChild(el('p', null, msg + ' ' + t('Monthly pool (minimums + extra): ', 'Enveloppe mensuelle (minimums + supplément) : ') + fmt(s.pool) + '.'));
    }
    var which = document.querySelector('input[name=strategy]:checked').value;
    var r = which === 'snowball' ? s : a;
    out.appendChild(el('h3', null, t('Month-by-month schedule: ', 'Échéancier mensuel : ') + (which === 'snowball' ? t('snowball', 'boule de neige') : t('avalanche', 'avalanche'))));
    if (!r.done) return;
    var order = r.order.map(function (i) { return debts[i].name; }).join(' > ');
    out.appendChild(el('p', { 'class': 'hint' }, t('Payoff priority: ', 'Ordre de priorité : ') + order));
    var wrap = el('div', { 'class': 'scroll tall' }), tb = el('table'), th = el('thead'), tr = el('tr');
    var heads = [t('Month', 'Mois'), t('Date', 'Date'), t('Paid', 'Payé'), t('Interest', 'Intérêts'), t('Balance', 'Solde')];
    debts.forEach(function (d) { if (C.num(d.balance) > 0) heads.push(d.name); });
    heads.forEach(function (h) { tr.appendChild(el('th', { scope: 'col' }, h)); });
    th.appendChild(tr); tb.appendChild(th);
    var body = el('tbody');
    r.rows.forEach(function (x) {
      var row = el('tr');
      [x.n, monthLabel(start, x.n), fmt(x.payment), fmt(x.interest), fmt(x.balance)].forEach(function (v) { row.appendChild(el('td', null, String(v))); });
      debts.forEach(function (d, i) { if (C.num(d.balance) > 0) row.appendChild(el('td', null, fmt(x.perDebt[i]))); });
      body.appendChild(row);
    });
    tb.appendChild(body); wrap.appendChild(tb); out.appendChild(wrap);
  }
  var now = new Date();
  $('start').value = now.getFullYear() + '-' + ('0' + (now.getMonth() + 1)).slice(-2);
  SAMPLE.forEach(function (s) { addDebt.apply(null, s); });
  $('extra').value = 250;
  $('debt-form').addEventListener('input', update);
  $('debt-form').addEventListener('change', update);
  $('add').addEventListener('click', function () { addDebt('', '', '', ''); update(); });
  $('clear').addEventListener('click', function () { box.textContent = ''; addDebt('', '', '', ''); $('extra').value = 0; update(); });
  update();
})();
