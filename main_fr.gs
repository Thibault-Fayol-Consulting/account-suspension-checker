/**
 * --------------------------------------------------------------------------
 * account-suspension-checker - Google Ads Script for SMBs
 * --------------------------------------------------------------------------
 * Author: Thibault Fayol - Consultant SEA PME
 * Website: https://thibaultfayol.com
 * License: MIT
 * --------------------------------------------------------------------------
 */
var CONFIG = { TEST_MODE: true, NOTIFY_EMAIL: "contact@votredomaine.com" };
function main() {
    Logger.log("Scan du MCC pour les comptes suspendus...");
    if (typeof AdsManagerApp !== 'undefined') {
        var accountIter = AdsManagerApp.accounts().get();
        while (accountIter.hasNext()) { Logger.log("Scan de : " + accountIter.next().getName()); }
    }
}
