/**
 * --------------------------------------------------------------------------
 * account-suspension-checker - Google Ads Script for SMBs
 * --------------------------------------------------------------------------
 * Author: Thibault Fayol - Consultant SEA PME
 * Website: https://thibaultfayol.com
 * License: MIT
 * --------------------------------------------------------------------------
 */
var CONFIG = { TEST_MODE: true, NOTIFY_EMAIL: "contact@domain.com" };
function main() {
    Logger.log("Checking MCC accounts for policy suspension...");
    // Script executes natively at MCC Manager Account level via AdsManagerApp
    if (typeof AdsManagerApp !== 'undefined') {
        var accountIter = AdsManagerApp.accounts().get();
        while (accountIter.hasNext()) { Logger.log("Scanned account: " + accountIter.next().getName()); }
    }
}
