# MyOfficeShop Niche Finder

A one-page tool that shows which products, categories and channels of an online shop really earn money after VAT, cost, commission, shipping and returns, and suggests a niche.

Prototype for **Building with No-Code, from idea to digital prototype** (0205EE, The Entrepreneurship Academy). Author: Stroea Sebastian. Business: MyOfficeShop (SEBASTIAN GLOBAL TRADE SRL, Bucharest).

## Run it
No install. Open `index.html`, choose a CSV (see `template.csv` and `docs/data-needed.md`). The "sample data" button needs a server: `python3 -m http.server 8080`.

## Check it
```bash
node --test tests/     # profit maths, CSV parsing, verdict rules, ranking
```

## Deploy (GitHub Pages)
In the repository: Settings, Pages, Source "Deploy from a branch", branch `main`, folder `/ (root)`. The live page is at https://myofficeshop.github.io/myofficeshop-niche-finder/ (the "sample data" button works there).

## What is where
`index.html`, `styles.css`, `app.js`: the page. `analysis.js`: all calculations (tested). `sample/`: made-up data for testing only. `docs/`: concept, distribution plan, user test script, evaluation report, data format and how the real results were produced. 

## How it was built
With an AI assistant (Claude Code), directed and reviewed by the author, who owns the decisions and the business data. The first sample showed every product losing money, which exposed that the sample, not the tool, was unrealistic; the sample was changed and stays labelled as made up.

## Limits
Results are only as good as the cost and commission columns. No server, no login, no saved data. Verdicts below 5 orders are "Too few orders".

Licence: MIT.
