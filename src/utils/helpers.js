const { EmbedBuilder } = require('discord.js');

const COLORS = { main: 0x5865f2, success: 0x57f287, error: 0xed4245, warn: 0xfee75c };

const embed = (description, color = 'main') =>
  new EmbedBuilder().setColor(COLORS[color] ?? color).setDescription(description);
const ok = (d) => embed(`✅ ${d}`, 'success');
const err = (d) => embed(`❌ ${d}`, 'error');

const idFrom = (arg) => arg?.match(/\d{15,25}/)?.[0] ?? null;

async function resolveMember(message, arg) {
  const id = idFrom(arg);
  if (!id) return null;
  return message.guild.members.fetch(id).catch(() => null);
}

async function resolveUser(client, arg) {
  const id = idFrom(arg);
  if (!id) return null;
  return client.users.fetch(id).catch(() => null);
}

function resolveRole(message, arg) {
  if (!arg) return null;
  const id = idFrom(arg);
  if (id) return message.guild.roles.cache.get(id) ?? null;
  return message.guild.roles.cache.find((r) => r.name.toLowerCase() === arg.toLowerCase()) ?? null;
}

function resolveChannel(message, arg) {
  const id = idFrom(arg);
  return id ? message.guild.channels.cache.get(id) ?? null : null;
}

/** "10m", "2h", "1d", "30s" -> millisecondes (ou null) */
function parseDuration(str) {
  const m = /^(\d+)(s|m|h|d)$/i.exec(str ?? '');
  if (!m) return null;
  const mult = { s: 1e3, m: 6e4, h: 36e5, d: 864e5 }[m[2].toLowerCase()];
  return Number(m[1]) * mult;
}

function formatDuration(ms) {
  const s = Math.floor(ms / 1000);
  const parts = [];
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600),
    m = Math.floor((s % 3600) / 60), sec = s % 60;
  if (d) parts.push(`${d}j`);
  if (h) parts.push(`${h}h`);
  if (m) parts.push(`${m}min`);
  if (sec || !parts.length) parts.push(`${sec}s`);
  return parts.join(' ');
}

/** Variables : {user} {username} {server} {count} {level} */
function format(template, { user, guild, level }) {
  return template
    .replaceAll('{user}', user ? `<@${user.id}>` : '')
    .replaceAll('{username}', user?.username ?? '')
    .replaceAll('{server}', guild?.name ?? '')
    .replaceAll('{count}', guild?.memberCount ?? '')
    .replaceAll('{level}', level ?? '');
}

function progressBar(current, total, size = 14) {
  const filled = Math.round(Math.min(current / total, 1) * size);
  return '▰'.repeat(filled) + '▱'.repeat(size - filled);
}

async function sendLog(guild, settings, logEmbed) {
  if (!settings.log_channel) return;
  const ch = guild.channels.cache.get(settings.log_channel);
  if (ch?.isTextBased()) await ch.send({ embeds: [logEmbed] }).catch(() => {});
}

/** Retourne un message d'erreur si la modération est impossible, sinon null. */
function canModerate(message, target) {
  const { guild, member, author } = message;
  if (target.id === author.id) return "Tu ne peux pas t'appliquer cette action.";
  if (target.id === guild.ownerId) return 'Impossible de cibler le propriétaire du serveur.';
  if (target.id === guild.members.me.id) return 'Je ne peux pas me cibler moi-même.';
  if (author.id !== guild.ownerId && target.roles.highest.position >= member.roles.highest.position)
    return 'Ce membre a un rôle supérieur ou égal au tien.';
  if (target.roles.highest.position >= guild.members.me.roles.highest.position)
    return "Ce membre a un rôle supérieur ou égal au mien : je ne peux pas agir sur lui.";
  return null;
}

module.exports = {
  COLORS, embed, ok, err, idFrom, resolveMember, resolveUser, resolveRole,
  resolveChannel, parseDuration, formatDuration, format, progressBar, sendLog, canModerate,
};
