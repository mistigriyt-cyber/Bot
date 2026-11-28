const { EmbedBuilder } = require('discord.js');
const db = require('../../database');
const { levelFromXp } = require('../../utils/levels');
const { COLORS, embed } = require('../../utils/helpers');

const PER_PAGE = 10;

module.exports = {
  name: 'leaderboard',
  aliases: ['lb', 'top'],
  description: 'Classement des membres par XP.',
  usage: 'leaderboard [page]',
  async execute(message, args) {
    const total = db.countUsers(message.guild.id);
    const pages = Math.max(1, Math.ceil(total / PER_PAGE));
    const page = Math.min(Math.max(Number.parseInt(args[0], 10) || 1, 1), pages);
    const rows = db.top(message.guild.id, PER_PAGE, (page - 1) * PER_PAGE);

    if (!rows.length) return message.reply({ embeds: [embed("Personne n'a encore gagné d'XP.")] });

    const medals = ['🥇', '🥈', '🥉'];
    const lines = rows.map((r, i) => {
      const pos = (page - 1) * PER_PAGE + i;
      return `${medals[pos] ?? `**${pos + 1}.**`} <@${r.user_id}> — niveau **${levelFromXp(r.xp).level}** • ${r.xp} XP`;
    });

    message.reply({
      embeds: [new EmbedBuilder().setColor(COLORS.main).setTitle(`🏆 Classement — ${message.guild.name}`).setDescription(lines.join('\n')).setFooter({ text: `Page ${page}/${pages}` })],
      allowedMentions: { parse: [] },
    });
  },
};
