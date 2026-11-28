const { ActivityType } = require('discord.js');
const { DEFAULT_PREFIX } = require('../database');

module.exports = {
  name: 'ready', // (renommé 'clientReady' en discord.js >= 14.22 ; 'ready' fonctionne toujours)
  once: true,
  execute(client) {
    console.log(`✅ Connecté en tant que ${client.user.tag} sur ${client.guilds.cache.size} serveur(s)`);
    client.user.setPresence({
      activities: [{ name: `${DEFAULT_PREFIX}help | ${client.guilds.cache.size} serveurs`, type: ActivityType.Watching }],
    });
  },
};
