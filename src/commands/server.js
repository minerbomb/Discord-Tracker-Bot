const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../../database');
const configs = require('../../configs.json');
const { updateTracker } = require('../utils/tracker');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('server')
        .setDescription('Manage tracked servers')
        .addSubcommand(sub => sub.setName('add').setDescription('Add a server').addStringOption(opt => opt.setName('serverid').setDescription('Guild ID').setRequired(true)))
        .addSubcommand(sub => sub.setName('remove').setDescription('Remove a server').addStringOption(opt => opt.setName('serverid').setDescription('Guild ID').setRequired(true))),
    async execute(interaction, client) {
        const dbInstance = await db.initDb();
        const isOwner = configs.ownerIds.includes(interaction.user.id);
        const [admins] = await dbInstance.execute('SELECT * FROM bot_admins WHERE userId = ?', [interaction.user.id]);
        if (!isOwner && admins.length === 0) return interaction.reply({ content: "Access denied: Admin only.", ephemeral: true });

        const subcommand = interaction.options.getSubcommand();
        const guildId = interaction.options.getString('serverid');

        if (subcommand === 'add') {
            const guild = client.guilds.cache.get(guildId);
            if (!guild) return interaction.reply({ content: "Bot is not in this server.", ephemeral: true });

            const defaultChannel = guild.channels.cache.find(c => c.type === 0 && c.permissionsFor(client.user).has(PermissionFlagsBits.CreateInstantInvite));
            const invite = await defaultChannel.createInvite({ maxAge: 0, maxUses: 0 });

            // Universal logic for MySQL and SQLite
            const [exists] = await dbInstance.execute('SELECT * FROM tracked_servers WHERE guildId = ?', [guild.id]);
            if (exists.length > 0) {
                await dbInstance.execute('UPDATE tracked_servers SET status="active", serverName=?, memberCount=?, inviteLink=? WHERE guildId=?', [guild.name, guild.memberCount, invite.url, guild.id]);
            } else {
                await dbInstance.execute(
                    'INSERT INTO tracked_servers (guildId, serverName, memberCount, ownerId, adderId, inviteLink, status) VALUES (?, ?, ?, ?, ?, ?, "active")',
                    [guild.id, guild.name, guild.memberCount, guild.ownerId, 'admin', invite.url]
                );
            }
            
            await interaction.reply(`Server **${guild.name}** added/updated. Updating tracker...`);
            await updateTracker(client);

        } else if (subcommand === 'remove') {
            const [rows] = await dbInstance.execute('SELECT channelId FROM tracked_servers WHERE guildId = ?', [guildId]);
            if (rows.length > 0 && rows[0].channelId) {
                const mainGuild = client.guilds.cache.get(configs.mainGuildId);
                const channel = mainGuild.channels.cache.get(rows[0].channelId);
                if (channel) await channel.delete().catch(() => {});
            }
            await dbInstance.execute('DELETE FROM tracked_servers WHERE guildId = ?', [guildId]);
            const guild = client.guilds.cache.get(guildId);
            if (guild) await guild.leave().catch(() => {});
            await interaction.reply("Server removed. Updating tracker...");
            await updateTracker(client);
        }
    }
};