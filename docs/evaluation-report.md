# User feedback and evaluation report

Product: MyOfficeShop Niche Finder (prototype). Author: Stroea Sebastian. Method: (1) a check of the tool against my own records; (2) moderated tests with the script in docs/user-test-script.md (5 tasks, 5 questions, System Usability Scale).

## Test 1: the tool against my own records

I loaded my own orders (eMAG 437, Trendyol 145, Shopify 12 months) and compared the tool with what my own profit notes say.

| Check | Tool | My own records | Result |
|---|---|---|---|
| Trendyol margin | 7.0% | about 7% (profit notes, 30 Nov 2026) | Matches |
| eMAG profit | Shown before shipping, 0.3% | About -8.39 lei per order after shipping (Sales 2 report) | Cannot be compared: shipping is not in the eMAG export |

Verdict: the tool matches my records where both have the same inputs. It cannot judge eMAG shipping, and it says so on the page.

## Test 2: other users

**No test sessions are recorded yet.** This report has no results to show and makes no claims about users. This part (test 2, other sellers) has not been run yet. Run the tests in docs/user-test-script.md, add each tester to docs/feedback-results.json (format in docs/feedback-results.example.json) and run `node tools/report.mjs` again.
