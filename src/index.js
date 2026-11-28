// Point d'entrée : toute erreur de démarrage est affichée et conservée dans crash.log
const { fatal } = require('./crashlog');

console.log(`🚀 Démarrage… (Node ${process.version})`);

try {
  require('./bot');
} catch (e) {
  fatal('Échec au démarrage', e);
}
