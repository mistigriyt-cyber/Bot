const { EmbedBuilder } = require('discord.js');
const { COLORS, resolveMember } = require('../../utils/helpers');

module.exports = {
  name: 'avatar',
  aliases: ['pp'],
  description: "Affiche l'avatar d'un membre.",
  usage: 'avatar [@membre]',
  async execute(message, args) {
    const member = (args[0] && (await resolveMember(message, args[0]))) || message.member;
    message.reply({
      embeds: [new EmbedBuilder().setColor(COLORS.main).setTitle(`Avatar de ${member.displayName}`).setImage(member.displayAvatarURL({ size: 1024 }))],
    });
  },
};
