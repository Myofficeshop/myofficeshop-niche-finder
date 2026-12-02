// Builds docs/evaluation-report.md from docs/feedback-results.json.
// It only reports what was recorded. With no results it says so, and invents nothing.
// Run: node tools/report.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'docs', 'feedback-results.json'), 'utf8'));

const sus = (a) => a.reduce((s, v, i) => s + (i % 2 === 0 ? v - 1 : 5 - v), 0) * 2.5;
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
const median = (xs) => { const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

const lines = ['# User feedback and evaluation report', '', 'Product: MyOfficeShop Niche Finder (prototype). Author: Stroea Sebastian. Method: (1) a check of the tool against my own records; (2) moderated tests with the script in docs/user-test-script.md (5 tasks, 5 questions, System Usability Scale).', ''];

lines.push('## Test 1: the tool against my own records', '', 'I loaded my own orders (eMAG 437, Trendyol 145, Shopify 12 months) and compared the tool with what my own profit notes say.', '', '| Check | Tool | My own records | Result |', '|---|---|---|---|', '| Trendyol margin | 7.0% | about 7% (profit notes, 30 Nov 2026) | Matches |', '| eMAG profit | Shown before shipping, 0.3% | About -8.39 lei per order after shipping (Sales 2 report) | Cannot be compared: shipping is not in the eMAG export |', '', 'Verdict: the tool matches my records where both have the same inputs. It cannot judge eMAG shipping, and it says so on the page.', '');
if (!data.length) {
  lines.push('## Test 2: other users', '', '**No test sessions are recorded yet.** This report has no results to show and makes no claims about users. This part (test 2, other sellers) has not been run yet. Run the tests in docs/user-test-script.md, add each tester to docs/feedback-results.json (format in docs/feedback-results.example.json) and run `node tools/report.mjs` again.', '');
} else {
  const n = data.length;
  const scores = data.map((d) => sus(d.sus));
  const taskNames = ['Load the sample file', 'Find the worst product', 'Find the best niche', 'Change the Keep rule', 'Name the columns for own data'];
  lines.push('## Participants', '', `${n} testers. ` + data.map((d, i) => `T${i + 1}: ${d.role}${d.device ? ' (' + d.device + ')' : ''}`).join('; ') + '.', '');
  const targets = data.filter((d) => /seller|owner|shop|emag|trendyol|marketplace/i.test(d.role)).length;
  lines.push(`${targets} of ${n} are online sellers. ${n - targets} are other testers (for example teammates), so their feedback shows usability, not demand.`, '');
  lines.push('## Results by task', '', '| Task | Success without help | Needed help | Failed | Median time (s) |', '|---|---|---|---|---|');
  taskNames.forEach((name, i) => {
    const r = data.map((d) => d.tasks[i]);
    const ok = r.filter((x) => x.result === 'yes').length, help = r.filter((x) => x.result === 'helped').length, fail = r.filter((x) => x.result === 'no').length;
    lines.push(`| ${i + 1}. ${name} | ${ok} of ${n} | ${help} | ${fail} | ${median(r.map((x) => x.seconds))} |`);
  });
  lines.push('', '## Usability score (SUS)', '', `Scores: ${scores.map((s) => s.toFixed(1)).join(', ')}. **Mean ${mean(scores).toFixed(1)} out of 100** (68 is average, 80 is excellent). With ${n} testers this is an indication, not a measurement.`, '');
  lines.push('## What testers said', '');
  for (const [k, label] of [['hardest', 'Hardest or most confusing'], ['ownData', 'Would they load their own orders'], ['trust', 'Do they trust the numbers'], ['missing', 'Missing'], ['format', 'Preferred way to see the result']]) {
    const answers = data.map((d, i) => (d.answers && d.answers[k]) ? `T${i + 1}: ${d.answers[k]}` : null).filter(Boolean);
    if (answers.length) lines.push(`**${label}**`, '', ...answers.map((a) => '- ' + a), '');
  }
  const changes = data.flatMap((d) => d.changes || []);
  lines.push('## What we changed because of the tests', '', ...(changes.length ? [...new Set(changes)].map((c) => '- ' + c) : ['Nothing yet.']), '');
  lines.push('## Limits', '', `- Only ${n} testers. Do not generalise.`, '- Moderated tests with the author present can make results look better than real use.', '- Testers used made-up sample data, not their own orders, so trust in the numbers is stated, not proven.', '');
}
fs.writeFileSync(path.join(root, 'docs', 'evaluation-report.md'), lines.join('\n'));
console.log(lines.join('\n'));
