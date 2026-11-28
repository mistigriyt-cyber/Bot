const { EmbedBuilder } = require('discord.js');
const { COLORS } = require('../../utils/helpers');

module.exports = {
  name: 'serverinfo',
  aliases: ['si', 'server'],
  description: 'Informations sur le serveur.',
  usage: 'serverinfo',
  async execute(message) {
    const g = message.guild;
    message.reply({
      embeds: [
        new EmbedBuilder()
          .setColor(COLORS.main)
          .setTitle(g.name)
          .setThumbnail(g.iconURL())
          .addFields(
            { name: 'Propriétaire', value: `<@${g.ownerId}>`, inline: true },
            { name: 'Membres', value: `${g.memberCount}`, inline: true },
            { name: 'Salons', value: `${g.channels.cache.size}`, inline: true },
            { name: 'Rôles', value: `${g.roles.cache.size}`, inline: true },
            { name: 'Boosts', value: `${g.premiumSubscriptionCount ?? 0}`, inline: true },
            { name: 'Créé', value: `<t:${Math.floor(g.createdTimestamp / 1000)}:R>`, inline: true },
          ),
      ],
      allowedMentions: { parse: [] },
    });
  },
};
