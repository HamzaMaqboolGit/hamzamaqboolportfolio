ALTER TABLE `Session`
  ADD COLUMN `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  ADD COLUMN `lastSeenAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  ADD COLUMN `userAgent` VARCHAR(500) NULL,
  ADD COLUMN `ip` VARCHAR(64) NULL;

ALTER TABLE `AdminPreference`
  ADD COLUMN `sessionDurationDays` INT NOT NULL DEFAULT 365;

CREATE TABLE IF NOT EXISTS `ContactReply` (
  `id` VARCHAR(64) NOT NULL,
  `inquiryId` VARCHAR(64) NOT NULL,
  `adminId` VARCHAR(64) NULL,
  `toEmail` VARCHAR(320) NOT NULL,
  `cc` VARCHAR(1000) NULL,
  `bcc` VARCHAR(1000) NULL,
  `subject` VARCHAR(500) NOT NULL,
  `htmlBody` LONGTEXT NOT NULL,
  `textBody` LONGTEXT NOT NULL,
  `status` VARCHAR(30) NOT NULL DEFAULT 'draft',
  `error` TEXT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `sentAt` DATETIME(3) NULL,
  PRIMARY KEY (`id`),
  KEY `ContactReply_inquiry_created_idx` (`inquiryId`,`createdAt`),
  KEY `ContactReply_status_created_idx` (`status`,`createdAt`),
  CONSTRAINT `ContactReply_inquiry_fk` FOREIGN KEY (`inquiryId`) REFERENCES `Inquiry`(`id`) ON DELETE CASCADE,
  CONSTRAINT `ContactReply_admin_fk` FOREIGN KEY (`adminId`) REFERENCES `Admin`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `EmailDeliveryLog` (
  `id` VARCHAR(64) NOT NULL,
  `replyId` VARCHAR(64) NULL,
  `recipient` VARCHAR(320) NOT NULL,
  `status` VARCHAR(30) NOT NULL,
  `providerMessageId` VARCHAR(500) NULL,
  `error` TEXT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `EmailDelivery_status_created_idx` (`status`,`createdAt`),
  CONSTRAINT `EmailDelivery_reply_fk` FOREIGN KEY (`replyId`) REFERENCES `ContactReply`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `EmailTemplate` (
  `id` VARCHAR(64) NOT NULL,
  `key` VARCHAR(100) NOT NULL,
  `name` VARCHAR(180) NOT NULL,
  `subject` VARCHAR(500) NOT NULL,
  `htmlBody` LONGTEXT NOT NULL,
  `textBody` LONGTEXT NOT NULL,
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `EmailTemplate_key_key` (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
