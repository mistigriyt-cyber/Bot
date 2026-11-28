const db = require('../database');
const { embed, format, sendLog } = require('../utils/helpers');

module.exports = {
  name: 'guildMemberRemove',
  async execute(client, member) {
    const s = db.getGuild(member.guild.id);

    if (s.leave_channel) {
      const ch = member.guild.channels.cache.get(s.leave_channel);
      if (ch?.isTextBased()) {
        await ch.send({ embeds: [embed(format(s.leave_message, { user: member.user, guild: member.guild }))] }).catch(() => {});
      }
    }

    await sendLog(member.guild, s, embed(`📤 **${member.user.tag}** a quitté le serveur.`, 'warn'));
  },
};
