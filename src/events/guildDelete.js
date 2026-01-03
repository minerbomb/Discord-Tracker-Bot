const db = require('../../database');

module.exports = {
    name: 'guildDelete',
    async execute(guild, client) {
        const dbInstance = await db.initDb();
        const [rows] = await dbInstance.execute('SELECT * FROM tracked_servers WHERE guildId = ?', [guild.id]);
        if (rows.length > 0) {
            const data = rows[0];
            await dbInstance.execute('UPDATE tracked_servers SET status = "frozen" WHERE guildId = ?', [guild.id]);
            
            const message = `Your server **${guild.name}** was removed from the tracker because the bot left.`;
            try {
                const owner = await client.users.fetch(guild.ownerId);
                await owner.send(message);
                if (data.adderId !== guild.ownerId && data.adderId !== 'admin') {
                    const adder = await client.users.fetch(data.adderId);
                    await adder.send(message);
                }
            } catch (e) { console.log("Could not DM owner."); }
        }
    },
};