const { PermissionFlagsBits } = require('discord.js');
const db = require('../../database');
const { embed, ok, err, resolveChannel, format } = require('../../utils/helpers');

module.exports = {
  name: 'welcome',
  aliases: ['bienvenue'],
  description: 'Configure le message de bienvenue. Variables : {user} {username} {server} {count}',
  usage: 'welcome <channel #salon | message <texte> | test | off>',
  permissions: [PermissionFlagsBits.ManageGuild],
  async execute(message, args, client, s) {
    const sub = args.shift()?.toLowerCase();
    const id = message.guild.id;

    if (sub === 'channel') {
      const ch = resolveChannel(message, args[0]);
      if (!ch?.isTextBased()) return message.reply({ embeds: [err('Salon textuel invalide.')] });
      db.setGuild(id, 'welcome_channel', ch.id);
      return message.reply({ embeds: [ok(`Messages de bienvenue envoyés dans ${ch}.`)] });
    }
    if (sub === 'message') {
      const text = args.join(' ');
      if (!text) return message.reply({ embeds: [err('Écris le message après la commande.')] });
      db.setGuild(id, 'welcome_message', text.slice(0, 1000));
      return message.reply({ embeds: [ok('Message de bienvenue mis à jour.')] });
    }
    if (sub === 'off') {
      db.setGuild(id, 'welcome_channel', null);
      return message.reply({ embeds: [ok('Messages de bienvenue désactivés.')] });
    }
    if (sub === 'test') {
      return message.reply({ embeds: [embed(format(s.welcome_message, { user: message.author, guild: message.guild }))] });
    }
    message.reply({
      embeds: [embed(`**Salon :** ${s.welcome_channel ? `<#${s.welcome_channel}>` : 'désactivé'}\n**Message :** ${s.welcome_message}\n\nUtilisation : \`${s.prefix}welcome channel #salon\`, \`message <texte>\`, \`test\`, \`off\``)],
    });
  },
};
