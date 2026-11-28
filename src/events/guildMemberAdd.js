const db = require('../database');
const { embed, format, sendLog } = require('../utils/helpers');

module.exports = {
  name: 'guildMemberAdd',
  async execute(client, member) {
    const s = db.getGuild(member.guild.id);

    if (s.autorole) {
      const role = member.guild.roles.cache.get(s.autorole);
      if (role) await member.roles.add(role).catch(() => {});
    }

    if (s.welcome_channel) {
      const ch = member.guild.channels.cache.get(s.welcome_channel);
      if (ch?.isTextBased()) {
        await ch
          .send({
            content: `<@${member.id}>`,
            embeds: [embed(format(s.welcome_message, { user: member.user, guild: member.guild })).setThumbnail(member.user.displayAvatarURL())],
          })
          .catch(() => {});
      }
    }

    await sendLog(member.guild, s, embed(`📥 **${member.user.tag}** (<@${member.id}>) a rejoint le serveur.`, 'success'));
  },
};
