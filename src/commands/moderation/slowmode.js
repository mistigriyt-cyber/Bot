const { PermissionFlagsBits } = require('discord.js');
const { ok, err } = require('../../utils/helpers');

module.exports = {
  name: 'slowmode',
  aliases: ['slow'],
  description: 'Définit le mode lent du salon (0 pour désactiver, max 21600 s).',
  usage: 'slowmode <secondes>',
  permissions: [PermissionFlagsBits.ManageChannels],
  botPermissions: [PermissionFlagsBits.ManageChannels],
  async execute(message, args, client, s) {
    const n = Number.parseInt(args[0], 10);
    if (!Number.isInteger(n) || n < 0 || n > 21600) return message.reply({ embeds: [err('Valeur entre 0 et 21600 secondes.')] });
    await message.channel.setRateLimitPerUser(n);
    message.reply({ embeds: [ok(n ? `Mode lent : **${n}s**.` : 'Mode lent désactivé.')] });
  },
};
