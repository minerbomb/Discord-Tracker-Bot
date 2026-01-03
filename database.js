require('dotenv').config();
let db;

async function initDb() {
    if (db) return db;
    if (process.env.DB_TYPE === 'mysql') {
        const mysql = require('mysql2/promise');
        db = mysql.createPool({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASS,
            database: process.env.DB_NAME
        });
    } else {
        const sqlite3 = require('sqlite3');
        const { open } = require('sqlite');
        db = await open({
            filename: process.env.DB_FILE || './database.sqlite',
            driver: sqlite3.Database
        });

        await db.exec(`
            CREATE TABLE IF NOT EXISTS tracked_servers (
                guildId TEXT PRIMARY KEY,
                serverName TEXT,
                memberCount INTEGER,
                ownerId TEXT,
                adderId TEXT,
                inviteLink TEXT,
                status TEXT,
                channelId TEXT,
                isPartner INTEGER DEFAULT 0
            );
            CREATE TABLE IF NOT EXISTS bot_admins (userId TEXT PRIMARY KEY);
            CREATE TABLE IF NOT EXISTS bot_settings (setting_key TEXT PRIMARY KEY, setting_value TEXT);
            CREATE TABLE IF NOT EXISTS banned_users (userId TEXT PRIMARY KEY);
            CREATE TABLE IF NOT EXISTS banned_servers (guildId TEXT PRIMARY KEY);
            CREATE TABLE IF NOT EXISTS registration_codes (code TEXT PRIMARY KEY, adderId TEXT);
        `);

        const originalExecute = db.all.bind(db);
        db.execute = async (sql, params) => {
            const rows = await originalExecute(sql.replace(/\?/g, '?'), params);
            return [rows];
        };
    }
    return db;
}

module.exports = { initDb };