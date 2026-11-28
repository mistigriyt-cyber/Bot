const { PermissionFlagsBits } = require('discord.js');
const db = require('../../database');
const { embed, ok, err, resolveChannel } = require('../../utils/helpers');

module.exports = {
  name: 'logs',
  description: 'Salon des logs (arrivées, départs, messages supprimés, sanctions).',
  usage: 'logs <#salon | off>',
  permissions: [PermissionFlagsBits.ManageGuild],
  async execute(message, args, client, s) {
    if (!args[0]) {
      return message.reply({ embeds: [embed(`Salon de logs : ${s.log_channel ? `<#${s.log_channel}>` : 'désactivé'}`)] });
    }
    if (args[0].toLowerCase() === 'off') {
      db.setGuild(message.guild.id, 'log_channel', null);
      return message.reply({ embeds: [ok('Logs désactivés.')] });
    }
    const ch = resolveChannel(message, args[0]);
    if (!ch?.isTextBased()) return message.reply({ embeds: [err('Salon textuel invalide.')] });
    db.setGuild(message.guild.id, 'log_channel', ch.id);
    message.reply({ embeds: [ok(`Logs envoyés dans ${ch}.`)] });
  },
};
