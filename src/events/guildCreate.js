const db = require('../../database');

module.exports = {
    name: 'guildCreate',
    async execute(guild, client) {
        const dbInstance = await db.initDb();
        const [banned] = await dbInstance.execute('SELECT * FROM banned_servers WHERE guildId = ?', [guild.id]);
        if (banned.length > 0) return guild.leave();

        const memberCount = guild.memberCount;
        const minRequired = client.configs.minMemberCount || 100;
        
        if (memberCount < minRequired) {
            const [adminCheck] = await dbInstance.execute('SELECT * FROM tracked_servers WHERE guildId = ? AND adderId = "admin"', [guild.id]);
            if (adminCheck.length === 0) {
                console.log(`Left guild ${guild.name} due to low member count (${memberCount})`);
                return guild.leave();
            }
        }
    },
};