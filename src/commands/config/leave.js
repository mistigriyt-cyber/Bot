const { PermissionFlagsBits } = require('discord.js');
const db = require('../../database');
const { embed, ok, err, resolveChannel, format } = require('../../utils/helpers');

module.exports = {
  name: 'leave',
  aliases: ['aurevoir'],
  description: "Configure le message d'au revoir. Variables : {user} {username} {server} {count}",
  usage: 'leave <channel #salon | message <texte> | test | off>',
  permissions: [PermissionFlagsBits.ManageGuild],
  async execute(message, args, client, s) {
    const sub = args.shift()?.toLowerCase();
    const id = message.guild.id;

    if (sub === 'channel') {
      const ch = resolveChannel(message, args[0]);
      if (!ch?.isTextBased()) return message.reply({ embeds: [err('Salon textuel invalide.')] });
      db.setGuild(id, 'leave_channel', ch.id);
      return message.reply({ embeds: [ok(`Messages d'au revoir envoyés dans ${ch}.`)] });
    }
    if (sub === 'message') {
      const text = args.join(' ');
      if (!text) return message.reply({ embeds: [err('Écris le message après la commande.')] });
      db.setGuild(id, 'leave_message', text.slice(0, 1000));
      return message.reply({ embeds: [ok("Message d'au revoir mis à jour.")] });
    }
    if (sub === 'off') {
      db.setGuild(id, 'leave_channel', null);
      return message.reply({ embeds: [ok("Messages d'au revoir désactivés.")] });
    }
    if (sub === 'test') {
      return message.reply({ embeds: [embed(format(s.leave_message, { user: message.author, guild: message.guild }))] });
    }
    message.reply({
      embeds: [embed(`**Salon :** ${s.leave_channel ? `<#${s.leave_channel}>` : 'désactivé'}\n**Message :** ${s.leave_message}\n\nUtilisation : \`${s.prefix}leave channel #salon\`, \`message <texte>\`, \`test\`, \`off\``)],
    });
  },
};
