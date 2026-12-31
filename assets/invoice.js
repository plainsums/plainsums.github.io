(function () {
  var C = window.Calc, K = window.Common, t = K.t, el = K.el, KEY = 'invoice-draft-v1';
  var $ = function (id) { return document.getElementById(id); };
  var itemsBox = $('items'), saveTimer, uid = 0;

  function addLine(d, q, p) {
    var row = el('div', { 'class': 'line' }), id = 'ln' + (++uid) + '-';
    var dw = el('div', { 'class': 'd' });
    dw.appendChild(el('label', { 'for': id + 'd' }, t('Description', 'Description')));
    var di = el('input', { type: 'text', 'data-f': 'desc', maxlength: '200', id: id + 'd' }); di.value = d || '';
    dw.appendChild(di); row.appendChild(dw);
    var qw = el('div'); qw.appendChild(el('label', { 'for': id + 'q' }, t('Qty', 'Qté')));
    var qi = el('input', { type: 'number', inputmode: 'decimal', step: 'any', min: '0', 'data-f': 'qty', id: id + 'q' }); qi.value = q === undefined ? '1' : q; qw.appendChild(qi); row.appendChild(qw);
    var pw = el('div'); pw.appendChild(el('label', { 'for': id + 'p' }, t('Unit price', 'Prix unitaire')));
    var pi = el('input', { type: 'number', inputmode: 'decimal', step: 'any', min: '0', 'data-f': 'price', id: id + 'p' }); pi.value = p || ''; pw.appendChild(pi); row.appendChild(pw);
    row.appendChild(el('div', { 'class': 'tot', 'data-f': 'tot' }, ''));
    var rm = el('button', { type: 'button', 'class': 'sec' }, t('Remove', 'Supprimer'));
    rm.addEventListener('click', function () { row.parentNode.removeChild(row); update(); });
    row.appendChild(rm);
    itemsBox.appendChild(row);
  }
  function getItems() {
    return Array.prototype.map.call(itemsBox.children, function (r) {
      return { desc: r.querySelector('[data-f=desc]').value, qty: r.querySelector('[data-f=qty]').value, price: r.querySelector('[data-f=price]').value };
    });
  }
  function state() {
    return { from: $('from').value, to: $('to').value, number: $('number').value, date: $('date').value, due: $('due').value, cur: $('cur').value, disc: $('disc').value, tax: $('tax').value, notes: $('notes').value, items: getItems() };
  }
  function fmtDate(s) {
    if (!s) return '';
    var d = new Date(s + 'T00:00:00');
    return isNaN(d) ? s : new Intl.DateTimeFormat(K.lang === 'fr' ? 'fr-FR' : 'en-GB', { dateStyle: 'long' }).format(d);
  }
  function row(label, value, cls) {
    var d = el('div', cls ? { 'class': cls } : null); d.appendChild(el('span', null, label)); d.appendChild(el('span', null, value)); return d;
  }
  function render(s) {
    var tt = C.invoiceTotals(s.items, s.disc, s.tax);
    var rows = itemsBox.children;
    for (var i = 0; i < rows.length; i++) rows[i].querySelector('[data-f=tot]').textContent = K.money(tt.lines[i], s.cur);
    var doc = $('invoice-doc'); doc.textContent = '';
    doc.appendChild(el('h2', null, t('Invoice', 'Facture') + (s.number ? ' ' + s.number : '')));
    var meta = el('div', { 'class': 'inv-meta' });
    var f = el('div'); f.appendChild(el('strong', null, t('From', 'De'))); f.appendChild(el('div', { 'class': 'pre' }, s.from)); meta.appendChild(f);
    var to = el('div'); to.appendChild(el('strong', null, t('Bill to', 'Facturé à'))); to.appendChild(el('div', { 'class': 'pre' }, s.to)); meta.appendChild(to);
    var dt = el('div');
    if (s.date) dt.appendChild(el('div', null, t('Date: ', 'Date : ') + fmtDate(s.date)));
    if (s.due) dt.appendChild(el('div', null, t('Due: ', 'Échéance : ') + fmtDate(s.due)));
    meta.appendChild(dt);
    doc.appendChild(meta);
    var wrap = el('div', { 'class': 'scroll' }), tb = el('table');
    var th = el('thead'), trh = el('tr');
    [t('Description', 'Description'), t('Qty', 'Qté'), t('Unit price', 'Prix unitaire'), t('Amount', 'Montant')].forEach(function (h) { trh.appendChild(el('th', { scope: 'col' }, h)); });
    th.appendChild(trh); tb.appendChild(th);
    var body = el('tbody');
    s.items.forEach(function (it, i) {
      if (!it.desc && !C.num(it.price)) return;
      var tr = el('tr');
      tr.appendChild(el('td', null, it.desc));
      tr.appendChild(el('td', null, String(C.num(it.qty))));
      tr.appendChild(el('td', null, K.money(C.num(it.price), s.cur)));
      tr.appendChild(el('td', null, K.money(tt.lines[i], s.cur)));
      body.appendChild(tr);
    });
    tb.appendChild(body); wrap.appendChild(tb); doc.appendChild(wrap);
    var tot = el('div', { 'class': 'inv-tot' });
    tot.appendChild(row(t('Subtotal', 'Sous-total'), K.money(tt.subtotal, s.cur)));
    if (tt.discount) tot.appendChild(row(t('Discount', 'Remise') + ' (' + C.num(s.disc) + '%)', '-' + K.money(tt.discount, s.cur)));
    if (C.num(s.tax)) tot.appendChild(row(t('Tax', 'Taxe') + ' (' + C.num(s.tax) + '%)', K.money(tt.tax, s.cur)));
    tot.appendChild(row(t('Total due', 'Total à payer'), K.money(tt.total, s.cur), 'grand'));
    doc.appendChild(tot);
    if (s.notes) doc.appendChild(el('p', { 'class': 'pre' }, s.notes));
  }
  function update() {
    var s = state(); render(s);
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try { localStorage.setItem(KEY, JSON.stringify(s)); $('status').textContent = t('Draft saved in this browser only.', 'Brouillon enregistré dans ce navigateur uniquement.'); }
      catch (e) { $('status').textContent = t('Could not save the draft (browser storage is blocked).', 'Impossible d\'enregistrer le brouillon (stockage du navigateur bloqué).'); }
    }, 400);
  }
  function load(s) {
    ['from', 'to', 'number', 'date', 'due', 'cur', 'disc', 'tax', 'notes'].forEach(function (k) { if (s[k] !== undefined) $(k).value = s[k]; });
    itemsBox.textContent = '';
    (s.items && s.items.length ? s.items : [{}]).forEach(function (i) { addLine(i.desc, i.qty, i.price); });
  }
  function today(offset) { var d = new Date(); d.setDate(d.getDate() + (offset || 0)); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function fresh() {
    load({ from: '', to: '', number: 'INV-001', date: today(), due: today(30), cur: 'USD', disc: '0', tax: '0', notes: '', items: [{ desc: '', qty: '1', price: '' }] });
  }

  var saved = null;
  try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { saved = null; }
  if (saved && saved.items) { load(saved); $('status').textContent = t('Loaded your saved draft.', 'Brouillon enregistré chargé.'); } else fresh();
  render(state());

  $('invoice-form').addEventListener('input', update);
  $('invoice-form').addEventListener('change', update);
  $('add').addEventListener('click', function () { addLine('', '1', ''); update(); });
  $('print').addEventListener('click', function () { window.print(); });
  $('clear').addEventListener('click', function () {
    try { localStorage.removeItem(KEY); } catch (e) {}
    fresh(); render(state()); $('status').textContent = t('Form cleared and saved draft deleted.', 'Formulaire vidé et brouillon supprimé.');
  });
})();
