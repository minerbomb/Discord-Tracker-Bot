const { SlashCommandBuilder } = require('discord.js');
const db = require('../../database');
const configs = require('../../configs.json');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('partner')
        .setDescription('Manage partners')
        .addSubcommand(sub => sub.setName('add').setDescription('Add partner').addStringOption(opt => opt.setName('type').setDescription('user/server').setRequired(true)).addStringOption(opt => opt.setName('target').setDescription('ID').setRequired(true)))
        .addSubcommand(sub => sub.setName('remove').setDescription('Remove partner').addStringOption(opt => opt.setName('type').setDescription('user/server').setRequired(true)).addStringOption(opt => opt.setName('target').setDescription('ID').setRequired(true))),
    async execute(interaction) {
        const dbInstance = await db.initDb();
        if (!configs.ownerIds.includes(interaction.user.id)) return interaction.reply({ content: "Owner only command.", ephemeral: true });

        const type = interaction.options.getString('type');
        const target = interaction.options.getString('target');
        const isPartner = interaction.options.getSubcommand() === 'add' ? 1 : 0;

        if (type === 'server') {
            await dbInstance.execute('UPDATE tracked_servers SET isPartner = ? WHERE guildId = ?', [isPartner, target]);
        } else {
            await dbInstance.execute('UPDATE tracked_servers SET isPartner = ? WHERE ownerId = ? OR adderId = ?', [isPartner, target, target]);
        }
        await interaction.reply(`Partner status updated for ${type}.`);
    }
};