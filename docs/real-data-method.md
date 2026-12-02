# How the real results were produced

The real orders file is `data/real-orders.csv`. It is private (git-ignored) and was built by `tools/build_real_data.py`.

## Sources (read on 2 Dec 2026)
- **Trendyol Seller Center:** the 145 orders on the Orders page, aggregated per product (orders, units, sales). No customer names were copied.
- **Shopify:** ShopifyQL sales by product, last 365 days (59 orders, 8,001 lei gross).
- **eMAG:** the 437 finalised orders (7 May 2025 to 25 Nov 2026) from eMAG's own "orders details" export, five files of up to 100 orders. All are paper: 300 Navigator, 127 Maestro, 10 boxes. Customer names, phones and addresses are not copied; each buyer becomes a one-way hash used only to count repeat buyers (371 buyers, 43 repeat = 11.6%). Cancelled and returned eMAG orders are not included.

## Cost rules
- Costs come from the owner's own supplier offers and invoices (not published here). Where no cost exists in any file, the tool shows "Cost missing" and counts no profit.

## Fees used
- eMAG: commission 14% + other fees 5% + returns and losses 2% (cost workbook), +1% for cash on delivery. **Shipping is not counted:** the export has no delivery fee or carrier cost, and a guess changed the result from −14,522 lei to +91 lei. eMAG is therefore shown "before shipping" and its profit is an upper bound. The earlier Sales 2 report used about −8.39 lei per order from the eMAG statements.
- eMAG paper cost uses today's supplier price for all 2025 and 2026 orders; a box is assumed to be 5 Maestro packs.
- Trendyol: commission 18% of the price with VAT (average from the cost workbook; the real rate is 13 to 19% by category), shipping 3, 4, 5 or 8 lei without VAT by price band, 20 lei for orders from 125 lei (estimate).
- Shopify: card fee 1.9% plus 1.25 lei per order. Customer-paid shipping is assumed to equal the carrier cost.
- Refunded Shopify orders earn nothing and keep the shipping cost.

## Limits
Trendyol returns are not in the data. Aggregated rows split units evenly per order. Shopify prices on orders are used as the site price when a cost is estimated from it. Many Shopify orders are still "pending". These choices are written here so they can be corrected.
