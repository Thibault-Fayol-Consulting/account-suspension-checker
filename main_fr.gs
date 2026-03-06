/**
 * --------------------------------------------------------------------------
 * account-suspension-checker - Google Ads Script for SMBs
 * --------------------------------------------------------------------------
 * Author: Thibault Fayol - Consultant SEA PME
 * Website: https://thibaultfayol.com
 * License: MIT
 * --------------------------------------------------------------------------
 */
var CONFIG = { TEST_MODE: true, EMAIL_ALERT: "contact@votredomaine.com" };
function main() {
    Logger.log("Script MCC : Vérification des sous-comptes...");
    if (typeof AdsManagerApp === 'undefined') {
        Logger.log("ERREUR : Ce script DOIT être exécuté depuis un Compte Administrateur (MCC), pas un compte simple.");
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
            var stats = account.getStatsFor("LAST_7_DAYS");
            if (stats.getImpressions() === 0) {
                inactiveAccounts.push(account.getName() + " (" + account.getCustomerId() + ") - 0 impr. Vérifiez suspension ou facturation !");
            }
        } catch(e) {
            inactiveAccounts.push(account.getName() + " (" + account.getCustomerId() + ") - ERREUR : " + e.message);
        }
    }
    
    Logger.log("A scanné " + total + " sous-comptes.");
    if (inactiveAccounts.length > 0) {
        Logger.log("⚠️ Comptes signalés :\n" + inactiveAccounts.join("\n"));
        if (!CONFIG.TEST_MODE && CONFIG.EMAIL_ALERT !== "contact@votredomaine.com") {
             MailApp.sendEmail(CONFIG.EMAIL_ALERT, "Alerte MCC : Sous-comptes inactifs/suspendus", inactiveAccounts.join("\n"));
        }
    } else {
        Logger.log("Tous les comptes semblent actifs avec des impressions.");
    }
}
