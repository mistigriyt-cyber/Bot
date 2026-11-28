const { PermissionFlagsBits } = require('discord.js');
const { embed, ok, err, resolveMember, canModerate, parseDuration, formatDuration, sendLog } = require('../../utils/helpers');

const MAX = 28 * 24 * 60 * 60 * 1000;

module.exports = {
  name: 'timeout',
  aliases: ['mute'],
  description: 'Rend un membre muet temporairement (max 28 jours).',
  usage: 'timeout @membre <durée : 30s, 10m, 2h, 1d> [raison]',
  permissions: [PermissionFlagsBits.ModerateMembers],
  botPermissions: [PermissionFlagsBits.ModerateMembers],
  async execute(message, args, client, s) {
    const target = await resolveMember(message, args.shift());
    const ms = parseDuration(args.shift());
    if (!target || !ms) return message.reply({ embeds: [err(`Usage : \`${s.prefix}${this.usage}\``)] });
    if (ms > MAX) return message.reply({ embeds: [err('Durée maximale : 28 jours.')] });
    const problem = canModerate(message, target);
    if (problem) return message.reply({ embeds: [err(problem)] });
    const reason = args.join(' ') || 'Aucune raison fournie';
    await target.timeout(ms, `${message.author.tag} : ${reason}`);
    message.reply({ embeds: [ok(`**${target.user.tag}** est muet pendant **${formatDuration(ms)}**. Raison : ${reason}`)] });
    sendLog(message.guild, s, embed(`🔇 **${target.user.tag}** muet ${formatDuration(ms)} par ${message.author} — ${reason}`, 'warn'));
  },
};
