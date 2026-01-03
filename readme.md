

# 🚀 Discord Server Tracker

A high-performance, modular Discord bot built with **Discord.js v14** to track, rank, and categorize servers automatically based on their member count. This bot supports both **SQLite** and **MySQL** and features an automated distribution system for server channels.

---

## ✨ Features

* **Smart Sorting**: Automatically ranks servers based on real-time member counts.
* **Auto-Categorization**: Spreads server channels across multiple categories (up to 50 channels per category).
* **Hybrid Database**: Support for both MySQL and SQLite with automatic table creation for SQLite.
* **Custom Templates**: Use placeholders like `{name}` and `{members}` to customize channel names.
* **Security Features**: Includes a minimum member count check; the bot automatically leaves servers that don't meet the requirement.
* **Multi-Owner Support**: Manage the bot using multiple administrator IDs.
* **Registration System**: A secure, code-based system for users to add their servers via an interactive panel.

---

## 🛠️ Installation & Setup (Step-by-Step)

### 1. Requirements

* **Node.js**: Version 16.11.0 or higher.
* **Git**: To clone the repository.

### 2. Clone and Install

Open your terminal/CMD and run:

```bash
git clone [https://github.com/your-username/your-repo-name.git](https://github.com/minerbomb/Discord-Tracker-Bot.git)
cd Discord-Tracker-Bot
npm install

```

### 3. Configure Environment Variables (`.env`)

Create a file named `.env` in the root folder (or rename `.env.example`) and fill it:

* `TOKEN`: Your Discord Bot Token from the [Developer Portal](https://www.google.com/search?q=https://discord.com/developers/applications).
* `CLIENT_ID`: Your Bot's Application ID.
* `DB_TYPE`: Set to `sqlite` or `mysql`.
* `DB_FILE`: (For SQLite) Path to your database file (e.g., `./database.sqlite`).
* *For MySQL*: Fill in `DB_HOST`, `DB_USER`, `DB_PASS`, and `DB_NAME`.

### 4. Edit Settings (`configs.json`)

Open `configs.json` and adjust the following:

* `ownerIds`: Array of User IDs who can use admin commands.
* `mainGuildId`: The ID of your main server where the tracker resides.
* `panelChannelId`: The ID of the channel where the "Add Server" button will appear.
* `minMemberCount`: Minimum members required for a server to be tracked.
* `partnerCategoryIds` & `regularCategoryIds`: IDs of the categories where channels will be created.

---

## 🚀 Running the Bot

### 1. Register Slash Commands

You **must** run this once (and whenever you add new commands) to tell Discord about your bot's commands:

```bash
node deploy-commands.js

```

### 2. Start the Bot

```bash
node index.js

```

---

## 🎮 Command Usage Guide

### Admin Commands (Guild-Only)

These commands are only available to owners in the `mainGuildId`:

* `/admin add/remove @user`: Add or remove someone from the bot's admin list.
* `/server add <GuildID>`: Manually add a server to the tracker.
* `/server remove <GuildID>`: Remove a server and make the bot leave it.
* `/ban add/remove <user/server> <ID>`: Ban a specific user or server from using the tracker.
* `/partner add/remove <user/server> <ID>`: Mark a server or user as a partner.
* `/freeze add/remove <GuildID>`: Temporarily stop a server from being updated.

### User Commands (Global)

* `/register <code>`: Used by server owners to register their server using the code obtained from the interaction panel.

---

## 📁 Database Schema

* **SQLite**: Tables are created automatically on the first run.
* **MySQL**: Please import the provided `schema.sql` file into your database before running the bot.

---

## ⚠️ Security Notes

* **Never** share your `.env` file or upload it to GitHub.
* The `.gitignore` file is pre-configured to exclude sensitive files.

