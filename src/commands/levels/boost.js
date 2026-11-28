const { PermissionFlagsBits } = require('discord.js');
const db = require('../../database');
const { embed, ok, err, resolveRole } = require('../../utils/helpers');

module.exports = {
  name: 'boost',
  aliases: ['xpboost'],
  description: "Boosts d'XP par rôle (le plus haut multiplicateur des rôles du membre s'applique).",
  usage: 'boost <add @rôle <multiplicateur> | remove @rôle | list>',
  permissions: [PermissionFlagsBits.ManageGuild],
  async execute(message, args, client, s) {
    const sub = args.shift()?.toLowerCase() ?? 'list';
    const gid = message.guild.id;
    const reply = (e) => message.reply({ embeds: [e], allowedMentions: { parse: [] } });

    if (sub === 'add') {
      const role = resolveRole(message, args[0]);
      const mult = Number.parseFloat(String(args[1]).replace(',', '.'));
      if (!role) return reply(err('Rôle introuvable (utilise une mention ou un ID).'));
      if (!Number.isFinite(mult) || mult < 0.1 || mult > 10) return reply(err('Multiplicateur entre 0.1 et 10 (ex : `2` pour x2, `1.5` pour +50 %).'));
      db.setBoost(gid, role.id, mult);
      return reply(ok(`Les membres avec ${role} gagnent **x${mult}** d'XP.`));
    }
    if (sub === 'remove' || sub === 'delete') {
      const role = resolveRole(message, args[0]);
      if (!role) return reply(err('Rôle introuvable.'));
      return reply(db.delBoost(gid, role.id) ? ok(`Boost retiré pour ${role}.`) : err("Ce rôle n'a pas de boost."));
    }
    if (sub === 'list') {
      const boosts = db.getBoosts(gid).sort((a, b) => b.multiplier - a.multiplier);
      if (!boosts.length) return reply(embed(`Aucun boost configuré. Exemple : \`${s.prefix}boost add @VIP 2\``));
      return reply(embed(`**⚡ Boosts d'XP**\n${boosts.map((b) => `<@&${b.role_id}> — **x${b.multiplier}**`).join('\n')}`));
    }
    reply(err(`Usage : \`${s.prefix}${this.usage}\``));
  },
};
