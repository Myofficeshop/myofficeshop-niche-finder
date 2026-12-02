(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var state = { lines: null, sample: false };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function lei(x) { return (x < 0 ? '-' : '') + Math.abs(x).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' lei'; }
  function pct(x) { return x == null ? 'n/a' : Math.round(x * 1000) / 10 + '%'; }
  function cls(x) { return x < 0 ? 'neg' : (x > 0 ? 'pos' : ''); }
  function tag(v) { return '<span class="tag ' + v.code + '" title="' + esc(v.why) + '">' + esc(v.label) + '</span>'; }

  function table(el, rows, first, withCat) {
    var h = '<thead><tr><th scope="col">' + first + '</th>' + (withCat ? '<th scope="col">Category</th>' : '') +
      '<th scope="col" class="n">Orders</th><th scope="col" class="n">Revenue (no VAT)</th><th scope="col" class="n">Profit</th>' +
      '<th scope="col" class="n">Margin</th><th scope="col" class="n">Profit / order</th><th scope="col" class="n">Returns</th><th scope="col" class="n">Repeat buyers</th><th scope="col">Verdict</th></tr></thead><tbody>';
    rows.forEach(function (r) {
      h += '<tr><th scope="row">' + esc(r.key) + '</th>' + (withCat ? '<td>' + esc(r.category) + '</td>' : '') +
        '<td class="n">' + r.orders + '</td><td class="n">' + lei(r.revenue) + '</td><td class="n ' + cls(r.profit) + '">' + lei(r.profit) + '</td>' +
        '<td class="n">' + pct(r.margin) + '</td><td class="n ' + cls(r.profitPerOrder) + '">' + lei(r.profitPerOrder) + '</td>' +
        '<td class="n">' + pct(r.returnRate) + '</td><td class="n">' + pct(r.repeatShare) + '</td><td>' + tag(r.verdict) + '</td></tr>';
    });
    el.innerHTML = h + '</tbody>';
  }

  function render() {
    if (!state.lines) return;
    var rules = { minOrders: +$('minOrders').value || 5, keepMargin: (+$('keepMargin').value || 15) / 100, keepProfitPerOrder: NF.RULES.keepProfitPerOrder };
    var a = NF.analyse(state.lines, { rules: rules, fixedCosts: +$('fixed').value || 0, months: +$('months').value || 1 });
    var nh = state.sample ? '<p class="sample">SAMPLE DATA, made up for testing. These are not real results.</p>' : '';
    if (a.niches.length) {
      nh += '<p>Categories that earn money, ranked by profit:</p><div class="niche">';
      a.niches.forEach(function (n, i) {
        nh += '<div class="row"><strong>' + (i + 1) + '. ' + esc(n.key) + '</strong><br>' + lei(n.profit) + ' profit (' + pct(n.shareOfProfit) + ' of all profit), ' +
          n.orders + ' orders, margin ' + pct(n.margin) + (n.repeatShare != null ? ', repeat buyers ' + pct(n.repeatShare) : '') + '.</div>';
      });
      nh += '</div>';
    } else nh += '<p>No category has enough orders and a positive profit yet. Load more orders or lower the minimum.</p>';
    $('niche').innerHTML = nh;
    var t = a.totals, th = '';
    function stat(v, s, c) { return '<div class="stat"><b class="' + (c || '') + '">' + v + '</b><span>' + s + '</span></div>'; }
    th += stat(t.orders, 'orders' + (t.ordersWithoutCost ? ' (' + t.ordersWithoutCost + ' without cost, not in profit)' : '')) + stat(lei(t.revenue), 'revenue without VAT') + stat(lei(t.profit), 'profit before fixed costs', cls(t.profit));
    if (t.fixedCosts != null) th += stat(lei(t.fixedCosts), 'fixed costs in this period') + stat(lei(t.afterFixed), 'profit after fixed costs', cls(t.afterFixed));
    $('totals').innerHTML = th;
    table($('cats'), a.categories, 'Category', false);
    table($('prods'), a.products, 'Product', true);
    table($('chans'), a.channels, 'Channel', false);
    $('results').classList.remove('hidden'); $('settings').classList.remove('hidden');
  }

  function load(text, name, isSample) {
    var r = NF.toLines(NF.parseCSV(text));
    var m = $('msg');
    if (r.missing.length || !r.lines.length) {
      m.className = 'msg bad'; m.textContent = (r.problems[0] || 'No usable rows.') + ' Download the template to see the format.';
      state.lines = null; $('results').classList.add('hidden'); return;
    }
    state.lines = r.lines; state.sample = isSample;
    m.className = 'msg ok'; m.textContent = name + ': ' + r.lines.length + ' rows loaded' + (r.problems.length ? ', ' + r.problems.length + ' skipped (' + r.problems[0] + ')' : '') + '.';
    render();
  }
  $('file').addEventListener('change', function (e) {
    var f = e.target.files[0]; if (!f) return;
    var rd = new FileReader(); rd.onload = function () { load(rd.result, f.name, /^sample/i.test(f.name)); }; rd.readAsText(f);
  });
  $('sample').addEventListener('click', function () {
    fetch('sample/sample-orders.csv').then(function (r) { return r.text(); }).then(function (t) { load(t, 'sample-orders.csv', true); })
      .catch(function () { $('msg').className = 'msg bad'; $('msg').textContent = 'The sample loads only from a web server or GitHub Pages. Use the file picker instead.'; });
  });
  ['fixed', 'months', 'minOrders', 'keepMargin'].forEach(function (id) { $(id).addEventListener('input', render); });
  $('print').addEventListener('click', function () { window.print(); });
})();
