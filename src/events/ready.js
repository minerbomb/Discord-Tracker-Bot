const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const db = require('../../database');

module.exports = {
    name: 'ready',
    once: true,
    async execute(client) {
        console.log(`Logged in as ${client.user.tag}!`);
        const dbInstance = await db.initDb();
        const channel = client.channels.cache.get(client.configs.panelChannelId);
        if (!channel) return console.error("Panel channel not found!");

        try {
            const [rows] = await dbInstance.execute('SELECT setting_value FROM bot_settings WHERE setting_key = "panel_message_id"');
            let panelMessageId = rows.length > 0 ? rows[0].setting_value : null;
            let needsNewPanel = false;

            if (panelMessageId) {
                try { await channel.messages.fetch(panelMessageId); } 
                catch { needsNewPanel = true; }
            } else { needsNewPanel = true; }

            if (needsNewPanel) {
                const embed = new EmbedBuilder()
                    .setTitle("Discord Server Tracker")
                    .setDescription("Click the button below to add your server to our public tracker list!")
                    .setColor(client.configs.embedColor);

                const row = new ActionRowBuilder().addComponents(
                    new ButtonBuilder().setCustomId('add_server').setLabel('Add Your Server').setStyle(ButtonStyle.Primary)
                );

                const newMessage = await channel.send({ embeds: [embed], components: [row] });
                
                if (panelMessageId) {
                    await dbInstance.execute('UPDATE bot_settings SET setting_value = ? WHERE setting_key = "panel_message_id"', [newMessage.id]);
                } else {
                    await dbInstance.execute('INSERT INTO bot_settings (setting_key, setting_value) VALUES ("panel_message_id", ?)', [newMessage.id]);
                }
                console.log("New panel sent and saved.");
            }
        } catch (err) { console.error("Error during panel setup:", err); }
    },
};