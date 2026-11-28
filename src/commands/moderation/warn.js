const { PermissionFlagsBits } = require('discord.js');
const db = require('../../database');
const { embed, ok, err, resolveMember, canModerate, sendLog } = require('../../utils/helpers');

module.exports = {
  name: 'warn',
  description: 'Avertit un membre.',
  usage: 'warn @membre <raison>',
  permissions: [PermissionFlagsBits.ModerateMembers],
  async execute(message, args, client, s) {
    const target = await resolveMember(message, args.shift());
    const reason = args.join(' ');
    if (!target || !reason) return message.reply({ embeds: [err(`Usage : \`${s.prefix}${this.usage}\``)] });
    if (target.user.bot) return message.reply({ embeds: [err('Impossible d’avertir un bot.')] });
    const problem = canModerate(message, target);
    if (problem) return message.reply({ embeds: [err(problem)] });

    db.addWarn(message.guild.id, target.id, message.author.id, reason.slice(0, 500));
    const total = db.getWarns(message.guild.id, target.id).length;
    message.reply({ embeds: [ok(`**${target.user.tag}** averti (${total} avertissement${total > 1 ? 's' : ''}). Raison : ${reason}`)] });
    target.send({ embeds: [embed(`⚠️ Tu as reçu un avertissement sur **${message.guild.name}**.\nRaison : ${reason}`, 'warn')] }).catch(() => {});
    sendLog(message.guild, s, embed(`⚠️ **${target.user.tag}** averti par ${message.author} — ${reason}`, 'warn'));
  },
};
