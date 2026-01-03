const { SlashCommandBuilder } = require('discord.js');
const db = require('../../database');
const configs = require('../../configs.json');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ban')
        .setDescription('Ban user or server')
        .addSubcommand(sub => sub.setName('add').setDescription('Add ban').addStringOption(opt => opt.setName('type').setDescription('user/server').setRequired(true)).addStringOption(opt => opt.setName('target').setDescription('ID').setRequired(true)))
        .addSubcommand(sub => sub.setName('remove').setDescription('Remove ban').addStringOption(opt => opt.setName('type').setDescription('user/server').setRequired(true)).addStringOption(opt => opt.setName('target').setDescription('ID').setRequired(true))),
    async execute(interaction) {
        const dbInstance = await db.initDb();
        if (!configs.ownerIds.includes(interaction.user.id)) return interaction.reply({ content: "Owner only command.", ephemeral: true });

        const type = interaction.options.getString('type');
        const target = interaction.options.getString('target');
        const table = type === 'user' ? 'banned_users' : 'banned_servers';
        const column = type === 'user' ? 'userId' : 'guildId';

        if (interaction.options.getSubcommand() === 'add') {
            const [check] = await dbInstance.execute(`SELECT * FROM ${table} WHERE ${column} = ?`, [target]);
            if (check.length === 0) {
                await dbInstance.execute(`INSERT INTO ${table} (${column}) VALUES (?)`, [target]);
            }
            await interaction.reply(`${type} ${target} banned.`);
        } else {
            await dbInstance.execute(`DELETE FROM ${table} WHERE ${column} = ?`, [target]);
            await interaction.reply(`${type} ${target} unbanned.`);
        }
    }
};