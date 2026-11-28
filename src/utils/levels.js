const db = require('../database');

/** XP nécessaire pour passer du niveau `level` au suivant (formule type MEE6). */
const xpForLevel = (level) => 5 * level * level + 50 * level + 100;

/** Total d'XP cumulé nécessaire pour atteindre `level`. */
function totalXpForLevel(level) {
  let total = 0;
  for (let i = 0; i < level; i++) total += xpForLevel(i);
  return total;
}

/** Convertit un total d'XP en { level, current, needed }. */
function levelFromXp(xp) {
  let level = 0;
  let remaining = xp;
  while (remaining >= xpForLevel(level)) {
    remaining -= xpForLevel(level);
    level++;
  }
  return { level, current: remaining, needed: xpForLevel(level) };
}

/** Multiplicateur d'XP d'un membre : le plus haut boost parmi ses rôles (1 par défaut). */
function getBoost(member) {
  let best = 1;
  for (const { role_id, multiplier } of db.getBoosts(member.guild.id)) {
    if (member.roles.cache.has(role_id) && multiplier > best) best = multiplier;
  }
  return best;
}

/**
 * Applique les rôles-récompenses correspondant au niveau.
 * stack_rewards = 1 : tous les rôles jusqu'au niveau. Sinon uniquement le plus haut.
 */
async function syncRewards(member, level, settings) {
  const rewards = db.getRewards(member.guild.id);
  if (!rewards.length) return;
  const me = member.guild.members.me;
  const earned = rewards.filter((r) => r.level <= level);
  const keep = settings.stack_rewards ? earned : earned.slice(-1);
  const keepIds = new Set(keep.map((r) => r.role_id));

  for (const { role_id } of rewards) {
    const role = member.guild.roles.cache.get(role_id);
    if (!role || role.position >= me.roles.highest.position) continue;
    const has = member.roles.cache.has(role_id);
    if (keepIds.has(role_id) && !has) await member.roles.add(role).catch(() => {});
    else if (!keepIds.has(role_id) && has) await member.roles.remove(role).catch(() => {});
  }
}

module.exports = { xpForLevel, totalXpForLevel, levelFromXp, getBoost, syncRewards };
