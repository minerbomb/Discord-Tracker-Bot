CREATE TABLE IF NOT EXISTS `tracked_servers` (
  `guildId` varchar(100) NOT NULL,
  `serverName` varchar(255) DEFAULT NULL,
  `memberCount` int(11) DEFAULT 0,
  `ownerId` varchar(100) DEFAULT NULL,
  `adderId` varchar(100) DEFAULT NULL,
  `inviteLink` varchar(255) DEFAULT NULL,
  `status` varchar(50) DEFAULT 'active',
  `channelId` varchar(100) DEFAULT NULL,
  `isPartner` int(1) DEFAULT 0,
  PRIMARY KEY (`guildId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `bot_admins` (
  `userId` varchar(100) NOT NULL,
  PRIMARY KEY (`userId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `bot_settings` (
  `setting_key` varchar(100) NOT NULL,
  `setting_value` text DEFAULT NULL,
  PRIMARY KEY (`setting_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `banned_users` (
  `userId` varchar(100) NOT NULL,
  PRIMARY KEY (`userId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `banned_servers` (
  `guildId` varchar(100) NOT NULL,
  PRIMARY KEY (`guildId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `registration_codes` (
  `code` varchar(50) NOT NULL,
  `adderId` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;