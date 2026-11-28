const { PermissionFlagsBits } = require('discord.js');
const db = require('../../database');
const { embed, ok, err, resolveChannel } = require('../../utils/helpers');

module.exports = {
  name: 'noxp',
  description: "Salons où l'on ne gagne pas d'XP.",
  usage: 'noxp <add #salon | remove #salon | list>',
  permissions: [PermissionFlagsBits.ManageGuild],
  async execute(message, args, client, s) {
    const sub = args.shift()?.toLowerCase() ?? 'list';
    const gid = message.guild.id;
    const reply = (e) => message.reply({ embeds: [e] });

    if (sub === 'list') {
      const list = db.getNoxp(gid);
      return reply(embed(list.length ? `**Salons sans XP**\n${list.map((c) => `<#${c}>`).join('\n')}` : 'Aucun salon exclu.'));
    }
    const ch = resolveChannel(message, args[0]);
    if (!ch) return reply(err(`Usage : \`${s.prefix}${this.usage}\``));
    if (sub === 'add') {
      db.addNoxp(gid, ch.id);
      return reply(ok(`Plus d'XP dans ${ch}.`));
    }
    if (sub === 'remove') {
      return reply(db.delNoxp(gid, ch.id) ? ok(`L'XP est de nouveau active dans ${ch}.`) : err("Ce salon n'était pas exclu."));
    }
    reply(err(`Usage : \`${s.prefix}${this.usage}\``));
  },
};
