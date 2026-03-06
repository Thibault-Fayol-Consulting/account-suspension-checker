/**
 * --------------------------------------------------------------------------
 * account-suspension-checker - Google Ads Script for SMBs
 * --------------------------------------------------------------------------
 * Author: Thibault Fayol - Consultant SEA PME
 * Website: https://thibaultfayol.com
 * License: MIT
 * --------------------------------------------------------------------------
 */
var CONFIG = { TEST_MODE: true, EMAIL_ALERT: "contact@domain.com" };
function main() {
    Logger.log("MCC Level Script: Checking child accounts...");
    if (typeof AdsManagerApp === 'undefined') {
        Logger.log("ERROR: This script MUST be run from a Manager Account (MCC), not a single account.");
        return;
    }
    
    var accountIter = AdsManagerApp.accounts().get();
    var inactiveAccounts = [];
    var total = 0;
    
    while (accountIter.hasNext()) {
        var account = accountIter.next();
        AdsManagerApp.select(account);
        total++;
        
        try {
            // A suspended account often fails certain API calls, or registers absolute 0 impressions if recently cut
            var stats = account.getStatsFor("LAST_7_DAYS");
            var imps = stats.getImpressions();
            if (imps === 0) {
                inactiveAccounts.push(account.getName() + " (" + account.getCustomerId() + ") - 0 impr. Check for suspension/billing issue.");
            }
        } catch(e) {
            inactiveAccounts.push(account.getName() + " (" + account.getCustomerId() + ") - ERROR: " + e.message);
        }
    }
    
    Logger.log("Scanned " + total + " sub-accounts.");
    if (inactiveAccounts.length > 0) {
        Logger.log("⚠️ Flagged Accounts:\n" + inactiveAccounts.join("\n"));
        if (!CONFIG.TEST_MODE && CONFIG.EMAIL_ALERT !== "contact@domain.com") {
             MailApp.sendEmail(CONFIG.EMAIL_ALERT, "MCC Alert: Sub-Account Inactive/Suspended", inactiveAccounts.join("\n"));
        }
    } else {
        Logger.log("All accounts appear active and registering impressions.");
    }
}
