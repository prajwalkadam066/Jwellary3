-- MySQL Database Setup for Mrugaya Jewelry E-commerce Platform
-- This file contains all table creation queries for MySQL database

-- Drop existing tables if they exist (in correct order to handle foreign keys)
DROP TABLE IF EXISTS `cart_items`;
DROP TABLE IF EXISTS `user_favorites`;
DROP TABLE IF EXISTS `order_items`;
DROP TABLE IF EXISTS `orders`;
DROP TABLE IF EXISTS `product_images`;
DROP TABLE IF EXISTS `products`;
DROP TABLE IF EXISTS `categories`;
DROP TABLE IF EXISTS `order_details`;
DROP TABLE IF EXISTS `customer_details`;
DROP TABLE IF EXISTS `user_details`;
DROP TABLE IF EXISTS `login`;
DROP TABLE IF EXISTS `users`;
DROP TABLE IF EXISTS `sessions`;

-- Login Table - For authentication and registration
CREATE TABLE `login` (
  `user_id` INT AUTO_INCREMENT PRIMARY KEY,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `password` VARCHAR(255) NULL COMMENT 'Can be null for OAuth users',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_login_email (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- User Details Table - Detailed user information (linked to Login)
CREATE TABLE `user_details` (
  `user_id` INT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `phone` VARCHAR(20) NULL,
  `address` TEXT NULL,
  `profile_image_link` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `login`(`user_id`) ON DELETE CASCADE,
  INDEX idx_user_details_email (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Customer Details Table - Fetches data from User Details (FK to User Details)
CREATE TABLE `customer_details` (
  `customer_id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(20) NULL,
  `address` TEXT NULL,
  `profile_image_link` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `login`(`user_id`) ON DELETE CASCADE,
  INDEX idx_customer_user_id (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Order Details Table - Enhanced with all required fields (FK to User Details)
CREATE TABLE `order_details` (
  `order_id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `product_name` VARCHAR(255) NOT NULL,
  `product_image_link` TEXT NULL,
  `quantity` INT NOT NULL,
  `price` DECIMAL(10, 2) NOT NULL,
  `payment_method` VARCHAR(50) NOT NULL COMMENT 'COD, UPI, QR, Razorpay, etc.',
  `order_status` VARCHAR(50) NOT NULL DEFAULT 'confirmed',
  `order_date` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `delivery_date` TIMESTAMP NULL,
  `shipping_address` TEXT NOT NULL,
  FOREIGN KEY (`user_id`) REFERENCES `login`(`user_id`) ON DELETE CASCADE,
  INDEX idx_order_details_user_id (`user_id`),
  INDEX idx_order_details_status (`order_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Session storage table for passport sessions
CREATE TABLE `sessions` (
  `sid` VARCHAR(255) PRIMARY KEY,
  `sess` JSON NOT NULL,
  `expire` TIMESTAMP NOT NULL,
  INDEX idx_sessions_expire (`expire`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Users Table - Enhanced with OAuth support and registration
CREATE TABLE `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `password` VARCHAR(255) NULL COMMENT 'Hashed password for local auth (null for OAuth users)',
  `phone` VARCHAR(20) NULL,
  `address` TEXT NULL,
  `city` VARCHAR(100) NULL,
  `state` VARCHAR(100) NULL,
  `pincode` VARCHAR(10) NULL,
  `country` VARCHAR(100) DEFAULT 'India',
  `date_of_birth` TIMESTAMP NULL,
  `profile_image` TEXT NULL,
  `google_id` VARCHAR(255) NULL,
  `facebook_id` VARCHAR(255) NULL,
  `provider` VARCHAR(50) NOT NULL DEFAULT 'local' COMMENT 'google, facebook, local',
  `provider_id` VARCHAR(255) NULL COMMENT 'ID from OAuth provider',
  `email_verified` BOOLEAN NOT NULL DEFAULT TRUE COMMENT 'OAuth providers are pre-verified',
  `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
  `last_login` TIMESTAMP NULL,
  `total_orders` INT NOT NULL DEFAULT 0,
  `total_spent` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `preferences` JSON NULL COMMENT 'User preferences like newsletter, notifications, etc.',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_email (`email`),
  INDEX idx_users_google_id (`google_id`),
  INDEX idx_users_facebook_id (`facebook_id`),
  INDEX idx_users_provider (`provider`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Categories Table
CREATE TABLE `categories` (
  `id` VARCHAR(100) PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `description` TEXT NULL,
  `image` TEXT NULL,
  `parent_category_id` VARCHAR(100) NULL,
  `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`parent_category_id`) REFERENCES `categories`(`id`) ON DELETE SET NULL,
  INDEX idx_categories_parent (`parent_category_id`),
  INDEX idx_categories_active (`is_active`),
  INDEX idx_categories_sort (`sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Products Table
CREATE TABLE `products` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `description` TEXT NULL,
  `price` DECIMAL(10, 2) NOT NULL,
  `original_price` DECIMAL(10, 2) NULL,
  `category_id` VARCHAR(100) NULL,
  `subcategory_id` VARCHAR(100) NULL,
  `material` VARCHAR(100) NULL,
  `weight` VARCHAR(50) NULL,
  `dimensions` VARCHAR(100) NULL,
  `purity` VARCHAR(50) NULL,
  `in_stock` BOOLEAN NOT NULL DEFAULT TRUE,
  `featured` BOOLEAN NOT NULL DEFAULT FALSE,
  `rating` DECIMAL(2, 1) NOT NULL DEFAULT 0.0,
  `reviews_count` INT NOT NULL DEFAULT 0,
  `tags` JSON NULL,
  `images` JSON NULL,
  `specifications` JSON NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE SET NULL,
  INDEX idx_products_category (`category_id`),
  INDEX idx_products_subcategory (`subcategory_id`),
  INDEX idx_products_featured (`featured`),
  INDEX idx_products_in_stock (`in_stock`),
  INDEX idx_products_price (`price`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Product Images Table
CREATE TABLE `product_images` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `product_id` INT NOT NULL,
  `image_url` TEXT NOT NULL,
  `is_model_image` BOOLEAN NOT NULL DEFAULT FALSE,
  `is_primary` BOOLEAN NOT NULL DEFAULT FALSE,
  `sort_order` INT NOT NULL DEFAULT 0,
  `alt_text` VARCHAR(255) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE,
  INDEX idx_product_images_product (`product_id`),
  INDEX idx_product_images_primary (`is_primary`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Orders Table
CREATE TABLE `orders` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_id` VARCHAR(100) NOT NULL UNIQUE,
  `user_id` INT NULL,
  `customer_name` VARCHAR(255) NOT NULL,
  `customer_email` VARCHAR(255) NOT NULL,
  `customer_phone` VARCHAR(20) NOT NULL,
  `customer_address` TEXT NOT NULL,
  `subtotal` DECIMAL(10, 2) NOT NULL,
  `handling_fee` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `total_amount` DECIMAL(10, 2) NOT NULL,
  `currency` VARCHAR(10) NOT NULL DEFAULT 'INR',
  `payment_method` VARCHAR(50) NOT NULL COMMENT 'razorpay or cod',
  `payment_status` VARCHAR(50) NOT NULL DEFAULT 'pending' COMMENT 'pending, processing, completed, failed, cancelled',
  `order_status` VARCHAR(50) NOT NULL DEFAULT 'confirmed' COMMENT 'confirmed, processing, shipped, delivered, cancelled',
  `notes` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL,
  INDEX idx_orders_order_id (`order_id`),
  INDEX idx_orders_user_id (`user_id`),
  INDEX idx_orders_payment_status (`payment_status`),
  INDEX idx_orders_order_status (`order_status`),
  INDEX idx_orders_created (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Order Items Table
CREATE TABLE `order_items` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT NOT NULL,
  `product_id` INT NOT NULL,
  `product_name` VARCHAR(255) NOT NULL,
  `product_image` TEXT NULL,
  `quantity` INT NOT NULL,
  `unit_price` DECIMAL(10, 2) NOT NULL,
  `total_price` DECIMAL(10, 2) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE,
  INDEX idx_order_items_order (`order_id`),
  INDEX idx_order_items_product (`product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- User Favorites Table
CREATE TABLE `user_favorites` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NULL,
  `product_id` INT NOT NULL,
  `session_id` VARCHAR(255) NULL COMMENT 'For guest users',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE,
  INDEX idx_favorites_user (`user_id`),
  INDEX idx_favorites_product (`product_id`),
  INDEX idx_favorites_session (`session_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Cart Items Table (for persistent cart)
CREATE TABLE `cart_items` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NULL,
  `session_id` VARCHAR(255) NULL COMMENT 'For guest users',
  `product_id` INT NOT NULL,
  `quantity` INT NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE,
  INDEX idx_cart_user (`user_id`),
  INDEX idx_cart_session (`session_id`),
  INDEX idx_cart_product (`product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sample Registration/User Insert Query Examples:

-- Register a new user (local authentication)
-- INSERT INTO `users` (`name`, `email`, `password`, `phone`, `provider`) 
-- VALUES ('John Doe', 'john@example.com', '$2b$10$hashedpasswordhere', '9876543210', 'local');

-- Register a new user in login table
-- INSERT INTO `login` (`email`, `password`) 
-- VALUES ('john@example.com', '$2b$10$hashedpasswordhere');

-- Register user with OAuth (Google)
-- INSERT INTO `users` (`name`, `email`, `google_id`, `provider`, `provider_id`, `email_verified`) 
-- VALUES ('Jane Smith', 'jane@gmail.com', 'google-id-12345', 'google', 'google-id-12345', TRUE);

-- Complete user registration with details
-- INSERT INTO `user_details` (`user_id`, `name`, `email`, `phone`, `address`) 
-- VALUES (1, 'John Doe', 'john@example.com', '9876543210', '123 Main Street, Mumbai');
