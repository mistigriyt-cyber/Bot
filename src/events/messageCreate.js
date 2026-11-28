const { Collection } = require('discord.js');
const db = require('../database');
const { levelFromXp, getBoost, syncRewards } = require('../utils/levels');
const { embed, err, format } = require('../utils/helpers');

const xpCooldowns = new Map();
const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

async function handleXp(message, settings) {
  if (!settings.xp_enabled) return;
  const { guild, member, author } = message;
  if (!member || db.getNoxp(guild.id).includes(message.channel.id)) return;

  const key = `${guild.id}-${author.id}`;
  const now = Date.now();
  if ((xpCooldowns.get(key) ?? 0) > now) return;
  xpCooldowns.set(key, now + settings.xp_cooldown * 1000);

  const min = Math.min(settings.xp_min, settings.xp_max);
  const max = Math.max(settings.xp_min, settings.xp_max);
  const gain = Math.max(1, Math.round(rand(min, max) * getBoost(member)));

  const before = levelFromXp(db.getUser(guild.id, author.id).xp).level;
  const after = levelFromXp(db.addXp(guild.id, author.id, gain)).level;
  if (after <= before) return;

  await syncRewards(member, after, settings);

  if (settings.levelup_channel === 'off') return;
  const target = settings.levelup_channel
    ? guild.channels.cache.get(settings.levelup_channel)
    : message.channel;
  if (target?.isTextBased()) {
    await target
      .send({ content: format(settings.levelup_message, { user: author, guild, level: after }), allowedMentions: { users: [author.id] } })
      .catch(() => {});
  }
}

module.exports = {
  name: 'messageCreate',
  async execute(client, message) {
    if (message.author.bot || !message.guild) return;

    const settings = db.getGuild(message.guild.id);
    await handleXp(message, settings).catch((e) => console.error('[xp]', e));

    // Détection du préfixe : préfixe du serveur ou mention du bot
    const mention = new RegExp(`^<@!?${client.user.id}>\\s*`);
    let content = message.content;
    if (content.startsWith(settings.prefix)) content = content.slice(settings.prefix.length);
    else if (mention.test(content)) {
      content = content.replace(mention, '');
      if (!content.trim()) {
        return message.reply({ embeds: [embed(`Mon préfixe sur ce serveur est \`${settings.prefix}\` — tape \`${settings.prefix}help\` pour l'aide.`)] });
      }
    } else return;

    const args = content.trim().split(/\s+/);
    const name = args.shift()?.toLowerCase();
    if (!name) return;
    const command = client.commands.get(name) ?? client.commands.get(client.aliases.get(name));
    if (!command) return;

    // Permissions
    if (command.permissions?.length && !message.member.permissions.has(command.permissions)) {
      return message.reply({ embeds: [err("Tu n'as pas la permission d'utiliser cette commande.")] });
    }
    if (command.botPermissions?.length && !message.guild.members.me.permissions.has(command.botPermissions)) {
      return message.reply({ embeds: [err("Il me manque des permissions pour exécuter cette commande.")] });
    }

    // Cooldown par commande
    if (!client.cooldowns.has(command.name)) client.cooldowns.set(command.name, new Collection());
    const timestamps = client.cooldowns.get(command.name);
    const wait = (command.cooldown ?? 3) * 1000;
    const expires = (timestamps.get(message.author.id) ?? 0) + wait;
    if (Date.now() < expires) {
      return message.reply({ embeds: [err(`Patiente encore ${Math.ceil((expires - Date.now()) / 1000)}s.`)] });
    }
    timestamps.set(message.author.id, Date.now());

    try {
      await command.execute(message, args, client, settings);
    } catch (e) {
      console.error(`[commande ${command.name}]`, e);
      message.reply({ embeds: [err("Une erreur est survenue pendant l'exécution de la commande.")] }).catch(() => {});
    }
  },
};
