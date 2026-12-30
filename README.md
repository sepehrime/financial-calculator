# Financial Calculator

A web page for working out savings growth, loan payments, credit card payoff and retirement savings. It runs entirely in your browser, so the numbers you type never leave your device.

**Try it:** <https://sepehrime.github.io/financial-calculator/>

**Status:** in progress. The savings and loan calculators work, and the others are being added one at a time. See [plan.md](plan.md).

## Run it

You need Python 3 for the local server:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Opening `index.html` directly won't work, because browsers block JavaScript modules in local files.

## Run the tests

You need [Node.js](https://nodejs.org) 22 or newer. There is nothing to install first.

```bash
npm test
```

GitHub also runs the tests after every push.

## Not financial advice

Results are estimates to help you learn and compare.
