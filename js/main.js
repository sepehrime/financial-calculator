import { setUpCreditCard } from "./ui/credit-card.js";
import { setUpLoans } from "./ui/loans.js";
import { setUpRetirement } from "./ui/retirement.js";
import { setUpSavings } from "./ui/savings.js";
import { setUpTabs } from "./ui/tabs.js";

setUpTabs(document.querySelector('[role="tablist"]'));
setUpSavings(document.getElementById("savings"));
setUpLoans(document.getElementById("loans"));
setUpCreditCard(document.getElementById("credit-card"));
setUpRetirement(document.getElementById("retirement"));
