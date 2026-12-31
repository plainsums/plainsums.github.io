/* Pure calculation functions. No DOM. Works in browsers (window.Calc) and Node (module.exports). */
(function (root) {
  function r2(x) { return Math.round((x + Number.EPSILON) * 100) / 100; }
  function num(x) { var n = parseFloat(x); return isFinite(n) ? n : 0; }

  function invoiceTotals(items, discountPct, taxPct) {
    var sub = 0;
    var lines = items.map(function (i) {
      var t = r2(num(i.qty) * num(i.price));
      sub += t;
      return t;
    });
    sub = r2(sub);
    var discount = r2(sub * num(discountPct) / 100);
    var taxable = r2(sub - discount);
    var tax = r2(taxable * num(taxPct) / 100);
    return { lines: lines, subtotal: sub, discount: discount, taxable: taxable, tax: tax, total: r2(taxable + tax) };
  }

  /* debts: [{name, balance, apr (percent), min}]; strategy: 'snowball' | 'avalanche'.
     Each month: interest = balance * apr/12 on every debt; every debt gets its minimum
     (or what is left of it); all remaining money of the fixed pool goes to the priority debt. */
  function debtPayoff(debts, extra, strategy, maxMonths) {
    maxMonths = maxMonths || 600;
    var ds = [];
    debts.forEach(function (d, idx) {
      var b = num(d.balance);
      if (b > 0) ds.push({ idx: idx, name: d.name || '', bal: b, apr: num(d.apr) / 100, mn: Math.max(0, num(d.min)), orig: b });
    });
    var pool = ds.reduce(function (s, d) { return s + d.mn; }, 0) + Math.max(0, num(extra));
    var pr = ds.slice().sort(strategy === 'snowball'
      ? function (a, b) { return a.orig - b.orig || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0); }
      : function (a, b) { return b.apr - a.apr || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0); });
    var total = function () { return ds.reduce(function (s, d) { return s + d.bal; }, 0); };
    var interest = 0, paid = 0, month = 0, rows = [], cleared = {};
    while (total() > 0.005 && month < maxMonths) {
      month++;
      var mi = 0, mp = 0;
      ds.forEach(function (d) { var i = d.bal * d.apr / 12; d.bal += i; mi += i; });
      var avail = pool;
      ds.forEach(function (d) { var p = Math.min(d.mn, d.bal); d.bal -= p; avail -= p; mp += p; });
      pr.forEach(function (d) { var p = Math.max(0, Math.min(avail, d.bal)); d.bal -= p; avail -= p; mp += p; });
      interest += mi; paid += mp;
      var per = {};
      ds.forEach(function (d) {
        per[d.idx] = d.bal <= 0.005 ? 0 : d.bal;
        if (d.bal <= 0.005 && cleared[d.idx] === undefined) cleared[d.idx] = month;
      });
      rows.push({ n: month, payment: mp, interest: mi, principal: mp - mi, balance: total(), perDebt: per });
    }
    var done = total() <= 0.005;
    return { months: done ? month : null, interest: r2(interest), paid: r2(paid), pool: pool, rows: rows, clearedMonth: cleared, order: pr.map(function (d) { return d.idx; }), done: done };
  }

  function budget503020(income, needs, wants, savings) {
    income = num(income);
    var t = { needs: income * 0.5, wants: income * 0.3, savings: income * 0.2 };
    var a = { needs: num(needs), wants: num(wants), savings: num(savings) };
    var out = { targets: t, actual: a, pct: {}, diff: {} };
    ['needs', 'wants', 'savings'].forEach(function (k) {
      out.pct[k] = income > 0 ? a[k] / income * 100 : 0;
      out.diff[k] = a[k] - t[k];
    });
    out.unallocated = income - a.needs - a.wants - a.savings;
    return out;
  }

  /* Acklam inverse normal CDF approximation (relative error < 1.2e-9) */
  function invNorm(p) {
    var a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
    var b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01];
    var c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
    var d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00];
    var pl = 0.02425, q, r;
    if (p <= 0 || p >= 1) return NaN;
    if (p < pl) { q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    if (p > 1 - pl) { q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    q = p - 0.5; r = q * q;
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }

  /* d = average daily demand, sdD = std dev of daily demand, L = lead time (days),
     sdL = std dev of lead time (days), service = cycle service level in percent */
  function reorder(d, sdD, L, sdL, service) {
    d = num(d); sdD = num(sdD); L = num(L); sdL = num(sdL);
    var p = Math.min(Math.max(num(service), 50), 99.99) / 100;
    var z = invNorm(p);
    var safety = z * Math.sqrt(L * sdD * sdD + d * d * sdL * sdL);
    var demandLT = d * L;
    return { z: z, safety: safety, demandLT: demandLT, rop: demandLT + safety };
  }

  function hourlyRate(netIncome, expenses, taxPct, hoursPerWeek, weeksOff) {
    netIncome = num(netIncome); expenses = num(expenses);
    var t = Math.min(Math.max(num(taxPct), 0), 95) / 100;
    var weeks = Math.max(0, 52 - num(weeksOff));
    var hours = num(hoursPerWeek) * weeks;
    var revenue = netIncome / (1 - t) + expenses;
    return { revenue: revenue, hours: hours, rate: hours > 0 ? revenue / hours : NaN, tax: (revenue - expenses) * t, monthly: revenue / 12, weeks: weeks };
  }

  /* mode: 'price' (cost+price), 'margin' (cost+margin%), 'markup' (cost+markup%) */
  function margin(mode, cost, value) {
    cost = num(cost); value = num(value);
    var price;
    if (mode === 'price') price = value;
    else if (mode === 'margin') price = value < 100 ? cost / (1 - value / 100) : NaN;
    else price = cost * (1 + value / 100);
    var profit = price - cost;
    return { cost: cost, price: price, profit: profit, margin: price !== 0 ? profit / price * 100 : NaN, markup: cost !== 0 ? profit / cost * 100 : NaN };
  }

  /* mode 'add': amount is net (before tax) -> gross. mode 'remove': amount is gross (tax included) -> net. */
  function vat(amount, ratePct, mode) {
    amount = num(amount); var r = num(ratePct) / 100, net, gross;
    if (mode === 'remove') { gross = amount; net = gross / (1 + r); } else { net = amount; gross = net * (1 + r); }
    return { net: net, tax: gross - net, gross: gross, netR: r2(net), taxR: r2(gross - net), grossR: r2(gross) };
  }

  /* Break-even: fixed costs per period, price and variable cost per unit, optional target profit. */
  function breakeven(fixed, price, varCost, target) {
    fixed = num(fixed); price = num(price); varCost = num(varCost); target = Math.max(0, num(target));
    var cm = price - varCost;
    if (!(price > 0) || !(cm > 0)) return { ok: false, cm: cm };
    var exact = (fixed + target) / cm, units = Math.ceil(exact - 1e-9);
    return { ok: true, cm: cm, cmRatio: cm / price * 100, unitsExact: exact, units: units, revenue: exact * price, revenueAtUnits: units * price, profitAtUnits: units * cm - fixed };
  }

  /* Savings goal: end-of-month deposits, monthly compounding at apr/12. Returns the monthly deposit needed. */
  function savingsGoal(target, current, months, aprPct) {
    target = num(target); current = num(current); months = Math.floor(num(months)); var r = num(aprPct) / 1200;
    if (!(months >= 1)) return { ok: false };
    var growth = Math.pow(1 + r, months), fvCurrent = current * growth, gap = target - fvCurrent, pmt;
    if (gap <= 0) pmt = 0;
    else if (r === 0) pmt = gap / months;
    else pmt = gap * r / (growth - 1);
    var deposits = pmt * months;
    return { ok: true, months: months, monthly: pmt, deposits: deposits, currentGrows: fvCurrent, interest: target > fvCurrent ? target - current - deposits : fvCurrent - current, already: gap <= 0 };
  }

  /* Credit card payoff with a fixed monthly payment. Interest = balance x APR/12 added each month, then the payment. */
  function cardPayoff(balance, aprPct, payment, maxMonths) {
    var bal = num(balance), r = num(aprPct) / 1200, pay = num(payment), cap = maxMonths || 1200;
    var interest = 0, paid = 0, month = 0;
    if (bal <= 0) return { done: true, months: 0, interest: 0, paid: 0 };
    while (bal > 0.005 && month < cap) {
      month++;
      var i = bal * r; bal += i; interest += i;
      var p = Math.min(pay, bal);
      if (month === 1 && i >= pay) return { done: false, months: null, interest: null, paid: null, firstInterest: i };
      bal -= p; paid += p;
    }
    var done = bal <= 0.005;
    return { done: done, months: done ? month : null, interest: done ? r2(interest) : null, paid: done ? r2(paid) : null };
  }
  /* Level payment that clears the balance in n months (rounded up to the cent). */
  function cardPaymentFor(balance, aprPct, months) {
    var b = num(balance), r = num(aprPct) / 1200, n = Math.floor(num(months));
    if (!(n >= 1) || !(b > 0)) return NaN;
    var p = r === 0 ? b / n : b * r / (1 - Math.pow(1 + r, -n));
    return Math.ceil(p * 100 - 1e-9) / 100;
  }

  /* Loan payment (amortizing, fixed rate): level monthly payment, totals and a year-by-year schedule. */
  function loanPayment(principal, aprPct, months) {
    var P = num(principal), r = num(aprPct) / 1200, n = Math.round(num(months));
    if (!(n >= 1) || !(P > 0)) return { ok: false };
    var pay = r === 0 ? P / n : P * r / (1 - Math.pow(1 + r, -n));
    var bal = P, years = [], yi = 0, yp = 0;
    for (var k = 1; k <= n; k++) {
      var i = bal * r, p = pay - i; bal -= p; yi += i; yp += p;
      if (k % 12 === 0 || k === n) { years.push({ year: Math.ceil(k / 12), principal: yp, interest: yi, balance: Math.max(0, bal) }); yi = 0; yp = 0; }
    }
    return { ok: true, months: n, payment: pay, total: pay * n, interest: pay * n - P, years: years };
  }

  /* Whole days from ISO date a (due) to ISO date b (paid); UTC so DST never shifts the count. NaN if a date is invalid. */
  function daysBetween(a, b) {
    var pa = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(a)), pb = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(b));
    if (!pa || !pb) return NaN;
    return Math.round((Date.UTC(+pb[1], pb[2] - 1, +pb[3]) - Date.UTC(+pa[1], pa[2] - 1, +pa[3])) / 86400000);
  }
  /* Late payment interest: simple interest, 365-day year, plus an optional fixed recovery fee added once. */
  function lateInterest(amount, ratePct, days, fixedFee) {
    var A = num(amount), r = num(ratePct) / 100, d = Math.max(0, Math.round(num(days))), f = Math.max(0, num(fixedFee));
    if (!(A > 0)) return { ok: false };
    var daily = A * r / 365, interest = daily * d, fee = d > 0 ? f : 0;
    return { ok: true, days: d, daily: daily, interest: interest, fee: fee, claim: interest + fee, total: A + interest + fee };
  }
  /* Discount: one or two stacked % discounts; with a cost, profit before/after and the extra sales needed to keep total profit. */
  function discount(price, pct1, pct2, cost) {
    var P = num(price), d1 = num(pct1) / 100, d2 = num(pct2) / 100, c = num(cost);
    if (!(P > 0) || d1 < 0 || d1 > 1 || d2 < 0 || d2 > 1) return { ok: false };
    var sale = P * (1 - d1) * (1 - d2), res = { ok: true, sale: sale, saving: P - sale, effective: (1 - sale / P) * 100, hasCost: c > 0 };
    if (c > 0) {
      res.profitBefore = P - c; res.profitAfter = sale - c;
      res.marginAfter = sale > 0 ? res.profitAfter / sale * 100 : NaN;
      res.extraSales = res.profitBefore > 0 && res.profitAfter > 0 ? (res.profitBefore / res.profitAfter - 1) * 100 : NaN;
    }
    return res;
  }

  /* Early payment discount (e.g. 2/10 net 30): annual rate of the discount, simple and compounded; with a cost of money,
     the interest on the early payment for the extra days (simple, 365-day year) and the net gain of paying early. */
  function earlyPay(amount, discPct, discDays, netDays, ratePct) {
    var A = num(amount), d = num(discPct) / 100, D = num(discDays), N = num(netDays), r = num(ratePct) / 100;
    if (!(A > 0) || !(d > 0) || !(d < 1) || D < 0 || !(N > D) || r < 0) return { ok: false };
    var pay = A * (1 - d), n = N - D, res = { ok: true, pay: pay, saving: A * d, days: n,
      simple: d / (1 - d) * 365 / n * 100, compound: (Math.pow(1 / (1 - d), 365 / n) - 1) * 100, hasRate: r > 0 };
    if (r > 0) { res.funding = pay * r * n / 365; res.net = res.saving - res.funding; }
    return res;
  }

  function runway(cash, inflow, outflow, growthPct) {
    // month by month: money in grows by growthPct each month (compounded), money out stays flat
    var C = num(cash), I = num(inflow), O = num(outflow), g = num(growthPct) / 100;
    if (!(C >= 0) || !(I >= 0) || !(O >= 0) || !(g > -1)) return { ok: false };
    var c = C, low = C, res = { ok: true, burn: O - I };
    for (var m = 1; m <= 600; m++) {
      var net = I * Math.pow(1 + g, m - 1) - O;
      if (net >= 0 && g >= 0) { res.runsOut = false; res.breakeven = m; res.low = low; return res; }
      if (c + net < 0) { res.runsOut = true; res.months = (m - 1) + c / (-net); return res; }
      c += net; if (c < low) low = c;
    }
    res.runsOut = false; res.breakeven = null; res.low = low; return res;
  }

  var api = { runway: runway, earlyPay: earlyPay, daysBetween: daysBetween, lateInterest: lateInterest, discount: discount, loanPayment: loanPayment, vat: vat, breakeven: breakeven, savingsGoal: savingsGoal, cardPayoff: cardPayoff, cardPaymentFor: cardPaymentFor, r2: r2, num: num, invoiceTotals: invoiceTotals, debtPayoff: debtPayoff, budget503020: budget503020, invNorm: invNorm, reorder: reorder, hourlyRate: hourlyRate, margin: margin };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Calc = api;
})(typeof window !== 'undefined' ? window : this);
