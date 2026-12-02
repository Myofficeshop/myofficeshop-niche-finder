# Product concept and problem statement

## Problem statement
MyOfficeShop (SEBASTIAN GLOBAL TRADE SRL, Bucharest) is an online shop with many products sold on eMAG, Trendyol and its own site. The owner does not know which products and categories actually earn money, so stock, time and money go into products that lose it. Marketplace dashboards show sales, not profit: VAT, commission, shipping, packaging and returns are spread over different screens.

Known so far (from the shop's own dashboards and the Sales 2 report):
- 437 finished eMAG paper orders (May 2025 to Nov 2026, 40,184 lei incl. VAT) earn a margin of 0.3% before shipping, because eMAG commission and fees take about 21%. The Sales 2 report found about -8.39 lei per order after shipping.
- Only 43 of 371 eMAG buyers (11.6%) ever ordered twice.
- On eMAG, 63% of product views never reach a cart and 57% of carts are abandoned.
Goal: find a niche, a small set of products and a type of customer where the shop earns money, and drop the rest.

## Product concept
**MyOfficeShop Niche Finder** is a one-page web tool. The owner loads an orders file (CSV) exported from eMAG, Trendyol or the own store. The tool calculates the true profit of every line: price without VAT, minus unit cost, minus commission, minus shipping, with returns counted as lost shipping. It then ranks products, categories and channels and gives one verdict per row: **Keep**, **Fix or test**, **Drop**, or **Too few orders**. The top profitable categories are shown as niche candidates, with their share of total profit and share of repeat buyers. Fixed costs are subtracted to show whether the shop as a whole covers its costs.

## Main features
1. CSV import with English or Romanian column names, comma or semicolon, Romanian number formats; bad rows are skipped with a message.
2. Profit per product, category and channel, with margin, profit per order, return rate and repeat-buyer share.
3. Verdict rules the owner can change (minimum orders, minimum margin) and that are written in the code and tested.
4. Niche candidates: the three most profitable categories with enough orders.
5. Totals with fixed costs (808 lei per month by default).
6. Runs in the browser only. The file never leaves the device. Save as PDF.

## How it is used to decide
Keep and grow what is marked Keep. Fix (price, cost, bundle) what is marked Fix or test. Stop buying stock for what is marked Drop. Re-load the file every month and see if the niche holds.

## Limits
Profit depends on the quality of the cost column the owner enters. Product cost and commission must be filled by the owner or exported. It does not predict demand, and a Keep verdict on few orders is a guess (the minimum-orders rule stops verdicts below 5 orders). Sample data in `sample/` is made up and labelled so.
