const db = require('../../database');

module.exports = {
    name: 'interactionCreate',
    async execute(interaction, client) {
        const dbInstance = await db.initDb();

        if (interaction.isButton()) {
            if (interaction.customId === 'add_server') {
                try {
                    const [banned] = await dbInstance.execute('SELECT * FROM banned_users WHERE userId = ?', [interaction.user.id]);
                    if (banned.length > 0) {
                        return interaction.reply({ content: "You are banned from using this tracker.", ephemeral: true });
                    }

                    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
                    await dbInstance.execute('INSERT INTO registration_codes (code, adderId) VALUES (?, ?)', [code, interaction.user.id]);

                    await interaction.reply({
                        content: `### 🚀 Tracker Add Request\n1. Invite the bot: [Click Here](https://discord.com/oauth2/authorize?client_id=${client.user.id}&permissions=3073&integration_type=0&scope=bot+applications.commands)\n2. Use code: \`\`\`${code}\`\`\` with \`/register\` command.`,
                        ephemeral: true
                    });
                } catch (error) {
                    console.error("Button error:", error);
                    await interaction.reply({ content: "An error occurred.", ephemeral: true });
                }
            }
        }

        if (interaction.isChatInputCommand()) {
            const command = client.commands.get(interaction.commandName);
            if (!command) return;
            try {
                await command.execute(interaction, client);
            } catch (error) {
                console.error("Command error:", error);
                const msg = { content: 'There was an error while executing this command!', ephemeral: true };
                if (interaction.replied || interaction.deferred) await interaction.followUp(msg);
                else await interaction.reply(msg);
            }
        }
    },
};