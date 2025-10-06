# MySQL Database Setup Instructions for Mrugaya Jewelry E-commerce

## ✅ Completed Configuration

Your project has been successfully converted from PostgreSQL to MySQL. Here's what was done:

### 1. **Schema Conversion** ✅
- Converted all database schemas from PostgreSQL to MySQL syntax
- Updated data types (serial → INT AUTO_INCREMENT, text → VARCHAR/TEXT, etc.)
- Maintained all relationships and indexes

### 2. **Database Connection** ✅
- Updated `server/db.ts` to use MySQL connection pool
- Updated `drizzle.config.ts` for MySQL dialect
- Configured to use your cPanel MySQL credentials from environment variables

### 3. **Environment Variables** ✅
The following MySQL credentials are configured in Replit Secrets:
- `MYSQL_HOST` - Your MySQL server hostname
- `MYSQL_USER` - Your MySQL username
- `MYSQL_PASSWORD` - Your MySQL password
- `MYSQL_DATABASE` - Your database name
- `MYSQL_PORT` - MySQL port (default: 3306)

---

## 📋 SQL Files Generated

### **1. Table Creation Script: `sql/create_tables.sql`**

This file contains SQL queries to create all necessary tables:
- `login` - User authentication
- `user_details` - User profile information
- `customer_details` - Customer information
- `order_details` - Order records
- `sessions` - Session management
- `users` - Main users table with OAuth support
- `categories` - Product categories with hierarchy
- `products` - Complete product catalog
- `product_images` - Product image management
- `orders` - Order management
- `order_items` - Order line items
- `user_favorites` - User favorite products
- `cart_items` - Shopping cart persistence

### **2. Product Data Script: `sql/insert_data.sql`**

This file contains sample product insertion queries for:
- **Categories**: Necklaces, Earrings, Bangles, Nath, Mangalsutra, Anklets, Rings, Pendant Sets
- **Subcategories**: Thushi Necklace, Kolhapuri Saaj, Thushi Earrings, Jhumka, Bugadi
- **Products**: 30+ sample jewelry products with complete details including:
  - Traditional Thushi Necklaces
  - Kolhapuri Saaj
  - Mangalsutra variations
  - Thushi and Jhumka earrings
  - Gold and diamond bangles
  - Maharashtrian Nath
  - Traditional anklets
  - Rings and pendant sets

---

## 🚀 How to Set Up Your MySQL Database in cPanel

### **Step 1: Access phpMyAdmin**
1. Log in to your cPanel
2. Find and click on "phpMyAdmin" in the Databases section
3. Select your database from the left sidebar

### **Step 2: Create Tables**
1. In phpMyAdmin, click on the **SQL** tab at the top
2. Copy the entire content from `sql/create_tables.sql`
3. Paste it into the SQL query box
4. Click **Go** to execute
5. You should see success messages for all table creations

### **Step 3: Insert Sample Data (Optional)**
1. Still in the **SQL** tab
2. Copy the entire content from `sql/insert_data.sql`
3. Paste it into the SQL query box
4. Click **Go** to execute
5. This will populate your database with sample categories and products

### **Step 4: Verify Database Setup**
1. In phpMyAdmin left sidebar, you should now see all tables
2. Click on any table to view its structure and data
3. Verify the data was inserted correctly

---

## 🔧 Alternative: Using Drizzle Push (If Supported by Your Host)

If your hosting provider supports command-line access:

```bash
npm run db:push
```

This will automatically create all tables based on the schema. However, this requires SSH access which may not be available on all cPanel hosts.

---

## 📝 Using Your Own Product Data

### **Method 1: Through phpMyAdmin**
1. Go to phpMyAdmin → Select your database
2. Click on the `products` table
3. Click **Insert** tab
4. Fill in the product details manually
5. Click **Go** to save

### **Method 2: Custom SQL Queries**

Create your own product insertion queries following this template:

```sql
INSERT INTO products (
  name, description, price, original_price, 
  category_id, subcategory_id, material, weight, 
  purity, in_stock, featured, rating, reviews_count,
  tags, images, specifications
) VALUES (
  'Your Product Name',
  'Your product description',
  25000.00,  -- price
  28000.00,  -- original price
  'necklaces',  -- category_id
  'thushi-necklace',  -- subcategory_id
  'Gold',
  '15g',
  '22K',
  TRUE,  -- in_stock
  TRUE,  -- featured
  4.5,   -- rating
  25,    -- reviews_count
  '["gold", "traditional", "handmade"]',  -- tags (JSON)
  '["/products/image1.jpg", "/products/image2.jpg"]',  -- images (JSON)
  '{"length": "16 inches", "design": "Traditional"}'  -- specifications (JSON)
);
```

### **Important Notes for Product Data:**
- `category_id` must match an existing category ID from the `categories` table
- JSON fields (`tags`, `images`, `specifications`) must be valid JSON format
- Use single quotes for string values in MySQL
- Decimal values (price, rating) should not have quotes
- Boolean values: `TRUE` or `FALSE` (no quotes)

---

## 📊 Database Tables Overview

### **Core Tables:**
| Table | Purpose |
|-------|---------|
| `login` | User authentication credentials |
| `user_details` | Extended user profile information |
| `users` | Main users table with OAuth support |
| `categories` | Product categories and subcategories |
| `products` | Complete product catalog |
| `product_images` | Additional product images |

### **Shopping Tables:**
| Table | Purpose |
|-------|---------|
| `cart_items` | Persistent shopping cart |
| `user_favorites` | User's favorite/wishlist items |
| `orders` | Order header information |
| `order_items` | Individual items in each order |

### **System Tables:**
| Table | Purpose |
|-------|---------|
| `sessions` | User session management |
| `customer_details` | Customer information |
| `order_details` | Detailed order tracking |

---

## 🔍 Verifying Connection

Once your database is set up in cPanel:

1. **Make sure your MySQL credentials in Replit Secrets are correct**
2. **Restart your application** (it should auto-restart after adding secrets)
3. **Check the application logs** for any connection errors
4. **Test the connection** by accessing any product page on your site

If you see database connection errors, double-check:
- MySQL host is correct (might be `localhost` or a specific server)
- Username and password are accurate
- Database name matches exactly (case-sensitive)
- MySQL port is correct (usually 3306)

---

## 🎯 Next Steps

After setting up the database:

1. **Add Your Product Images**: Upload product images to your server and update image URLs
2. **Customize Categories**: Add or modify categories to match your inventory
3. **Add Real Products**: Replace sample data with your actual jewelry products
4. **Configure Payment**: Set up Razorpay API keys for payment processing
5. **Test Thoroughly**: Test all features including cart, favorites, and orders

---

## ⚠️ Important Notes

- **Backup First**: Always backup your database before running SQL queries
- **Test Environment**: Test the SQL files in a development database first
- **JSON Format**: Ensure all JSON fields are properly formatted
- **Image URLs**: Update all image URLs to match your actual image locations
- **Security**: Never commit your database credentials to Git (they're safely stored in Replit Secrets)

---

## 📞 Need Help?

If you encounter any issues:
1. Check the application logs for detailed error messages
2. Verify all credentials in Replit Secrets are correct
3. Test the connection through phpMyAdmin first
4. Ensure all tables were created successfully

---

**Your MySQL database is now ready to use with your Mrugaya Jewelry E-commerce Platform! 🎉**
