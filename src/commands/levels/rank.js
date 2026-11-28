const { EmbedBuilder } = require('discord.js');
const db = require('../../database');
const { levelFromXp, getBoost } = require('../../utils/levels');
const { COLORS, progressBar, resolveMember } = require('../../utils/helpers');

module.exports = {
  name: 'rank',
  aliases: ['level', 'niveau', 'xp'],
  description: "Affiche ton niveau, ton XP et ton boost.",
  usage: 'rank [@membre]',
  async execute(message, args) {
    const member = (args[0] && (await resolveMember(message, args[0]))) || message.member;
    const data = db.getUser(message.guild.id, member.id);
    const { level, current, needed } = levelFromXp(data.xp);
    const rank = db.rankOf(message.guild.id, data.xp);
    const boost = getBoost(member);

    const e = new EmbedBuilder()
      .setColor(COLORS.main)
      .setAuthor({ name: member.displayName, iconURL: member.displayAvatarURL() })
      .setThumbnail(member.displayAvatarURL())
      .addFields(
        { name: 'Niveau', value: `**${level}**`, inline: true },
        { name: 'Rang', value: `**#${rank}**`, inline: true },
        { name: 'Boost XP', value: `**x${boost}**`, inline: true },
        { name: `Progression — ${current} / ${needed} XP`, value: progressBar(current, needed) },
        { name: 'XP total', value: `${data.xp}`, inline: true },
        { name: 'Messages', value: `${data.messages}`, inline: true },
      );
    message.reply({ embeds: [e] });
  },
};
