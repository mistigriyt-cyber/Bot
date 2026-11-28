const { EmbedBuilder } = require('discord.js');
const { COLORS, err } = require('../../utils/helpers');

const TITLES = {
  config: '⚙️ Configuration',
  levels: '📈 Niveaux',
  moderation: '🛡️ Modération',
  utility: '🧰 Utilitaires',
};

module.exports = {
  name: 'help',
  aliases: ['aide', 'h'],
  description: "Affiche l'aide du bot.",
  usage: 'help [commande]',
  async execute(message, args, client, s) {
    if (args[0]) {
      const name = args[0].toLowerCase();
      const cmd = client.commands.get(name) ?? client.commands.get(client.aliases.get(name));
      if (!cmd) return message.reply({ embeds: [err('Commande introuvable.')] });
      const e = new EmbedBuilder()
        .setColor(COLORS.main)
        .setTitle(`${s.prefix}${cmd.name}`)
        .setDescription(cmd.description)
        .addFields({ name: 'Usage', value: `\`${s.prefix}${cmd.usage ?? cmd.name}\`` });
      if (cmd.aliases?.length) e.addFields({ name: 'Alias', value: cmd.aliases.map((a) => `\`${a}\``).join(', ') });
      return message.reply({ embeds: [e] });
    }

    const e = new EmbedBuilder()
      .setColor(COLORS.main)
      .setTitle(`Aide — préfixe \`${s.prefix}\``)
      .setFooter({ text: `${s.prefix}help <commande> pour le détail` });
    for (const [cat, title] of Object.entries(TITLES)) {
      const cmds = client.commands.filter((c) => c.category === cat).map((c) => `\`${c.name}\``);
      if (cmds.length) e.addFields({ name: title, value: cmds.join(' ') });
    }
    message.reply({ embeds: [e] });
  },
};
