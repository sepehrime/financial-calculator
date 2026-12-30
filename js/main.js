import { setUpLoans } from "./ui/loans.js";
import { setUpSavings } from "./ui/savings.js";
import { setUpTabs } from "./ui/tabs.js";

setUpTabs(document.querySelector('[role="tablist"]'));
setUpSavings(document.getElementById("savings"));
setUpLoans(document.getElementById("loans"));
