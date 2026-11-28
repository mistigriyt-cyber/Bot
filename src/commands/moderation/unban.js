const { PermissionFlagsBits } = require('discord.js');
const { embed, ok, err, idFrom, sendLog } = require('../../utils/helpers');

module.exports = {
  name: 'unban',
  description: 'Débannit un utilisateur via son ID.',
  usage: 'unban <ID>',
  permissions: [PermissionFlagsBits.BanMembers],
  botPermissions: [PermissionFlagsBits.BanMembers],
  async execute(message, args, client, s) {
    const id = idFrom(args[0]);
    if (!id) return message.reply({ embeds: [err(`Usage : \`${s.prefix}${this.usage}\``)] });
    const ban = await message.guild.bans.fetch(id).catch(() => null);
    if (!ban) return message.reply({ embeds: [err("Cet utilisateur n'est pas banni.")] });
    await message.guild.members.unban(id, `Par ${message.author.tag}`);
    message.reply({ embeds: [ok(`**${ban.user.tag}** a été débanni.`)] });
    sendLog(message.guild, s, embed(`♻️ **${ban.user.tag}** débanni par ${message.author}`, 'success'));
  },
};
