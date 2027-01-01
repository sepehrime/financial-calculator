# Financial Calculator: 7-Step Plan

**Goal:** a free calculator web page that anyone can open, with the code on GitHub.

**Pace:** one step per day, or faster or slower as you like. Each step leaves you with something that works.

**Current step:** Step 6, not started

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

All done by Jay on 2026-12-28.

- [x] Agree on this plan, without the "Your turn" items
- [x] Choose a repo name: `financial-calculator`
- [x] Choose public or private: public, so GitHub Pages is free
- [x] Create the repo on GitHub and link the local folder to it
- [x] Push the first commit: `First draft` (`CLAUDE.md` and `plan.md`)
- [x] Connect GitHub to Claude, with permission to push
- [x] Choose the commit author: Jay, with GitHub's private email address

## Step 1: Foundation

**Why first:** with tests and the repo in place, every later step can be checked and saved the same way.

- [x] Add `CLAUDE.md`, `plan.md`, `README.md` and `.gitignore`
- [x] Add `package.json` with the `npm test` command
- [x] Create `index.html` with a header, a tab for each calculator and a "not financial advice" note
- [x] Add basic styling that works on phones
- [x] Add money and percent formatting helpers, with tests
- [x] Add a GitHub Actions workflow that runs the tests on every push

**Try it:** open the page, switch tabs and run `npm test`.

- [x] Explained
- [x] Approved
- [x] Committed: `Step 1: Set up project foundation`

After the commit:

- [x] Turn on GitHub Pages, so each step can be tried on a phone

## Step 2: Savings growth

**You will learn:** compound interest, which the other calculators build on.

- [x] Growth of a starting amount
- [x] Growth of regular monthly contributions
- [x] Total put in compared with interest earned
- [x] Year-by-year table
- [x] Input checks with helpful messages
- [x] Tests, including a 0% rate

**Try it:** $10,000 at 5% for 10 years with no contributions gives $16,470.09.

- [x] Explained
- [x] Approved
- [x] Committed: `Step 2: Add savings growth calculator`

## Step 3: Loans and mortgages

**You will learn:** why early payments are mostly interest.

- [x] Monthly payment from amount, rate and term
- [x] Full payment schedule showing interest, principal and balance
- [x] Total interest over the loan
- [x] Optional extra monthly payment, showing time and interest saved
- [x] Tests, including that the balance ends at exactly $0

**Try it:** $200,000 at 6% for 30 years gives $1,199.10 a month.

- [x] Explained
- [x] Approved
- [x] Committed: `Step 3: Add loan and mortgage calculator`

Added after the commit, at Jay's request (moved here from Step 6):

- [x] Loan chart: balance over time, with and without extra payments
- [x] Explained
- [x] Approved
- [x] Committed: `Step 3: Add loan balance chart`

## Step 4: Credit card payoff

**You will learn:** how much a slightly larger payment saves.

- [x] Time to pay off with a fixed monthly payment
- [x] Payment needed to be debt-free by a chosen date
- [x] Side-by-side comparison of two payment amounts
- [x] Clear warning when the payment does not cover the interest
- [x] Tests, including the never-paid-off case

**Try it:** $5,000 at 20%, paying $150 a month, takes 50 payments and costs $2,359.09 in interest. Paying $200 takes 33 payments and costs $1,522.13.

- [x] Explained
- [x] Approved
- [x] Committed: `Step 4: Add credit card payoff calculator`

## Step 5: Retirement and inflation

**You will learn:** the difference between a future amount and what it will buy.

- [x] Projected savings at retirement, reusing the Step 2 math
- [x] The same amount in today's money
- [x] Monthly savings needed to reach a goal
- [x] Every assumption visible and editable
- [x] Tests

**Try it:** $10,000 saved at 5% for 10 years, with nothing added, grows to $16,470.09. With 3% inflation, that is worth $12,255.30 today.

- [x] Explained
- [x] Approved
- [x] Committed: `Step 5: Add retirement calculator`

## Step 6: Charts and convenience

**Why now:** all the numbers are tested, so the charts can be trusted.

- [ ] Savings chart: money put in compared with interest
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

- [ ] Check the live site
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
| Plan | Claude writes all the code | Jay chose to drop the "Your turn" items |
| 1 | Always show cents | Columns line up, and results can be checked to the cent |
| 1 | US dollars and US number format | One currency keeps the first version simple |
| 1 | Fonts already on the device | Loads fast and contacts no other website |
| 1 | Turn on GitHub Pages now instead of in Step 7 | Jay can test each step without a laptop |
| 1 | Strong blue theme (`#117aca`) with a white sheet | Jay's choice; the first, paler blue looked purple |
| 1 | The open tab is kept in the page address | A refresh or bookmark returns to the same calculator |
| 2 | Results update as you type | Easier to see what each number changes |
| 2 | Limits: 25% rate, 60 years, $10 million to start, $100,000 a month | Catches typing mistakes and keeps results accurate to the cent |
| 2 | Results disappear while an input is invalid | Old results can't be mistaken for new ones |
| 2 | Ruled lines only on tables and unfinished tabs | Lines behind form fields were hard to read |
| 3 | Schedule shown by year, with a switch to every month | 360 rows is a lot to scroll through, but every payment is there |
| 3 | Any extra payment goes to the balance every month, starting with the first | The usual way to pay a loan off early, and easy to compare |
| 3 | Limits: $100 to $100 million, 40% rate, 50 years | Catches typing mistakes without blocking real loans |
| 3 | Shared form and table code moved to `js/ui/calculator.js` | Each new calculator reuses it instead of copying it |
| 3 | Loan chart added now instead of in Step 6 | Jay asked for it |
| 3 | Charts are drawn with our own code, not a library | Keeps the project free of dependencies |
| 4 | A payment that never clears the card shows "Never" and a warning with the amount to beat | Tells you how to fix it, not only that something is wrong |
| 4 | The debt-free goal is entered in months, and the finish date is shown | Date pickers for months don't work in every browser |
| 4 | Payoffs longer than 100 years are not calculated | No one could use the answer, and the page stays fast |
| 4 | Limits: $1 million balance, 60% rate, 360-month goal | Catches typing mistakes without blocking real cards |
| 4 | Payment code shared by loans and cards moved to `js/calc/schedule.js` | Both calculators count cents the same way |
| 5 | Starting values: 6% return, 3% inflation | Round numbers to edit, labeled as an example and not a forecast |
| 5 | The goal is entered in today's money | Easier to picture than prices decades from now |
| 5 | Monthly additions don't rise with inflation | Keeps it simple, and the page says so |
| 5 | Limits: 15% return and inflation, ages 16 to 90 | Long time spans make high rates unrealistic |
