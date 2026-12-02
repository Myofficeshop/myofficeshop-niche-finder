/* MyOfficeShop Niche Finder: analysis logic. Plain JS, works in the browser (window.NF) and Node. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.NF = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var VAT = 0.21;
  var RULES = { minOrders: 5, keepMargin: 0.15, keepProfitPerOrder: 3 };

  function round2(x) { return Math.round((x + Number.EPSILON) * 100) / 100; }
  function ratio(x) { return Math.round(x * 10000) / 10000; }

  // Parse CSV text. Detects , or ; as separator, handles quotes.
  function parseCSV(text) {
    text = String(text).replace(/^﻿/, '');
    var first = text.split(/\r?\n/)[0] || '';
    var sep = (first.split(';').length > first.split(',').length) ? ';' : ',';
    var rows = [], row = [], cell = '', q = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) {
        if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (c === '"') q = false;
        else cell += c;
      } else if (c === '"') q = true;
      else if (c === sep) { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(cell); cell = '';
        if (row.some(function (v) { return v.trim() !== ''; })) rows.push(row);
        row = [];
      } else cell += c;
    }
    row.push(cell);
    if (row.some(function (v) { return v.trim() !== ''; })) rows.push(row);
    return rows;
  }

  var ALIASES = {
    product: ['product', 'product name', 'produs', 'denumire', 'name'],
    category: ['category', 'categorie'],
    channel: ['channel', 'canal', 'marketplace'],
    date: ['date', 'data', 'order date'],
    qty: ['quantity', 'qty', 'cantitate', 'units'],
    price: ['unit price incl vat', 'unit_price_incl_vat', 'price', 'pret', 'pret cu tva'],
    cost: ['unit cost excl vat', 'unit_cost_excl_vat', 'cost', 'cost achizitie', 'cost fara tva'],
    commission: ['commission pct', 'commission_pct', 'commission', 'comision'],
    shipping: ['shipping cost', 'shipping_cost', 'shipping', 'transport'],
    returned: ['returned', 'retur', 'return'],
    customer: ['customer', 'client', 'customer id'],
    order: ['order id', 'order', 'comanda', 'order number']
  };
  var REQUIRED = ['product', 'category', 'qty', 'price', 'cost'];

  function num(v) {
    if (v == null) return NaN;
    var s = String(v).trim().replace(/\s/g, '').replace(/lei|ron/gi, '');
    if (s === '') return NaN;
    if (s.indexOf(',') > -1 && s.indexOf('.') > -1) s = s.replace(/\./g, '').replace(',', '.');
    else if (s.indexOf(',') > -1) s = s.replace(',', '.');
    return parseFloat(s);
  }
  function truthy(v) { return /^(1|yes|da|true|y|returned|retur)$/i.test(String(v || '').trim()); }

  // Turn parsed rows into order lines. Returns { lines, problems, missing }.
  function toLines(rows) {
    var problems = [], lines = [];
    if (!rows.length) return { lines: lines, problems: ['The file is empty.'], missing: REQUIRED.slice() };
    var head = rows[0].map(function (h) { return h.trim().toLowerCase(); });
    var idx = {}, missing = [];
    Object.keys(ALIASES).forEach(function (k) {
      idx[k] = -1;
      ALIASES[k].forEach(function (a) { if (idx[k] < 0 && head.indexOf(a) > -1) idx[k] = head.indexOf(a); });
    });
    REQUIRED.forEach(function (k) { if (idx[k] < 0) missing.push(k); });
    if (missing.length) return { lines: lines, problems: ['Missing columns: ' + missing.join(', ')], missing: missing };
    for (var r = 1; r < rows.length; r++) {
      var x = rows[r], get = function (k) { return idx[k] > -1 ? x[idx[k]] : ''; };
      var qty = num(get('qty')), price = num(get('price')), cost = num(get('cost'));
      if (isNaN(cost)) cost = null;
      if (!(qty > 0) || !(price >= 0) || !(cost === null || cost >= 0)) { problems.push('Row ' + (r + 1) + ' skipped (quantity, price or cost is not a number).'); continue; }
      var comm = num(get('commission')); var ship = num(get('shipping'));
      lines.push({
        product: String(get('product')).trim(), category: String(get('category')).trim() || 'Uncategorised',
        channel: String(get('channel')).trim() || 'unknown', date: String(get('date')).trim(),
        qty: qty, price: price, cost: cost, commission: isNaN(comm) ? 0 : comm, shipping: isNaN(ship) ? 0 : ship,
        returned: truthy(get('returned')), customer: String(get('customer')).trim(), order: String(get('order')).trim() || ('row' + r)
      });
    }
    return { lines: lines, problems: problems, missing: [] };
  }

  // Profit of one line, in lei, excluding VAT.
  // Sold: revenue (price / 1.21) minus goods cost, commission (on the price incl. VAT) and shipping.
  // Returned: no revenue, the goods go back to stock, the shop still pays shipping and commission is refunded.
  function lineProfit(l) {
    if (l.returned) return round2(-l.shipping);
    if (l.cost === null) return null;
    var revenue = l.qty * l.price / (1 + VAT);
    var goods = l.qty * l.cost;
    var commission = l.qty * l.price * l.commission / 100;
    return round2(revenue - goods - commission - l.shipping);
  }
  function lineRevenue(l) { return l.returned ? 0 : round2(l.qty * l.price / (1 + VAT)); }

  function verdict(g, rules) {
    rules = rules || RULES;
    if (g.orders === 0 && g.unknownOrders > 0) return { label: 'Cost missing', code: 'nocost', why: 'No cost entered for these orders, so profit cannot be counted.' };
    if (g.orders < rules.minOrders) return { label: 'Too few orders', code: 'few', why: 'Fewer than ' + rules.minOrders + ' orders. No decision yet.' };
    if (g.profit <= 0) return { label: 'Drop', code: 'drop', why: 'Loses money after VAT, cost, commission, shipping and returns.' };
    if (g.margin >= rules.keepMargin && g.profitPerOrder >= rules.keepProfitPerOrder)
      return { label: 'Keep', code: 'keep', why: 'Margin at least ' + rules.keepMargin * 100 + '% and at least ' + rules.keepProfitPerOrder + ' lei profit per order.' };
    return { label: 'Fix or test', code: 'fix', why: 'Positive but thin. Raise the price, cut the cost or test a bundle.' };
  }

  function group(lines, keyFn, rules) {
    var map = {};
    lines.forEach(function (l) {
      var k = keyFn(l);
      var g = map[k] || (map[k] = { key: k, orderIds: {}, knownIds: {}, unknownIds: {}, units: 0, revenue: 0, profit: 0, returnedOrders: {}, customers: {} });
      var lp = lineProfit(l);
      g.orderIds[l.order] = 1; g.units += l.returned ? 0 : l.qty;
      if (lp === null) { g.unknownIds[l.order] = 1; g.allRevenue = (g.allRevenue || 0) + lineRevenue(l); }
      else { g.knownIds[l.order] = 1; g.revenue += lineRevenue(l); g.profit += lp; g.allRevenue = (g.allRevenue || 0) + lineRevenue(l); }
      if (l.returned) g.returnedOrders[l.order] = 1;
      if (l.customer) { g.customers[l.customer] = (g.customers[l.customer] || {}); g.customers[l.customer][l.order] = 1; }
    });
    return Object.keys(map).map(function (k) {
      var g = map[k];
      var orders = Object.keys(g.knownIds).length;
      var unknown = Object.keys(g.unknownIds).length;
      var custs = Object.keys(g.customers);
      var repeat = custs.filter(function (c) { return Object.keys(g.customers[c]).length >= 2; }).length;
      var out = {
        key: g.key, orders: orders, unknownOrders: unknown, allOrders: Object.keys(g.orderIds).length, allRevenue: round2(g.allRevenue || 0), units: g.units, revenue: round2(g.revenue), profit: round2(g.profit),
        margin: g.revenue > 0 ? ratio(g.profit / g.revenue) : 0,
        profitPerOrder: orders ? round2(g.profit / orders) : 0,
        returnRate: Object.keys(g.orderIds).length ? ratio(Object.keys(g.returnedOrders).length / Object.keys(g.orderIds).length) : 0,
        repeatShare: custs.length ? ratio(repeat / custs.length) : null
      };
      out.verdict = verdict(out, rules);
      return out;
    }).sort(function (a, b) { return b.profit - a.profit; });
  }

  // Full analysis. Returns products, categories, channels, totals, niche candidates.
  function analyse(lines, opts) {
    opts = opts || {};
    var rules = opts.rules || RULES;
    var products = group(lines, function (l) { return l.product; }, rules);
    var cats = group(lines, function (l) { return l.category; }, rules);
    var chans = group(lines, function (l) { return l.channel; }, rules);
    var all = group(lines, function () { return 'ALL'; }, rules)[0] || { orders: 0, unknownOrders: 0, units: 0, revenue: 0, profit: 0 };
    var catByProduct = {};
    lines.forEach(function (l) { catByProduct[l.product] = l.category; });
    products.forEach(function (p) { p.category = catByProduct[p.key]; });
    var niches = cats.filter(function (c) { return c.orders >= rules.minOrders && c.profit > 0; }).slice(0, 3)
      .map(function (c) { c.shareOfProfit = all.profit > 0 ? ratio(c.profit / all.profit) : 0; return c; });
    var fixed = opts.fixedCosts == null ? null : opts.fixedCosts * (opts.months || 1);
    return {
      totals: { orders: all.allOrders || 0, ordersWithCost: all.orders, ordersWithoutCost: all.unknownOrders, units: all.units, revenue: all.revenue, allRevenue: all.allRevenue || 0, profit: all.profit,
        fixedCosts: fixed, afterFixed: fixed == null ? null : round2(all.profit - fixed) },
      products: products, categories: cats, channels: chans, niches: niches, rules: rules
    };
  }

  return { VAT: VAT, RULES: RULES, parseCSV: parseCSV, toLines: toLines, lineProfit: lineProfit, lineRevenue: lineRevenue,
    verdict: verdict, group: group, analyse: analyse, round2: round2, num: num };
});
