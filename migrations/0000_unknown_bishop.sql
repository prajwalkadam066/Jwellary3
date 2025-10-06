CREATE TABLE `cart_items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int,
	`session_id` varchar(255),
	`product_id` int NOT NULL,
	`quantity` int NOT NULL DEFAULT 1,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `cart_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `categories` (
	`id` varchar(100) NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`image` text,
	`parent_category_id` varchar(100),
	`is_active` boolean NOT NULL DEFAULT true,
	`sort_order` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `categories_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `customer_details` (
	`customer_id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`email` varchar(255) NOT NULL,
	`phone` varchar(20),
	`address` text,
	`profile_image_link` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `customer_details_customer_id` PRIMARY KEY(`customer_id`)
);
--> statement-breakpoint
CREATE TABLE `login` (
	`user_id` int AUTO_INCREMENT NOT NULL,
	`email` varchar(255) NOT NULL,
	`password` varchar(255),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `login_user_id` PRIMARY KEY(`user_id`),
	CONSTRAINT `login_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `order_details` (
	`order_id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`product_name` varchar(255) NOT NULL,
	`product_image_link` text,
	`quantity` int NOT NULL,
	`price` decimal(10,2) NOT NULL,
	`payment_method` varchar(50) NOT NULL,
	`order_status` varchar(50) NOT NULL DEFAULT 'confirmed',
	`order_date` timestamp NOT NULL DEFAULT (now()),
	`delivery_date` timestamp,
	`shipping_address` text NOT NULL,
	CONSTRAINT `order_details_order_id` PRIMARY KEY(`order_id`)
);
--> statement-breakpoint
CREATE TABLE `order_items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`order_id` int NOT NULL,
	`product_id` int NOT NULL,
	`product_name` varchar(255) NOT NULL,
	`product_image` text,
	`quantity` int NOT NULL,
	`unit_price` decimal(10,2) NOT NULL,
	`total_price` decimal(10,2) NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `order_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `orders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`order_id` varchar(100) NOT NULL,
	`user_id` int,
	`customer_name` varchar(255) NOT NULL,
	`customer_email` varchar(255) NOT NULL,
	`customer_phone` varchar(20) NOT NULL,
	`customer_address` text NOT NULL,
	`subtotal` decimal(10,2) NOT NULL,
	`handling_fee` decimal(10,2) NOT NULL DEFAULT '0',
	`total_amount` decimal(10,2) NOT NULL,
	`currency` varchar(10) NOT NULL DEFAULT 'INR',
	`payment_method` varchar(50) NOT NULL,
	`payment_status` varchar(50) NOT NULL DEFAULT 'pending',
	`order_status` varchar(50) NOT NULL DEFAULT 'confirmed',
	`notes` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `orders_id` PRIMARY KEY(`id`),
	CONSTRAINT `orders_order_id_unique` UNIQUE(`order_id`)
);
--> statement-breakpoint
CREATE TABLE `product_images` (
	`id` int AUTO_INCREMENT NOT NULL,
	`product_id` int NOT NULL,
	`image_url` text NOT NULL,
	`is_model_image` boolean NOT NULL DEFAULT false,
	`is_primary` boolean NOT NULL DEFAULT false,
	`sort_order` int NOT NULL DEFAULT 0,
	`alt_text` varchar(255),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `product_images_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `products` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`price` decimal(10,2) NOT NULL,
	`original_price` decimal(10,2),
	`category_id` varchar(100),
	`subcategory_id` varchar(100),
	`material` varchar(100),
	`weight` varchar(50),
	`dimensions` varchar(100),
	`purity` varchar(50),
	`in_stock` boolean NOT NULL DEFAULT true,
	`featured` boolean NOT NULL DEFAULT false,
	`rating` decimal(2,1) NOT NULL DEFAULT '0',
	`reviews_count` int NOT NULL DEFAULT 0,
	`tags` json,
	`images` json,
	`specifications` json,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `products_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sessions` (
	`sid` varchar(255) NOT NULL,
	`sess` json NOT NULL,
	`expire` timestamp NOT NULL,
	CONSTRAINT `sessions_sid` PRIMARY KEY(`sid`)
);
--> statement-breakpoint
CREATE TABLE `user_details` (
	`user_id` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`email` varchar(255) NOT NULL,
	`phone` varchar(20),
	`address` text,
	`profile_image_link` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `user_details_user_id` PRIMARY KEY(`user_id`),
	CONSTRAINT `user_details_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `user_favorites` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int,
	`product_id` int NOT NULL,
	`session_id` varchar(255),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `user_favorites_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`email` varchar(255) NOT NULL,
	`password` varchar(255),
	`phone` varchar(20),
	`address` text,
	`city` varchar(100),
	`state` varchar(100),
	`pincode` varchar(10),
	`country` varchar(100) DEFAULT 'India',
	`date_of_birth` timestamp,
	`profile_image` text,
	`google_id` varchar(255),
	`facebook_id` varchar(255),
	`provider` varchar(50) NOT NULL DEFAULT 'local',
	`provider_id` varchar(255),
	`email_verified` boolean NOT NULL DEFAULT true,
	`is_active` boolean NOT NULL DEFAULT true,
	`last_login` timestamp,
	`total_orders` int NOT NULL DEFAULT 0,
	`total_spent` decimal(10,2) NOT NULL DEFAULT '0',
	`preferences` json,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_email_unique` UNIQUE(`email`)
);
