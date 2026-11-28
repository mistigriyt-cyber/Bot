const { PermissionFlagsBits } = require('discord.js');
const db = require('../../database');
const { embed, ok, err, resolveRole } = require('../../utils/helpers');

module.exports = {
  name: 'autorole',
  description: 'Rôle donné automatiquement aux nouveaux membres.',
  usage: 'autorole <@rôle | off>',
  permissions: [PermissionFlagsBits.ManageGuild],
  async execute(message, args, client, s) {
    if (!args[0]) {
      return message.reply({ embeds: [embed(`Rôle automatique : ${s.autorole ? `<@&${s.autorole}>` : 'aucun'}`)] });
    }
    if (args[0].toLowerCase() === 'off') {
      db.setGuild(message.guild.id, 'autorole', null);
      return message.reply({ embeds: [ok('Rôle automatique désactivé.')] });
    }
    const role = resolveRole(message, args.join(' '));
    if (!role) return message.reply({ embeds: [err('Rôle introuvable.')] });
    if (role.position >= message.guild.members.me.roles.highest.position) {
      return message.reply({ embeds: [err('Ce rôle est au-dessus du mien : je ne pourrai pas le donner.')] });
    }
    db.setGuild(message.guild.id, 'autorole', role.id);
    message.reply({ embeds: [ok(`Les nouveaux membres recevront ${role}.`)] });
  },
};
