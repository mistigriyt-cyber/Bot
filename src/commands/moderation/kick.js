const { PermissionFlagsBits } = require('discord.js');
const db = require('../../database');
const { embed, ok, err, resolveMember, canModerate, sendLog } = require('../../utils/helpers');

module.exports = {
  name: 'kick',
  description: 'Expulse un membre.',
  usage: 'kick @membre [raison]',
  permissions: [PermissionFlagsBits.KickMembers],
  botPermissions: [PermissionFlagsBits.KickMembers],
  async execute(message, args, client, s) {
    const target = await resolveMember(message, args.shift());
    if (!target) return message.reply({ embeds: [err(`Usage : \`${s.prefix}${this.usage}\``)] });
    const problem = canModerate(message, target);
    if (problem) return message.reply({ embeds: [err(problem)] });
    const reason = args.join(' ') || 'Aucune raison fournie';
    await target.kick(`${message.author.tag} : ${reason}`);
    message.reply({ embeds: [ok(`**${target.user.tag}** a été expulsé. Raison : ${reason}`)] });
    sendLog(message.guild, s, embed(`👢 **${target.user.tag}** expulsé par ${message.author} — ${reason}`, 'warn'));
  },
};
