const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { initDb } = require('../../database');
const configs = require('../../configs.json');

async function updateTracker(client) {
    const db = await initDb();
    const mainGuild = client.guilds.cache.get(configs.mainGuildId);
    if (!mainGuild) return;

    const [rows] = await db.execute('SELECT * FROM tracked_servers WHERE status = "active" ORDER BY memberCount DESC');
    
    const partners = rows.filter(r => r.isPartner === 1);
    const regulars = rows.filter(r => r.isPartner === 0);

    await processCategoryList(client, mainGuild, partners, configs.partnerCategoryIds);
    await processCategoryList(client, mainGuild, regulars, configs.regularCategoryIds);
}

async function processCategoryList(client, mainGuild, servers, catIds) {
    for (let i = 0; i < servers.length; i++) {
        const catId = catIds[Math.floor(i / 50)];
        if (catId) await syncServerChannel(client, mainGuild, servers[i], catId, i + 1);
    }
}

async function syncServerChannel(client, mainGuild, data, catId, rank) {
    const db = await initDb();
    const template = configs.channelNameTemplate || "{name}-{members}";
    const channelName = template
        .replace('{name}', data.serverName.substring(0, 15))
        .replace('{members}', data.memberCount);

    let channel = mainGuild.channels.cache.get(data.channelId);
    const perms = [{ id: mainGuild.id, deny: [PermissionFlagsBits.SendMessages], allow: [PermissionFlagsBits.ViewChannel] }];

    if (!channel) {
        channel = await mainGuild.channels.create({ name: channelName, parent: catId, permissionOverwrites: perms });
        await db.execute('UPDATE tracked_servers SET channelId = ? WHERE guildId = ?', [channel.id, data.guildId]);
    } else {
        await channel.edit({ name: channelName, parent: catId, permissionOverwrites: perms });
    }

    const embed = new EmbedBuilder()
    .setTitle(`📊 ${data.serverName}`)
    .setThumbnail(mainGuild.iconURL())
    .setColor(configs.embedColor)
    .setDescription(`This server is registered in our community tracker.`)
    .addFields(
        { name: '👥 Members', value: `\`${data.memberCount}\``, inline: true },
        { name: '⭐ Rank', value: `#${rank}`, inline: true },
        { name: '👑 Owner', value: `<@${data.ownerId}>`, inline: true },
        { name: '🔗 Join Link', value: `[Click here to join](${data.inviteLink})`, inline: false }
    )
    .setFooter({ text: `Guild ID: ${data.guildId}` })
    .setTimestamp();

    const msgs = await channel.messages.fetch({ limit: 1 });
    if (msgs.size > 0) await msgs.first().edit({ embeds: [embed] });
    else await channel.send({ embeds: [embed] });
}

module.exports = { updateTracker };