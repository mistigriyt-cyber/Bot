const { EmbedBuilder } = require('discord.js');
const { COLORS, resolveMember } = require('../../utils/helpers');

module.exports = {
  name: 'userinfo',
  aliases: ['ui', 'whois'],
  description: "Informations sur un membre.",
  usage: 'userinfo [@membre]',
  async execute(message, args) {
    const m = (args[0] && (await resolveMember(message, args[0]))) || message.member;
    const roles = m.roles.cache.filter((r) => r.id !== message.guild.id).sort((a, b) => b.position - a.position).map((r) => `<@&${r.id}>`);
    message.reply({
      embeds: [
        new EmbedBuilder()
          .setColor(m.displayColor || COLORS.main)
          .setAuthor({ name: m.user.tag, iconURL: m.displayAvatarURL() })
          .setThumbnail(m.displayAvatarURL())
          .addFields(
            { name: 'ID', value: m.id, inline: true },
            { name: 'Compte créé', value: `<t:${Math.floor(m.user.createdTimestamp / 1000)}:R>`, inline: true },
            { name: 'A rejoint', value: m.joinedTimestamp ? `<t:${Math.floor(m.joinedTimestamp / 1000)}:R>` : 'inconnu', inline: true },
            { name: `Rôles (${roles.length})`, value: roles.slice(0, 20).join(' ') || 'Aucun' },
          ),
      ],
      allowedMentions: { parse: [] },
    });
  },
};
