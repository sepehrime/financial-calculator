# CLAUDE.md

Instructions for Claude when working in this repository.

## Project

A financial calculator that runs entirely in the browser. It covers savings growth, loans, credit card payoff and retirement. No accounts, no server, and nothing the user types leaves their device.

The work is split into 7 steps in `plan.md`. Read that file at the start of every session to find the current step.

## How we work

Follow this loop for every step:

1. **Explain before building.** Say what the step adds, why it matters and which files will change.
2. **Build only the current step.** Write all the code; do not leave parts for the owner to fill in. Make sensible design choices, explain them and record them in the `plan.md` decision log. Put ideas for later steps in the "Later ideas" section of `plan.md`.
3. **Test.** Run `npm test` and open the page to check it works.
4. **Explain the result** in plain language: what each new file does, how the formula works with one worked example, and how to try it.
5. **Ask for approval, then stop.** For example: "Are you OK with Step 2, and shall I commit and push it?"
6. **After a clear yes**, tick the step's boxes in `plan.md`, commit everything as one commit, and push to `main`.

Rules for approval:

- Never commit or push without a yes for that specific step.
- A yes covers one step only. Do not start the next step until the owner says so.
- If the owner asks for changes, make them, explain them and ask again.
- Questions are not approval. Answer them and keep waiting.

## Tech stack

- Plain HTML, CSS and JavaScript (ES modules). No framework and no build step.
- Node.js 22 or newer, used only to run tests.
- Node's built-in test runner. No runtime or test dependencies.
- GitHub Actions for tests, GitHub Pages for hosting.

Ask the owner before adding any dependency.

## Commands

```bash
npm test                      # run all tests
python3 -m http.server 8000   # then open http://localhost:8000
```

Use the local server. Browsers block ES modules when `index.html` is opened directly as a file.

## Structure

```
index.html            page layout
css/styles.css        all styling
js/calc/              math only
js/ui/                reads inputs, shows results
js/main.js            connects the page to the UI code
tests/                one test file per file in js/calc/
.github/workflows/    automated tests
```

Files in `js/calc/` must be pure functions: numbers in, numbers out. They never touch the page, so they can be tested without a browser.

## Money and math rules

- Rates are entered as percentages (`6`) and converted once, in the UI layer, to decimals (`0.06`). Calc functions only accept decimals.
- The rate per period is the annual rate divided by the number of compounding periods per year. State this assumption on the page.
- Payments and contributions happen at the end of each period unless the function says otherwise.
- Handle a 0% rate separately. The standard formulas divide by the rate.
- Keep full precision in growth formulas and round only for display.
- Payment schedules work in whole cents, as a lender would. The last payment is adjusted so the balance ends at exactly 0.
- If a payment does not cover the interest, report that the debt is never paid off. Never loop forever.
- Format money with `Intl.NumberFormat`.

## Testing

Every calc function needs tests for a normal case, a 0% rate and invalid input. Compare growth results to within half a cent.

Reference values:

| Case | Expected |
|---|---|
| $10,000 at 5%, compounded monthly, 10 years | $16,470.09 |
| $500 at each month end, 7%, 30 years | $609,985.50 |
| $200,000 loan, 6%, 30 years, monthly payment | $1,199.10 |
| $5,000 card at 20%, paying $150 a month | 50 payments, $2,359.09 interest, last payment $9.09 |
| The first result above (before rounding) after 10 years of 3% inflation, in today's money | $12,255.30 |

Never change an expected value just to make a test pass. Find out which side is wrong and tell the owner.

## Code style

- Clear names over short ones: `monthlyRate`, not `r`.
- Small functions that do one thing.
- Comments explain why, and name the formula being used.
- Every input has a visible label. Error messages say how to fix the problem.

## Commits

One commit per approved step, using this format:

```
Step 2: Add savings growth calculator
```

Never commit passwords, tokens, `.env` files or anyone's real financial data.

## Content limits

Results are estimates for learning, not financial advice, and the page must say so. Do not hard-code tax rates, contribution limits or current interest rates, because they go out of date.
