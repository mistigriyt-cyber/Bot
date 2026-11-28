const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'data');
fs.mkdirSync(dir, { recursive: true });
const file = path.join(dir, 'bot.db');

/**
 * Moteur SQLite : better-sqlite3 si disponible (rapide), sinon le module intégré
 * à Node (node:sqlite, Node >= 22.5) — aucune compilation nécessaire.
 * Les deux exposent la même API pour ce que fait ce fichier.
 */
function openDatabase() {
  let firstError;
  try {
    const Database = require('better-sqlite3');
    const d = new Database(file);
    d.pragma('journal_mode = WAL');
    return d;
  } catch (e) {
    firstError = e;
  }
  try {
    const { DatabaseSync } = require('node:sqlite');
    const d = new DatabaseSync(file);
    d.exec('PRAGMA journal_mode = WAL');
    console.warn('ℹ️  better-sqlite3 indisponible, utilisation de node:sqlite (intégré à Node).');
    return d;
  } catch {
    throw new Error(
      `Impossible d'ouvrir la base SQLite.\n` +
        `- better-sqlite3 a échoué : ${firstError.message.split('\n')[0]}\n` +
        `- node:sqlite est indisponible (Node ${process.version}, il faut Node 22.5 ou plus récent).\n` +
        `→ Solution : choisis Node 22 (ou plus récent) dans les paramètres de ton hébergeur.`,
    );
  }
}

const db = openDatabase();

const DEFAULT_PREFIX = process.env.DEFAULT_PREFIX || '!';

db.exec(`
CREATE TABLE IF NOT EXISTS guilds (
  guild_id TEXT PRIMARY KEY,
  prefix TEXT NOT NULL DEFAULT '${DEFAULT_PREFIX.replace(/'/g, "''")}',
  log_channel TEXT,
  autorole TEXT,
  welcome_channel TEXT,
  welcome_message TEXT NOT NULL DEFAULT 'Bienvenue {user} sur **{server}** ! Nous sommes {count} membres 🎉',
  leave_channel TEXT,
  leave_message TEXT NOT NULL DEFAULT '{username} a quitté le serveur. 👋',
  xp_enabled INTEGER NOT NULL DEFAULT 1,
  xp_min INTEGER NOT NULL DEFAULT 15,
  xp_max INTEGER NOT NULL DEFAULT 25,
  xp_cooldown INTEGER NOT NULL DEFAULT 60,
  levelup_channel TEXT,
  levelup_message TEXT NOT NULL DEFAULT '🎉 GG {user}, tu passes niveau **{level}** !',
  stack_rewards INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS levels (
  guild_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  xp INTEGER NOT NULL DEFAULT 0,
  messages INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (guild_id, user_id)
);
CREATE TABLE IF NOT EXISTS role_boosts (
  guild_id TEXT NOT NULL,
  role_id TEXT NOT NULL,
  multiplier REAL NOT NULL,
  PRIMARY KEY (guild_id, role_id)
);
CREATE TABLE IF NOT EXISTS level_rewards (
  guild_id TEXT NOT NULL,
  level INTEGER NOT NULL,
  role_id TEXT NOT NULL,
  PRIMARY KEY (guild_id, level)
);
CREATE TABLE IF NOT EXISTS noxp_channels (
  guild_id TEXT NOT NULL,
  channel_id TEXT NOT NULL,
  PRIMARY KEY (guild_id, channel_id)
);
CREATE TABLE IF NOT EXISTS warns (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  mod_id TEXT NOT NULL,
  reason TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
`);

// Colonnes modifiables via setGuild (liste blanche contre les injections SQL)
const GUILD_COLUMNS = new Set([
  'prefix', 'log_channel', 'autorole', 'welcome_channel', 'welcome_message',
  'leave_channel', 'leave_message', 'xp_enabled', 'xp_min', 'xp_max',
  'xp_cooldown', 'levelup_channel', 'levelup_message', 'stack_rewards',
]);

