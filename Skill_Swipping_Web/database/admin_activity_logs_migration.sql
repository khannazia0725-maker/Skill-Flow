SET @db_name := DATABASE();

CREATE TABLE IF NOT EXISTS `admin_actions` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `admin_id` INT(11) DEFAULT NULL,
  `admin_name` VARCHAR(120) NOT NULL,
  `action_type` VARCHAR(80) NOT NULL,
  `action_label` VARCHAR(190) DEFAULT NULL,
  `target_type` VARCHAR(60) DEFAULT NULL,
  `target_id` INT(11) DEFAULT NULL,
  `target_label` VARCHAR(190) DEFAULT NULL,
  `user_id` INT(11) DEFAULT NULL,
  `username` VARCHAR(120) DEFAULT NULL,
  `account_status` VARCHAR(40) DEFAULT NULL,
  `details` TEXT DEFAULT NULL,
  `ip_address` VARCHAR(80) DEFAULT NULL,
  `user_agent` VARCHAR(255) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `idx_admin_actions_admin` (`admin_id`),
  KEY `idx_admin_actions_action_type` (`action_type`),
  KEY `idx_admin_actions_target` (`target_type`, `target_id`),
  KEY `idx_admin_actions_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

SET @sql := IF(
  EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = @db_name AND table_name = 'admin_actions' AND column_name = 'admin_id'),
  'SELECT 1',
  'ALTER TABLE `admin_actions` ADD COLUMN `admin_id` INT(11) DEFAULT NULL AFTER `id`'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql := IF(
  EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = @db_name AND table_name = 'admin_actions' AND column_name = 'action_label'),
  'SELECT 1',
  'ALTER TABLE `admin_actions` ADD COLUMN `action_label` VARCHAR(190) DEFAULT NULL AFTER `action_type`'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql := IF(
  EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = @db_name AND table_name = 'admin_actions' AND column_name = 'target_type'),
  'SELECT 1',
  'ALTER TABLE `admin_actions` ADD COLUMN `target_type` VARCHAR(60) DEFAULT NULL AFTER `action_label`'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql := IF(
  EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = @db_name AND table_name = 'admin_actions' AND column_name = 'target_id'),
  'SELECT 1',
  'ALTER TABLE `admin_actions` ADD COLUMN `target_id` INT(11) DEFAULT NULL AFTER `target_type`'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql := IF(
  EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = @db_name AND table_name = 'admin_actions' AND column_name = 'target_label'),
  'SELECT 1',
  'ALTER TABLE `admin_actions` ADD COLUMN `target_label` VARCHAR(190) DEFAULT NULL AFTER `target_id`'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql := IF(
  EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = @db_name AND table_name = 'admin_actions' AND column_name = 'details'),
  'SELECT 1',
  'ALTER TABLE `admin_actions` ADD COLUMN `details` TEXT DEFAULT NULL AFTER `account_status`'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql := IF(
  EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = @db_name AND table_name = 'admin_actions' AND column_name = 'ip_address'),
  'SELECT 1',
  'ALTER TABLE `admin_actions` ADD COLUMN `ip_address` VARCHAR(80) DEFAULT NULL AFTER `details`'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql := IF(
  EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = @db_name AND table_name = 'admin_actions' AND column_name = 'user_agent'),
  'SELECT 1',
  'ALTER TABLE `admin_actions` ADD COLUMN `user_agent` VARCHAR(255) DEFAULT NULL AFTER `ip_address`'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

ALTER TABLE `admin_actions` MODIFY COLUMN `action_type` VARCHAR(80) NOT NULL;

SET @sql := IF(
  EXISTS (SELECT 1 FROM information_schema.statistics WHERE table_schema = @db_name AND table_name = 'admin_actions' AND index_name = 'idx_admin_actions_admin'),
  'SELECT 1',
  'CREATE INDEX `idx_admin_actions_admin` ON `admin_actions` (`admin_id`)'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql := IF(
  EXISTS (SELECT 1 FROM information_schema.statistics WHERE table_schema = @db_name AND table_name = 'admin_actions' AND index_name = 'idx_admin_actions_action_type'),
  'SELECT 1',
  'CREATE INDEX `idx_admin_actions_action_type` ON `admin_actions` (`action_type`)'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql := IF(
  EXISTS (SELECT 1 FROM information_schema.statistics WHERE table_schema = @db_name AND table_name = 'admin_actions' AND index_name = 'idx_admin_actions_target'),
  'SELECT 1',
  'CREATE INDEX `idx_admin_actions_target` ON `admin_actions` (`target_type`, `target_id`)'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql := IF(
  EXISTS (SELECT 1 FROM information_schema.statistics WHERE table_schema = @db_name AND table_name = 'admin_actions' AND index_name = 'idx_admin_actions_created_at'),
  'SELECT 1',
  'CREATE INDEX `idx_admin_actions_created_at` ON `admin_actions` (`created_at`)'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
