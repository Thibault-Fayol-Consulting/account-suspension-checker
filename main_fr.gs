/**
 * --------------------------------------------------------------------------
 * Account Suspension Checker — Script Google Ads (MCC)
 * --------------------------------------------------------------------------
 * Parcourt tous les sous-comptes d'un compte Administrateur (MCC) et
 * signale ceux ayant enregistre zero impression sur les 7 derniers jours
 * — indicateur fort de suspension, probleme de facturation ou erreur de
 * configuration.
 *
 * Auteur :  Thibault Fayol — Consultant SEA PME
 * Site :    https://thibaultfayol.com
 * Licence : MIT
 * --------------------------------------------------------------------------
 */

var CONFIG = {
  TEST_MODE: true,                      // true = log uniquement, false = envoie les alertes email
  EMAIL: 'contact@votredomaine.com',    // Destinataire des alertes
  LOOKBACK: 'LAST_7_DAYS'              // Periode de verification
};

function main() {
  try {
    Logger.log('Script MCC — Verification des sous-comptes...');

    if (typeof AdsManagerApp === 'undefined') {
      Logger.log('ERREUR : Ce script DOIT etre execute depuis un Compte Administrateur (MCC).');
      return;
    }

    var accountIter = AdsManagerApp.accounts().get();
    var signales = [];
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
          signales.push(account.getName() + ' (' + account.getCustomerId() +
                        ') — 0 impressions. Verifiez suspension ou facturation.');
        }
      } catch (e) {
        signales.push(account.getName() + ' (' + account.getCustomerId() +
                      ') — ERREUR : ' + e.message);
      }
    }

    Logger.log('Scanne ' + total + ' sous-comptes.');

    if (signales.length > 0) {
      var body = 'Les comptes suivants ont enregistre zero impression sur ' +
                 CONFIG.LOOKBACK + ' :\n\n' + signales.join('\n');
      Logger.log('Comptes signales :\n' + body);

      if (!CONFIG.TEST_MODE && CONFIG.EMAIL !== 'contact@votredomaine.com') {
        MailApp.sendEmail(CONFIG.EMAIL,
          'Alerte MCC : ' + signales.length + ' sous-compte(s) inactif(s)/suspendu(s)',
          body);
        Logger.log('Email d\'alerte envoye a ' + CONFIG.EMAIL);
      }
    } else {
      Logger.log('Tous les comptes semblent actifs avec des impressions.');
    }
  } catch (e) {
    Logger.log('ERREUR FATALE : ' + e.message);
    if (!CONFIG.TEST_MODE && CONFIG.EMAIL !== 'contact@votredomaine.com') {
      MailApp.sendEmail(CONFIG.EMAIL, 'Suspension Checker MCC — Erreur script', e.message);
    }
  }
}
