#!/bin/bash
# Start PHP development server for Jewelry E-commerce Application

echo "🚀 Starting Jewelry E-commerce PHP Application..."
echo "======================================================"
echo "PHP Version: $(php --version | head -n 1)"
echo "Application: <?= APP_NAME ?>"
echo "Server URL: http://0.0.0.0:5000"
echo "Admin Panel: http://0.0.0.0:5000/admin"
echo "Database Management: http://0.0.0.0:5000/admin/database"
echo "======================================================"

# Change to the PHP application directory
cd /home/runner/workspace/jewelry_php/public

# Start PHP built-in server on port 5000 to match the original application
exec php -S 0.0.0.0:5000 -t .