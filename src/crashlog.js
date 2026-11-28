const fs = require('fs');
const path = require('path');

const LOG_FILE = path.join(__dirname, '..', 'crash.log');

function report(title, error) {
  const text = `[${new Date().toISOString()}] ${title} | Node ${process.version} | ${process.platform}/${process.arch}\n${error?.stack ?? error}\n\n`;
  console.error(`\n❌ ${text}`);
  try {
    fs.appendFileSync(LOG_FILE, text);
  } catch {
    /* disque en lecture seule : on ignore */
  }
}

/**
 * Erreur fatale au démarrage : on garde le processus en vie pour que la console
 * de l'hébergeur reste ouverte et que l'erreur reste lisible (crash.log aussi).
 * Corrige l'erreur puis redémarre le bot.
 */
function fatal(title, error) {
  report(title, error);
  console.error('⏸️  Le bot est arrêté mais le processus reste actif pour que tu puisses lire l\'erreur ci-dessus.');
  console.error('    Corrige le problème puis redémarre le serveur. Détails aussi dans crash.log.');
  setInterval(() => {}, 1 << 30);
}

process.on('uncaughtException', (e) => report('uncaughtException', e));
process.on('unhandledRejection', (e) => report('unhandledRejection', e));

module.exports = { report, fatal };
