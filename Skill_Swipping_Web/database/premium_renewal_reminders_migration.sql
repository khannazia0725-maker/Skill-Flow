CREATE TABLE IF NOT EXISTS `premium_renewal_reminders` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `user_id` INT(11) NOT NULL,
  `reminder_type` VARCHAR(20) NOT NULL,
  `premium_expiry_date` DATE NOT NULL,
  `delivery_status` VARCHAR(30) NOT NULL DEFAULT 'pending',
  `renewal_status` VARCHAR(30) NOT NULL DEFAULT 'pending',
  `notification_id` INT(11) DEFAULT NULL,
  `admin_notification_id` INT(11) DEFAULT NULL,
  `sent_at` TIMESTAMP NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_reminder_expiry` (`user_id`, `reminder_type`, `premium_expiry_date`),
  KEY `reminder_type` (`reminder_type`),
  KEY `delivery_status` (`delivery_status`),
  KEY `sent_at` (`sent_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
