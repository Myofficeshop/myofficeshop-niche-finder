# User test script (10 to 15 minutes per person)

**Who to test:** 3 to 5 people. Best: online sellers (eMAG, Trendyol, own store). Teammates are acceptable for a first round and the report says so. Never record names.

**Before you start:** open the page on the tester's laptop. Say: "I am testing the page, not you. Think out loud. You can stop at any time. I save your answers without your name." Give them `sample/sample-orders.csv` (made-up data), not real data. Time each task. Do not help unless they are stuck for more than 30 seconds, and note when you helped.

## Tasks
| # | Task | Success when |
|---|---|---|
| 1 | "Load the sample file." | The results appear |
| 2 | "Which product loses the most money?" | They name the product with the most negative profit |
| 3 | "Which category is the best niche?" | They name the first category in the niche box |
| 4 | "Change the rule so a product needs a 25% margin to be Keep. What changed?" | They change the field and say what moved |
| 5 | "Download the template and tell me what you would have to fill in for your own shop." | They name the columns (product, category, quantity, price, cost) |

Record for each task: time in seconds, success (yes, helped, no), and what they said.

## Questions after the tasks
1. What was the hardest or most confusing part?
2. Would you load your own orders? What would stop you?
3. Do you trust the numbers? What would make you trust them more?
4. Is anything missing that you need to decide what to keep or drop?
5. How would you like to see the result (this page, a PDF, a spreadsheet)?

## System Usability Scale (SUS)
Rate each statement from 1 (strongly disagree) to 5 (strongly agree).
1. I think that I would like to use this system frequently.
2. I found the system unnecessarily complex.
3. I thought the system was easy to use.
4. I think that I would need the support of a technical person to use this system.
5. I found the various functions in this system were well integrated.
6. I thought there was too much inconsistency in this system.
7. I would imagine that most people would learn to use this system very quickly.
8. I found the system very cumbersome to use.
9. I felt very confident using the system.
10. I needed to learn a lot of things before I could get going with this system.

**Scoring:** odd items score (answer minus 1), even items score (5 minus answer). Add the 10 scores and multiply by 2.5. Above 68 is average, above 80 is excellent.

## Recording
Add one entry per tester to `docs/feedback-results.json` (format in `docs/feedback-results.example.json`), then run `node tools/report.mjs`.
