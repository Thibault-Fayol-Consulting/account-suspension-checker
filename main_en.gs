/**
 * --------------------------------------------------------------------------
 * Account Suspension Checker — Google Ads Script (MCC)
 * --------------------------------------------------------------------------
 * Scans all child accounts under a Manager (MCC) account and flags any
 * that registered zero impressions over the past 7 days — a strong
 * indicator of suspension, billing issues, or misconfiguration.
 *
 * Author:  Thibault Fayol — Consultant SEA PME
 * Website: https://thibaultfayol.com
 * License: MIT
 * --------------------------------------------------------------------------
 */

var CONFIG = {
  TEST_MODE: true,                      // true = log only, false = send email alerts
  EMAIL: 'contact@domain.com',          // Alert recipient
  LOOKBACK: 'LAST_7_DAYS'              // Period to check for impressions
};

function main() {
  try {
    Logger.log('MCC Script — Checking child accounts for inactivity...');

    if (typeof AdsManagerApp === 'undefined') {
      Logger.log('ERROR: This script MUST run from a Manager Account (MCC).');
      return;
    }

    var accountIter = AdsManagerApp.accounts().get();
    var flagged = [];
    var total = 0;

    while (accountIter.hasNext()) {
      var account = accountIter.next();
      AdsManagerApp.select(account);
      total++;

      try {
        var query = 'SELECT metrics.impressions FROM campaign ' +
                    'WHERE segments.date DURING ' + CONFIG.LOOKBACK;
        var rows = AdsApp.search(query);
        var totalImpressions = 0;

        while (rows.hasNext()) {
          var row = rows.next();
          totalImpressions += row.metrics.impressions;
        }

        if (totalImpressions === 0) {
          flagged.push(account.getName() + ' (' + account.getCustomerId() +
                       ') — 0 impressions. Check for suspension or billing issue.');
        }
      } catch (e) {
        flagged.push(account.getName() + ' (' + account.getCustomerId() +
                     ') — ERROR: ' + e.message);
      }
    }

    Logger.log('Scanned ' + total + ' sub-accounts.');

    if (flagged.length > 0) {
      var body = 'The following accounts had zero impressions over ' +
                 CONFIG.LOOKBACK + ':\n\n' + flagged.join('\n');
      Logger.log('Flagged Accounts:\n' + body);

      if (!CONFIG.TEST_MODE && CONFIG.EMAIL !== 'contact@domain.com') {
        MailApp.sendEmail(CONFIG.EMAIL,
          'MCC Alert: ' + flagged.length + ' Sub-Account(s) Inactive/Suspended',
          body);
        Logger.log('Alert email sent to ' + CONFIG.EMAIL);
      }
    } else {
      Logger.log('All accounts appear active and registering impressions.');
    }
  } catch (e) {
    Logger.log('FATAL ERROR: ' + e.message);
    if (!CONFIG.TEST_MODE && CONFIG.EMAIL !== 'contact@domain.com') {
      MailApp.sendEmail(CONFIG.EMAIL, 'MCC Suspension Checker — Script Error', e.message);
    }
  }
}