const q = {
  insertGuild: db.prepare('INSERT OR IGNORE INTO guilds (guild_id) VALUES (?)'),
  getGuild: db.prepare('SELECT * FROM guilds WHERE guild_id = ?'),
  getUser: db.prepare('SELECT * FROM levels WHERE guild_id = ? AND user_id = ?'),
  addXp: db.prepare(`
    INSERT INTO levels (guild_id, user_id, xp, messages) VALUES (?, ?, ?, 1)
    ON CONFLICT(guild_id, user_id) DO UPDATE SET xp = MAX(0, xp + excluded.xp), messages = messages + 1
  `),
  setXp: db.prepare(`
    INSERT INTO levels (guild_id, user_id, xp) VALUES (?, ?, ?)
    ON CONFLICT(guild_id, user_id) DO UPDATE SET xp = excluded.xp
  `),
  resetUser: db.prepare('DELETE FROM levels WHERE guild_id = ? AND user_id = ?'),
  top: db.prepare('SELECT user_id, xp FROM levels WHERE guild_id = ? ORDER BY xp DESC LIMIT ? OFFSET ?'),
  count: db.prepare('SELECT COUNT(*) AS c FROM levels WHERE guild_id = ?'),
  rank: db.prepare('SELECT COUNT(*) + 1 AS r FROM levels WHERE guild_id = ? AND xp > ?'),
  boosts: db.prepare('SELECT role_id, multiplier FROM role_boosts WHERE guild_id = ?'),
  setBoost: db.prepare(`
    INSERT INTO role_boosts (guild_id, role_id, multiplier) VALUES (?, ?, ?)
    ON CONFLICT(guild_id, role_id) DO UPDATE SET multiplier = excluded.multiplier
  `),
  delBoost: db.prepare('DELETE FROM role_boosts WHERE guild_id = ? AND role_id = ?'),
  rewards: db.prepare('SELECT level, role_id FROM level_rewards WHERE guild_id = ? ORDER BY level ASC'),
  setReward: db.prepare(`
    INSERT INTO level_rewards (guild_id, level, role_id) VALUES (?, ?, ?)
    ON CONFLICT(guild_id, level) DO UPDATE SET role_id = excluded.role_id
  `),
  delReward: db.prepare('DELETE FROM level_rewards WHERE guild_id = ? AND level = ?'),
  noxp: db.prepare('SELECT channel_id FROM noxp_channels WHERE guild_id = ?'),
  addNoxp: db.prepare('INSERT OR IGNORE INTO noxp_channels (guild_id, channel_id) VALUES (?, ?)'),
  delNoxp: db.prepare('DELETE FROM noxp_channels WHERE guild_id = ? AND channel_id = ?'),
  addWarn: db.prepare('INSERT INTO warns (guild_id, user_id, mod_id, reason, created_at) VALUES (?, ?, ?, ?, ?)'),
  warns: db.prepare('SELECT * FROM warns WHERE guild_id = ? AND user_id = ? ORDER BY id DESC'),
  clearWarns: db.prepare('DELETE FROM warns WHERE guild_id = ? AND user_id = ?'),
};

module.exports = {
  DEFAULT_PREFIX,

  getGuild(guildId) {
    q.insertGuild.run(guildId);
    return q.getGuild.get(guildId);
  },
  setGuild(guildId, column, value) {
    if (!GUILD_COLUMNS.has(column)) throw new Error(`Colonne invalide : ${column}`);
    q.insertGuild.run(guildId);
    db.prepare(`UPDATE guilds SET ${column} = ? WHERE guild_id = ?`).run(value, guildId);
  },

  getUser: (g, u) => q.getUser.get(g, u) ?? { guild_id: g, user_id: u, xp: 0, messages: 0 },
  addXp(g, u, amount) {
    q.addXp.run(g, u, amount);
    return q.getUser.get(g, u).xp;
  },
  setXp(g, u, xp) { q.setXp.run(g, u, Math.max(0, Math.floor(xp))); },
  resetUser: (g, u) => q.resetUser.run(g, u),
  top: (g, limit, offset) => q.top.all(g, limit, offset),
  countUsers: (g) => q.count.get(g).c,
  rankOf: (g, xp) => q.rank.get(g, xp).r,

  getBoosts: (g) => q.boosts.all(g),
  setBoost: (g, r, m) => q.setBoost.run(g, r, m),
  delBoost: (g, r) => q.delBoost.run(g, r).changes > 0,

  getRewards: (g) => q.rewards.all(g),
  setReward: (g, l, r) => q.setReward.run(g, l, r),
  delReward: (g, l) => q.delReward.run(g, l).changes > 0,

  getNoxp: (g) => q.noxp.all(g).map((r) => r.channel_id),
  addNoxp: (g, c) => q.addNoxp.run(g, c),
  delNoxp: (g, c) => q.delNoxp.run(g, c).changes > 0,

  addWarn: (g, u, m, reason) => q.addWarn.run(g, u, m, reason, Date.now()),
  getWarns: (g, u) => q.warns.all(g, u),
  clearWarns: (g, u) => q.clearWarns.run(g, u).changes,
};
