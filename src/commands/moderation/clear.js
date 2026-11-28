const { PermissionFlagsBits } = require('discord.js');
const { ok, err } = require('../../utils/helpers');

module.exports = {
  name: 'clear',
  aliases: ['purge'],
  description: 'Supprime des messages (1 à 100, de moins de 14 jours).',
  usage: 'clear <nombre>',
  permissions: [PermissionFlagsBits.ManageMessages],
  botPermissions: [PermissionFlagsBits.ManageMessages],
  async execute(message, args, client, s) {
    const n = Number.parseInt(args[0], 10);
    if (!Number.isInteger(n) || n < 1 || n > 100) return message.reply({ embeds: [err('Nombre entre 1 et 100.')] });
    await message.delete().catch(() => {});
    const deleted = await message.channel.bulkDelete(n, true);
    const info = await message.channel.send({ embeds: [ok(`${deleted.size} message(s) supprimé(s).`)] });
    setTimeout(() => info.delete().catch(() => {}), 4000);
  },
};
