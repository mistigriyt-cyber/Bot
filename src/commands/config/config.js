const { PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const db = require('../../database');
const { COLORS } = require('../../utils/helpers');

module.exports = {
  name: 'config',
  aliases: ['settings'],
  description: 'Affiche toute la configuration du bot sur ce serveur.',
  usage: 'config',
  permissions: [PermissionFlagsBits.ManageGuild],
  async execute(message, args, client, s) {
    const ch = (id) => (id ? `<#${id}>` : 'désactivé');
    const boosts = db.getBoosts(message.guild.id);
    const rewards = db.getRewards(message.guild.id);
    const e = new EmbedBuilder()
      .setColor(COLORS.main)
      .setTitle(`⚙️ Configuration — ${message.guild.name}`)
      .addFields(
        { name: 'Général', value: `Préfixe : \`${s.prefix}\`\nLogs : ${ch(s.log_channel)}\nAutorole : ${s.autorole ? `<@&${s.autorole}>` : 'aucun'}` },
        { name: 'Bienvenue / Au revoir', value: `Bienvenue : ${ch(s.welcome_channel)}\nAu revoir : ${ch(s.leave_channel)}` },
        {
          name: 'Niveaux',
          value: [
            `Statut : ${s.xp_enabled ? '✅ activé' : '❌ désactivé'}`,
            `XP par message : ${s.xp_min}–${s.xp_max} (cooldown ${s.xp_cooldown}s)`,
            `Annonce : ${s.levelup_channel === 'off' ? 'désactivée' : s.levelup_channel ? `<#${s.levelup_channel}>` : 'salon du message'}`,
            `Récompenses cumulées : ${s.stack_rewards ? 'oui' : 'non'}`,
            `Boosts de rôle : ${boosts.length} • Rôles-récompenses : ${rewards.length}`,
          ].join('\n'),
        },
      );
    message.reply({ embeds: [e] });
  },
};
