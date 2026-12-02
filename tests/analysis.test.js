const test = require('node:test');
const assert = require('node:assert/strict');
const NF = require('../analysis.js');

const L = (o) => Object.assign({ product: 'P', category: 'C', channel: 'emag', qty: 1, price: 121, cost: 50, commission: 10, shipping: 10, returned: false, customer: '', order: 'o' + Math.random() }, o);

test('line profit: VAT, cost, commission on gross, shipping', () => {
  // revenue 100 excl VAT, goods 50, commission 12.1, shipping 10 -> 27.9
  assert.equal(NF.lineProfit(L({})), 27.9);
});
test('returned line loses only shipping', () => {
  assert.equal(NF.lineProfit(L({ returned: true })), -10);
  assert.equal(NF.lineRevenue(L({ returned: true })), 0);
});
test('quantity multiplies revenue, cost and commission but not shipping', () => {
  assert.equal(NF.lineProfit(L({ qty: 2 })), 2 * 100 - 100 - 24.2 - 10);
});
test('CSV parser: comma, semicolon, quotes, BOM', () => {
  assert.deepEqual(NF.parseCSV('a,b\n1,"x,y"'), [['a', 'b'], ['1', 'x,y']]);
  assert.deepEqual(NF.parseCSV('﻿a;b\r\n1;2\r\n'), [['a', 'b'], ['1', '2']]);
});
test('number parsing handles Romanian formats', () => {
  assert.equal(NF.num('1.234,56'), 1234.56);
  assert.equal(NF.num('18,5 lei'), 18.5);
  assert.ok(isNaN(NF.num('abc')));
});
test('toLines maps Romanian headers and reports missing columns', () => {
  const ok = NF.toLines(NF.parseCSV('produs,categorie,cantitate,pret,cost\nA,B,2,10,5'));
  assert.equal(ok.lines.length, 1);
  const bad = NF.toLines(NF.parseCSV('produs,pret\nA,10'));
  assert.ok(bad.missing.includes('cost'));
  assert.equal(bad.lines.length, 0);
});
test('bad rows are skipped with a message', () => {
  const r = NF.toLines(NF.parseCSV('product,category,quantity,price,cost\nA,B,x,10,5\nA,B,1,10,5'));
  assert.equal(r.lines.length, 1);
  assert.equal(r.problems.length, 1);
});
test('verdict rules', () => {
  assert.equal(NF.verdict({ orders: 3, profit: 100, margin: .5, profitPerOrder: 30 }).code, 'few');
  assert.equal(NF.verdict({ orders: 10, profit: -5, margin: -.1, profitPerOrder: -.5 }).code, 'drop');
  assert.equal(NF.verdict({ orders: 10, profit: 100, margin: .2, profitPerOrder: 10 }).code, 'keep');
  assert.equal(NF.verdict({ orders: 10, profit: 5, margin: .02, profitPerOrder: .5 }).code, 'fix');
});
test('analyse ranks by profit, finds niches, handles repeat share and fixed costs', () => {
  const lines = [];
  for (let i = 0; i < 6; i++) lines.push(L({ product: 'Good', category: 'Paper', customer: i < 4 ? 'c1' : 'c' + i, order: 'g' + i, price: 242, cost: 100, commission: 5, shipping: 5 }));
  for (let i = 0; i < 6; i++) lines.push(L({ product: 'Bad', category: 'Decor', order: 'b' + i, price: 60.5, cost: 45, commission: 15, shipping: 15 }));
  const a = NF.analyse(lines, { fixedCosts: 100, months: 1 });
  assert.equal(a.products[0].key, 'Good');
  assert.equal(a.products[0].verdict.code, 'keep');
  assert.equal(a.products[1].verdict.code, 'drop');
  assert.equal(a.niches.length, 1);
  assert.equal(a.niches[0].key, 'Paper');
  assert.equal(a.products[0].repeatShare, 0.3333); // c1 ordered 4 times, 2 other buyers once: 1 repeat buyer of 3
});

test('blank cost is kept as unknown, not zero', () => {
  const r = NF.toLines(NF.parseCSV('product,category,quantity,price,cost\nA,B,1,121,\nA,B,1,121,50'));
  assert.equal(r.lines.length, 2);
  assert.equal(r.lines[0].cost, null);
  assert.equal(NF.lineProfit(r.lines[0]), null);
});
test('groups with no cost get a Cost missing verdict and do not count as profit', () => {
  const lines = []; for (let i = 0; i < 6; i++) lines.push(L({ product: 'X', category: 'Z', cost: null, order: 'x' + i }));
  const a = NF.analyse(lines);
  assert.equal(a.products[0].verdict.code, 'nocost');
  assert.equal(a.products[0].profit, 0);
  assert.equal(a.products[0].unknownOrders, 6);
  assert.equal(a.totals.orders, 6);
  assert.equal(a.totals.ordersWithoutCost, 6);
});
