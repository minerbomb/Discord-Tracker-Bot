require('dotenv').config();
const { Client, GatewayIntentBits, Collection } = require('discord.js');
const { updateTracker } = require('./src/utils/tracker');
const { loadEvents, loadCommands } = require('./src/utils/loader');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildPresences
    ]
});

client.commands = new Collection();
client.configs = require('./configs.json');

(async () => {
    await loadCommands(client);
    await loadEvents(client);
    await client.login(process.env.TOKEN);

    const interval = (client.configs.updateIntervalMinutes || 30) * 60 * 1000;
    setInterval(() => updateTracker(client), interval);
})();