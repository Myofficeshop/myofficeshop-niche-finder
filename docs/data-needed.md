# What the real file needs

One row per order line. Columns (English or Romanian names both work):

| Column | Example | Needed |
|---|---|---|
| product | Maestro A4 500 sheets | yes |
| category | Office paper | yes |
| quantity | 1 | yes |
| unit price incl vat | 21 | yes (what the customer paid per item) |
| unit cost excl vat | 12.00 | yes (what you paid per item) |
| channel | emag / trendyol / own | no |
| commission pct | 10 | no, 0 if missing |
| shipping cost | 12 | no, 0 if missing |
| returned | yes / no | no |
| customer | any anonymous id | no (needed for repeat buyers) |
| order id, date | 1001, 2026-11-03 | no |

Do not include customer names, phones or addresses. Use an anonymous id or leave the column empty.
