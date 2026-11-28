const { PermissionFlagsBits } = require('discord.js');
const { ok } = require('../../utils/helpers');

module.exports = {
  name: 'unlock',
  description: 'Déverrouille le salon.',
  usage: 'unlock',
  permissions: [PermissionFlagsBits.ManageChannels],
  botPermissions: [PermissionFlagsBits.ManageChannels],
  async execute(message) {
    await message.channel.permissionOverwrites.edit(message.guild.roles.everyone, { SendMessages: null });
    message.reply({ embeds: [ok('🔓 Salon déverrouillé.')] });
  },
};
