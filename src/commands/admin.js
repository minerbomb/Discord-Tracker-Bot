const { SlashCommandBuilder } = require('discord.js');
const db = require('../../database');
const configs = require('../../configs.json');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('admin')
        .setDescription('Manage bot admins')
        .addSubcommand(sub => sub.setName('add').setDescription('Add admin').addUserOption(opt => opt.setName('user').setDescription('User').setRequired(true)))
        .addSubcommand(sub => sub.setName('remove').setDescription('Remove admin').addUserOption(opt => opt.setName('user').setDescription('User').setRequired(true))),
    async execute(interaction) {
        const dbInstance = await db.initDb();
        const isOwner = configs.ownerIds.includes(interaction.user.id);
        if (!isOwner) return interaction.reply({ content: "Access Denied: Owner only.", ephemeral: true });

        const user = interaction.options.getUser('user');
        if (interaction.options.getSubcommand() === 'add') {
            const [check] = await dbInstance.execute('SELECT * FROM bot_admins WHERE userId = ?', [user.id]);
            if (check.length === 0) {
                await dbInstance.execute('INSERT INTO bot_admins (userId) VALUES (?)', [user.id]);
            }
            await interaction.reply(`${user.tag} is now a bot admin.`);
        } else {
            await dbInstance.execute('DELETE FROM bot_admins WHERE userId = ?', [user.id]);
            await interaction.reply(`${user.tag} removed from admins.`);
        }
    }
};