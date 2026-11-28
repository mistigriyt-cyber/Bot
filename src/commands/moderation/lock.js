const { PermissionFlagsBits } = require('discord.js');
const { ok } = require('../../utils/helpers');

module.exports = {
  name: 'lock',
  description: 'Verrouille le salon (les membres ne peuvent plus écrire).',
  usage: 'lock',
  permissions: [PermissionFlagsBits.ManageChannels],
  botPermissions: [PermissionFlagsBits.ManageChannels],
  async execute(message) {
    await message.channel.permissionOverwrites.edit(message.guild.roles.everyone, { SendMessages: false });
    message.reply({ embeds: [ok('🔒 Salon verrouillé.')] });
  },
};
