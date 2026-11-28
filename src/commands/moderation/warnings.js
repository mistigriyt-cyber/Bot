const { PermissionFlagsBits } = require('discord.js');
const db = require('../../database');
const { embed, err, resolveMember } = require('../../utils/helpers');

module.exports = {
  name: 'warnings',
  aliases: ['warns', 'infractions'],
  description: "Liste les avertissements d'un membre.",
  usage: 'warnings @membre',
  permissions: [PermissionFlagsBits.ModerateMembers],
  async execute(message, args, client, s) {
    const target = await resolveMember(message, args[0]);
    if (!target) return message.reply({ embeds: [err(`Usage : \`${s.prefix}${this.usage}\``)] });
    const warns = db.getWarns(message.guild.id, target.id).slice(0, 15);
    if (!warns.length) return message.reply({ embeds: [embed(`**${target.user.tag}** n'a aucun avertissement.`)] });
    const lines = warns.map((w) => `**#${w.id}** • <t:${Math.floor(w.created_at / 1000)}:d> • par <@${w.mod_id}>\n${w.reason}`);
    message.reply({ embeds: [embed(`**⚠️ Avertissements de ${target.user.tag}**\n\n${lines.join('\n\n')}`, 'warn')], allowedMentions: { parse: [] } });
  },
};
