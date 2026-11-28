const db = require('../database');
const { embed, sendLog } = require('../utils/helpers');

module.exports = {
  name: 'messageDelete',
  async execute(client, message) {
    if (!message.guild || message.author?.bot) return;
    const s = db.getGuild(message.guild.id);
    if (!s.log_channel) return;
    const content = message.content ? message.content.slice(0, 1000) : '*(contenu indisponible)*';
    await sendLog(
      message.guild,
      s,
      embed(`🗑️ Message de ${message.author ? `<@${message.author.id}>` : 'inconnu'} supprimé dans <#${message.channel.id}>\n\n${content}`, 'warn'),
    );
  },
};
