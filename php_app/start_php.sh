#!/bin/bash
# Start PHP built-in server for the Jewelry Store Admin Panel

echo "Starting PHP server for Jewelry Store Admin Panel..."
echo "PHP Version: $(php --version | head -n 1)"
echo "Server will be available at: http://0.0.0.0:8080"
echo "Admin Panel will be accessible from your project URL"

# Change to the PHP app directory
cd /home/runner/workspace/php_app/public

# Start PHP built-in server on port 8080
php -S 0.0.0.0:8080 -t .

echo "PHP server stopped."