const { embed } = require('../../utils/helpers');

module.exports = {
  name: 'ping',
  description: 'Latence du bot.',
  usage: 'ping',
  async execute(message, args, client) {
    const sent = await message.reply({ embeds: [embed('🏓 Calcul…')] });
    sent.edit({ embeds: [embed(`🏓 Pong ! Message : **${sent.createdTimestamp - message.createdTimestamp} ms** • API : **${Math.round(client.ws.ping)} ms**`)] });
  },
};
