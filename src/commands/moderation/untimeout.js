const { PermissionFlagsBits } = require('discord.js');
const { embed, ok, err, resolveMember, sendLog } = require('../../utils/helpers');

module.exports = {
  name: 'untimeout',
  aliases: ['unmute'],
  description: "Retire le mute d'un membre.",
  usage: 'untimeout @membre',
  permissions: [PermissionFlagsBits.ModerateMembers],
  botPermissions: [PermissionFlagsBits.ModerateMembers],
  async execute(message, args, client, s) {
    const target = await resolveMember(message, args[0]);
    if (!target) return message.reply({ embeds: [err(`Usage : \`${s.prefix}${this.usage}\``)] });
    if (!target.isCommunicationDisabled()) return message.reply({ embeds: [err("Ce membre n'est pas muet.")] });
    await target.timeout(null, `Par ${message.author.tag}`);
    message.reply({ embeds: [ok(`**${target.user.tag}** peut de nouveau parler.`)] });
    sendLog(message.guild, s, embed(`🔊 **${target.user.tag}** démuté par ${message.author}`, 'success'));
  },
};
