# Financial Calculator: 7-Step Plan

**Goal:** a free calculator web page that anyone can open, with the code on GitHub.

**Pace:** one step per day, or faster or slower as you like. Each step leaves you with something that works.

**Current step:** Step 1, not started

## How each step ends

A step is done when all four of these have happened, in order:

1. Tests pass and the page works.
2. Claude has explained the step to you.
3. You have said you are OK with it.
4. Claude has committed and pushed it to GitHub.

## Overview

| Step | You will have |
|---|---|
| 1 | A repo on GitHub with a basic page and automated tests |
| 2 | A savings growth calculator |
| 3 | A loan and mortgage calculator with a payment schedule |
| 4 | A credit card payoff calculator |
| 5 | A retirement calculator that accounts for inflation |
| 6 | Charts, CSV download and saved inputs |
| 7 | A public website and version 1.0 |

## Before we start

- [ ] Agree on this plan
- [ ] Choose a repo name (suggested: `financial-calculator`)
- [ ] Choose public or private (GitHub Pages on a free account needs public)
- [ ] Create the empty repo on GitHub
- [ ] Connect GitHub to Claude

## Step 1: Foundation

**Why first:** with tests and the repo in place, every later step can be checked and saved the same way.

- [ ] Add `CLAUDE.md`, `plan.md`, `README.md` and `.gitignore`
- [ ] Add `package.json` with the `npm test` command
- [ ] Create `index.html` with a header, a tab for each calculator and a "not financial advice" note
- [ ] Add basic styling that works on phones
- [ ] Add money and percent formatting helpers, with tests
- [ ] Add a GitHub Actions workflow that runs the tests on every push

**Try it:** open the page, switch tabs and run `npm test`.

- [ ] Explained
- [ ] Approved
- [ ] Committed: `Step 1: Set up project foundation`

## Step 2: Savings growth

**You will learn:** compound interest, which the other calculators build on.

- [ ] Growth of a starting amount
- [ ] Growth of regular monthly contributions
- [ ] Total put in compared with interest earned
- [ ] Year-by-year table
- [ ] Input checks with helpful messages
- [ ] Tests, including a 0% rate

**Try it:** $10,000 at 5% for 10 years with no contributions gives $16,470.09.

- [ ] Explained
- [ ] Approved
- [ ] Committed: `Step 2: Add savings growth calculator`

## Step 3: Loans and mortgages

**You will learn:** why early payments are mostly interest.

- [ ] Monthly payment from amount, rate and term
- [ ] Full payment schedule showing interest, principal and balance
- [ ] Total interest over the loan
- [ ] Optional extra monthly payment, showing time and interest saved
- [ ] Tests, including that the balance ends at exactly $0

**Try it:** $200,000 at 6% for 30 years gives $1,199.10 a month.

- [ ] Explained
- [ ] Approved
- [ ] Committed: `Step 3: Add loan and mortgage calculator`

## Step 4: Credit card payoff

**You will learn:** how much a slightly larger payment saves.

- [ ] Time to pay off with a fixed monthly payment
- [ ] Payment needed to be debt-free by a chosen date
- [ ] Side-by-side comparison of two payment amounts
- [ ] Clear warning when the payment does not cover the interest
- [ ] Tests, including the never-paid-off case

**Try it:** $5,000 at 20%, paying $150 a month, takes 50 payments and costs $2,359.09 in interest. Paying $200 takes 33 payments and costs $1,522.13.

- [ ] Explained
- [ ] Approved
- [ ] Committed: `Step 4: Add credit card payoff calculator`

## Step 5: Retirement and inflation

**You will learn:** the difference between a future amount and what it will buy.

- [ ] Projected savings at retirement, reusing the Step 2 math
- [ ] The same amount in today's money
- [ ] Monthly savings needed to reach a goal
- [ ] Every assumption visible and editable
- [ ] Tests

**Try it:** $16,470.09 in 10 years, with 3% inflation, is worth $12,255.30 today.

- [ ] Explained
- [ ] Approved
- [ ] Committed: `Step 5: Add retirement calculator`

## Step 6: Charts and convenience

**Why now:** all the numbers are tested, so the charts can be trusted.

- [ ] Savings chart: money put in compared with interest
- [ ] Loan chart: balance over time
- [ ] Download any table as a CSV file
- [ ] Remember inputs on this device, with a button to clear them
- [ ] Light and dark mode
- [ ] Tests for the CSV output

**Try it:** download a loan schedule and open it in a spreadsheet.

- [ ] Explained
- [ ] Approved
- [ ] Committed: `Step 6: Add charts, CSV download and saved inputs`

## Step 7: Polish and launch

**Why last:** we check the whole thing before sharing it.

- [ ] Check keyboard use, labels and color contrast
- [ ] Check phone and desktop layouts
- [ ] Try to break it with empty, negative and very large inputs
- [ ] Finish `README.md` with a screenshot, instructions and formulas
- [ ] Choose a license
- [ ] Explained
- [ ] Approved
- [ ] Committed: `Step 7: Polish and prepare for launch`

After the commit, with your OK:

- [ ] Turn on GitHub Pages and check the live site
- [ ] Tag version `v1.0.0`

## Later ideas

Not part of the 7 steps. New ideas go here so the current step stays small.

- Compare several debts and payoff orders
- NPV and IRR for investment decisions
- Other currencies
- Share a calculation with a link

## Decision log

| Step | Decision | Reason |
|---|---|---|
| Plan | Web page in plain JavaScript | Easy to share, nothing to install, every line can be explained |
| Plan | Everything runs in the browser | Financial inputs stay private |
