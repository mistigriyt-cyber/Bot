const { PermissionFlagsBits } = require('discord.js');
const db = require('../../database');
const { levelFromXp, totalXpForLevel, syncRewards } = require('../../utils/levels');
const { ok, err, resolveMember } = require('../../utils/helpers');

module.exports = {
  name: 'setxp',
  aliases: ['modxp'],
  description: "Modifie l'XP ou le niveau d'un membre.",
  usage: 'setxp <add|remove|set|level|reset> @membre [valeur]',
  permissions: [PermissionFlagsBits.ManageGuild],
  async execute(message, args, client, s) {
    const action = args[0]?.toLowerCase();
    const member = await resolveMember(message, args[1]);
    const value = Number.parseInt(args[2], 10);
    const reply = (e) => message.reply({ embeds: [e], allowedMentions: { parse: [] } });

    if (!['add', 'remove', 'set', 'level', 'reset'].includes(action) || !member) {
      return reply(err(`Usage : \`${s.prefix}${this.usage}\``));
    }
    if (member.user.bot) return reply(err('Les bots ne gagnent pas d’XP.'));
    if (action !== 'reset' && (!Number.isInteger(value) || value < 0 || value > 10_000_000)) {
      return reply(err('Valeur invalide.'));
    }

    const gid = message.guild.id;
    const current = db.getUser(gid, member.id).xp;
    let next;
    if (action === 'add') next = current + value;
    else if (action === 'remove') next = Math.max(0, current - value);
    else if (action === 'set') next = value;
    else if (action === 'level') next = totalXpForLevel(value);
    else next = 0;

    if (action === 'reset') db.resetUser(gid, member.id);
    else db.setXp(gid, member.id, next);

    const { level } = levelFromXp(next);
    await syncRewards(member, level, s);
    reply(ok(`${member} : **${next} XP** (niveau **${level}**).`));
  },
};
