const { PermissionFlagsBits } = require('discord.js');
const { embed, ok, err, resolveUser, canModerate, sendLog } = require('../../utils/helpers');

module.exports = {
  name: 'ban',
  description: 'Bannit un membre (présent ou non sur le serveur).',
  usage: 'ban @membre|ID [raison]',
  permissions: [PermissionFlagsBits.BanMembers],
  botPermissions: [PermissionFlagsBits.BanMembers],
  async execute(message, args, client, s) {
    const user = await resolveUser(client, args.shift());
    if (!user) return message.reply({ embeds: [err(`Usage : \`${s.prefix}${this.usage}\``)] });
    const member = await message.guild.members.fetch(user.id).catch(() => null);
    if (member) {
      const problem = canModerate(message, member);
      if (problem) return message.reply({ embeds: [err(problem)] });
    } else if (user.id === message.author.id) {
      return message.reply({ embeds: [err("Tu ne peux pas te bannir toi-même.")] });
    }
    const reason = args.join(' ') || 'Aucune raison fournie';
    await message.guild.members.ban(user.id, { reason: `${message.author.tag} : ${reason}` });
    message.reply({ embeds: [ok(`**${user.tag}** a été banni. Raison : ${reason}`)] });
    sendLog(message.guild, s, embed(`🔨 **${user.tag}** banni par ${message.author} — ${reason}`, 'error'));
  },
};
