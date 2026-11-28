const { PermissionFlagsBits } = require('discord.js');
const db = require('../../database');
const { embed, ok, err } = require('../../utils/helpers');

module.exports = {
  name: 'prefix',
  aliases: ['setprefix'],
  description: 'Affiche ou change le préfixe du bot sur ce serveur.',
  usage: 'prefix [nouveau préfixe]',
  async execute(message, args, client, settings) {
    if (!args[0]) {
      return message.reply({ embeds: [embed(`Préfixe actuel : \`${settings.prefix}\``)] });
    }
    if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
      return message.reply({ embeds: [err('Il faut la permission **Gérer le serveur** pour changer le préfixe.')] });
    }
    const prefix = args[0];
    if (prefix.length > 5) return message.reply({ embeds: [err('Le préfixe fait 5 caractères maximum.')] });
    db.setGuild(message.guild.id, 'prefix', prefix);
    message.reply({ embeds: [ok(`Nouveau préfixe : \`${prefix}\``)] });
  },
};
