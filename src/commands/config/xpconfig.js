const { PermissionFlagsBits } = require('discord.js');
const db = require('../../database');
const { embed, ok, err, resolveChannel } = require('../../utils/helpers');

const int = (v, min, max) => {
  const n = Number.parseInt(v, 10);
  return Number.isInteger(n) && n >= min && n <= max ? n : null;
};

module.exports = {
  name: 'xpconfig',
  aliases: ['levelconfig'],
  description: 'Configure le système de niveaux.',
  usage: 'xpconfig <on|off | min <n> | max <n> | cooldown <sec> | channel <#salon|here|off> | message <texte> | stack <on|off>>',
  permissions: [PermissionFlagsBits.ManageGuild],
  async execute(message, args, client, s) {
    const sub = args.shift()?.toLowerCase();
    const id = message.guild.id;
    const reply = (e) => message.reply({ embeds: [e] });

    switch (sub) {
      case 'on':
      case 'off':
        db.setGuild(id, 'xp_enabled', sub === 'on' ? 1 : 0);
        return reply(ok(`Système de niveaux ${sub === 'on' ? 'activé' : 'désactivé'}.`));
      case 'min': {
        const n = int(args[0], 1, 1000);
        if (!n) return reply(err('Valeur entre 1 et 1000.'));
        db.setGuild(id, 'xp_min', n);
        return reply(ok(`XP minimum par message : **${n}**.`));
      }
      case 'max': {
        const n = int(args[0], 1, 1000);
        if (!n) return reply(err('Valeur entre 1 et 1000.'));
        db.setGuild(id, 'xp_max', n);
        return reply(ok(`XP maximum par message : **${n}**.`));
      }
      case 'cooldown': {
        const n = int(args[0], 0, 3600);
        if (n === null) return reply(err('Valeur en secondes entre 0 et 3600.'));
        db.setGuild(id, 'xp_cooldown', n);
        return reply(ok(`Délai entre deux gains d'XP : **${n}s**.`));
      }
      case 'channel': {
        const v = args[0]?.toLowerCase();
        if (v === 'here' || v === 'current') {
          db.setGuild(id, 'levelup_channel', null);
          return reply(ok("Les montées de niveau sont annoncées dans le salon du message."));
        }
        if (v === 'off') {
          db.setGuild(id, 'levelup_channel', 'off');
          return reply(ok('Annonces de montée de niveau désactivées.'));
        }
        const ch = resolveChannel(message, args[0]);
        if (!ch?.isTextBased()) return reply(err('Salon invalide (utilise #salon, `here` ou `off`).'));
        db.setGuild(id, 'levelup_channel', ch.id);
        return reply(ok(`Montées de niveau annoncées dans ${ch}.`));
      }
      case 'message': {
        const text = args.join(' ');
        if (!text) return reply(err('Écris le message. Variables : {user} {username} {server} {level}'));
        db.setGuild(id, 'levelup_message', text.slice(0, 500));
        return reply(ok('Message de montée de niveau mis à jour.'));
      }
      case 'stack': {
        const v = args[0]?.toLowerCase();
        if (!['on', 'off'].includes(v)) return reply(err('Utilise `stack on` ou `stack off`.'));
        db.setGuild(id, 'stack_rewards', v === 'on' ? 1 : 0);
        return reply(ok(v === 'on' ? 'Les rôles-récompenses se cumulent.' : 'Seul le rôle-récompense le plus haut est conservé.'));
      }
      default:
        return reply(embed(
          `**Niveaux :** ${s.xp_enabled ? 'activés' : 'désactivés'}\n**XP / message :** ${s.xp_min}–${s.xp_max}\n**Cooldown :** ${s.xp_cooldown}s\n**Message :** ${s.levelup_message}\n\nUsage : \`${s.prefix}${this.usage}\``,
        ));
    }
  },
};
