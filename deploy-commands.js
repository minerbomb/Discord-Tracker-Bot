const { REST, Routes, SlashCommandBuilder } = require('discord.js');
const { mainGuildId } = require('./configs.json');
require('dotenv').config();

const globalCommands = [
    new SlashCommandBuilder()
        .setName('register')
        .setDescription('Complete server registration')
        .addStringOption(opt => opt.setName('code').setDescription('One-time code').setRequired(true))
].map(command => command.toJSON());

const adminCommands = [
    new SlashCommandBuilder()
        .setName('server')
        .setDescription('Manage tracked servers')
        .addSubcommand(sub => sub.setName('add').setDescription('Add a server').addStringOption(opt => opt.setName('serverid').setDescription('Guild ID').setRequired(true)))
        .addSubcommand(sub => sub.setName('remove').setDescription('Remove a server').addStringOption(opt => opt.setName('serverid').setDescription('Guild ID').setRequired(true))),
    new SlashCommandBuilder()
        .setName('admin')
        .setDescription('Manage bot admins')
        .addSubcommand(sub => sub.setName('add').setDescription('Add admin').addUserOption(opt => opt.setName('user').setDescription('User').setRequired(true)))
        .addSubcommand(sub => sub.setName('remove').setDescription('Remove admin').addUserOption(opt => opt.setName('user').setDescription('User').setRequired(true))),
    new SlashCommandBuilder()
        .setName('ban')
        .setDescription('Ban user or server')
        .addSubcommand(sub => sub.setName('add').setDescription('Add ban').addStringOption(opt => opt.setName('type').setDescription('user/server').setRequired(true)).addStringOption(opt => opt.setName('target').setDescription('ID').setRequired(true)))
        .addSubcommand(sub => sub.setName('remove').setDescription('Remove ban').addStringOption(opt => opt.setName('type').setDescription('user/server').setRequired(true)).addStringOption(opt => opt.setName('target').setDescription('ID').setRequired(true))),
    new SlashCommandBuilder()
        .setName('partner')
        .setDescription('Manage partners')
        .addSubcommand(sub => sub.setName('add').setDescription('Add partner').addStringOption(opt => opt.setName('type').setDescription('user/server').setRequired(true)).addStringOption(opt => opt.setName('target').setDescription('ID').setRequired(true)))
        .addSubcommand(sub => sub.setName('remove').setDescription('Remove partner').addStringOption(opt => opt.setName('type').setDescription('user/server').setRequired(true)).addStringOption(opt => opt.setName('target').setDescription('ID').setRequired(true))),
    new SlashCommandBuilder()
        .setName('freeze')
        .setDescription('Freeze a server')
        .addSubcommand(sub => sub.setName('add').setDescription('Freeze').addStringOption(opt => opt.setName('serverid').setDescription('Guild ID').setRequired(true)))
        .addSubcommand(sub => sub.setName('remove').setDescription('Unfreeze').addStringOption(opt => opt.setName('serverid').setDescription('Guild ID').setRequired(true))),
].map(command => command.toJSON());

const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);

(async () => {
    try {
        console.log('Started refreshing application commands.');

        await rest.put(
            Routes.applicationCommands(process.env.CLIENT_ID),
            { body: globalCommands }
        );
        console.log('Successfully reloaded GLOBAL command (/register).');

        await rest.put(
            Routes.applicationGuildCommands(process.env.CLIENT_ID, mainGuildId),
            { body: adminCommands }
        );
        console.log('Successfully reloaded GUILD admin commands.');

    } catch (error) {
        console.error(error);
    }
})();
