const { PermissionFlagsBits } = require('discord.js');
const db = require('../../database');
const { embed, ok, err, resolveRole } = require('../../utils/helpers');

module.exports = {
  name: 'reward',
  aliases: ['rewards', 'levelrole'],
  description: 'Rôles donnés automatiquement à certains niveaux.',
  usage: 'reward <add <niveau> @rôle | remove <niveau> | list>',
  permissions: [PermissionFlagsBits.ManageGuild],
  async execute(message, args, client, s) {
    const sub = args.shift()?.toLowerCase() ?? 'list';
    const gid = message.guild.id;
    const reply = (e) => message.reply({ embeds: [e], allowedMentions: { parse: [] } });

    if (sub === 'add') {
      const level = Number.parseInt(args[0], 10);
      const role = resolveRole(message, args[1]);
      if (!Number.isInteger(level) || level < 1 || level > 1000) return reply(err('Niveau entre 1 et 1000.'));
      if (!role) return reply(err('Rôle introuvable.'));
      if (role.position >= message.guild.members.me.roles.highest.position) {
        return reply(err('Ce rôle est au-dessus du mien : je ne pourrai pas le donner.'));
      }
      db.setReward(gid, level, role.id);
      return reply(ok(`Niveau **${level}** → ${role}.`));
    }
    if (sub === 'remove' || sub === 'delete') {
      const level = Number.parseInt(args[0], 10);
      return reply(db.delReward(gid, level) ? ok(`Récompense du niveau ${level} supprimée.`) : err('Aucune récompense à ce niveau.'));
    }
    if (sub === 'list') {
      const rewards = db.getRewards(gid);
      if (!rewards.length) return reply(embed(`Aucune récompense. Exemple : \`${s.prefix}reward add 10 @Actif\``));
      return reply(embed(`**🎁 Rôles-récompenses**\n${rewards.map((r) => `Niveau **${r.level}** → <@&${r.role_id}>`).join('\n')}`));
    }
    reply(err(`Usage : \`${s.prefix}${this.usage}\``));
  },
};
