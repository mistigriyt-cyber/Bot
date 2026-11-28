const { PermissionFlagsBits } = require('discord.js');
const db = require('../../database');
const { ok, err, resolveMember } = require('../../utils/helpers');

module.exports = {
  name: 'clearwarns',
  description: "Supprime tous les avertissements d'un membre.",
  usage: 'clearwarns @membre',
  permissions: [PermissionFlagsBits.ModerateMembers],
  async execute(message, args, client, s) {
    const target = await resolveMember(message, args[0]);
    if (!target) return message.reply({ embeds: [err(`Usage : \`${s.prefix}${this.usage}\``)] });
    const n = db.clearWarns(message.guild.id, target.id);
    message.reply({ embeds: [ok(`${n} avertissement(s) supprimé(s) pour **${target.user.tag}**.`)] });
  },
};
