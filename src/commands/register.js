const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../../database');
const { updateTracker } = require('../utils/tracker');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('register')
        .setDescription('Complete server registration')
        .addStringOption(opt => opt.setName('code').setDescription('One-time code').setRequired(true)),
    async execute(interaction, client) {
        const dbInstance = await db.initDb();
        const code = interaction.options.getString('code');
        const guild = interaction.guild;

        if (!interaction.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
            return interaction.reply({ content: "You need 'Manage Server' permission to register this server.", ephemeral: true });
        }

        try {
            const [existingServer] = await dbInstance.execute('SELECT * FROM tracked_servers WHERE guildId = ?', [guild.id]);
            if (existingServer.length > 0) {
                return interaction.reply({ content: "❌ This server is already registered in the tracker.", ephemeral: true });
            }

            const [codeRows] = await dbInstance.execute('SELECT * FROM registration_codes WHERE code = ?', [code]);
            if (codeRows.length === 0) {
                return interaction.reply({ content: "❌ Invalid or expired code. Please get a new code from the panel.", ephemeral: true });
            }

            const registrationData = codeRows[0];
            const defaultChannel = guild.channels.cache.find(c => 
                c.type === 0 && 
                c.permissionsFor(client.user).has(PermissionFlagsBits.CreateInstantInvite)
            );

            if (!defaultChannel) {
                return interaction.reply({ content: "❌ I don't have permission to create an invite link in this server.", ephemeral: true });
            }

            const invite = await defaultChannel.createInvite({ maxAge: 0, maxUses: 0 });

            await dbInstance.execute(
                'INSERT INTO tracked_servers (guildId, serverName, memberCount, ownerId, adderId, inviteLink, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
                [guild.id, guild.name, guild.memberCount, guild.ownerId, registrationData.adderId, invite.url, 'active']
            );

            await dbInstance.execute('DELETE FROM registration_codes WHERE code = ?', [code]);
            await interaction.reply({ content: "✅ Server registered successfully!", ephemeral: true });
            await updateTracker(client);

        } catch (error) {
            console.error("Registration Error:", error);
            if (!interaction.replied) await interaction.reply({ content: "An error occurred.", ephemeral: true });
        }
    }
};