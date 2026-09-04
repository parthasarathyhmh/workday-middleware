-- Select the target database first, then import this file.
-- Creates: job_posts, workday_employee_master

CREATE TABLE IF NOT EXISTS `job_posts` (
  `id` varchar(36) NOT NULL,
  `jobpostingID` varchar(255) NOT NULL,
  `jobcode` varchar(255) NOT NULL,
  `designation` varchar(255) NOT NULL,
  `jobdescription` text NOT NULL,
  `experience` varchar(255) NOT NULL,
  `job_url` varchar(255) NOT NULL,
  `bu` varchar(255) NOT NULL,
  `posted` varchar(255) NOT NULL,
  `timestamp` varchar(255) NOT NULL,
  `competency hub` varchar(255) NOT NULL,
  `delivery_hub` varchar(255) NOT NULL,
  `location` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `IDX_job_posts_jobpostingID` (`jobpostingID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `workday_employee_master` (
  `id` varchar(36) NOT NULL,
  `employee_name` varchar(255) NOT NULL,
  `employee_email` varchar(255) NOT NULL,
  `employee_email_iv` varchar(255) NOT NULL,
  `employee_email_tag` varchar(255) NOT NULL,
  `employee_email_hash` varchar(255) NOT NULL,
  `username` varchar(255) NOT NULL,
  `username_iv` varchar(255) NOT NULL,
  `username_tag` varchar(255) NOT NULL,
  `username_hash` varchar(255) NOT NULL,
  `legacy_employee_id` varchar(255) NULL,
  `worker_id` varchar(255) NOT NULL,
  `created_at` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updated_at` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_employees_employee_email_hash` (`employee_email_hash`),
  UNIQUE KEY `uq_employees_username_hash` (`username_hash`),
  UNIQUE KEY `uq_employees_worker_id` (`worker_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
