const { SlashCommandBuilder } = require('discord.js');
const db = require('../../database');
const configs = require('../../configs.json');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('freeze')
        .setDescription('Freeze a server')
        .addSubcommand(sub => sub.setName('add').setDescription('Freeze').addStringOption(opt => opt.setName('serverid').setDescription('Guild ID').setRequired(true)))
        .addSubcommand(sub => sub.setName('remove').setDescription('Unfreeze').addStringOption(opt => opt.setName('serverid').setDescription('Guild ID').setRequired(true))),
    async execute(interaction, client) {
        const dbInstance = await db.initDb();
        const isOwner = configs.ownerIds.includes(interaction.user.id);
        const [admins] = await dbInstance.execute('SELECT * FROM bot_admins WHERE userId = ?', [interaction.user.id]);
        if (!isOwner && admins.length === 0) return interaction.reply({ content: "Admin only.", ephemeral: true });

        const guildId = interaction.options.getString('serverid');
        const status = interaction.options.getSubcommand() === 'add' ? 'frozen' : 'active';

        if (status === 'frozen') {
            const [rows] = await dbInstance.execute('SELECT channelId FROM tracked_servers WHERE guildId = ?', [guildId]);
            if (rows.length > 0 && rows[0].channelId) {
                const mainGuild = client.guilds.cache.get(configs.mainGuildId);
                const channel = mainGuild.channels.cache.get(rows[0].channelId);
                if (channel) await channel.delete().catch(() => {});
            }
        }

        await dbInstance.execute('UPDATE tracked_servers SET status = ? WHERE guildId = ?', [status, guildId]);
        await interaction.reply(`Server ${guildId} is now ${status}.`);
    }
};