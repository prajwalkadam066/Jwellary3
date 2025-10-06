<?php
/**
 * MySQL Database Configuration
 * Connection settings for MySQL database as requested by user
 */

class MySQLConfig {
    private static $instance = null;
    private $connection = null;
    
    private function __construct() {
        $this->connect();
    }
    
    public static function getInstance(): MySQLConfig {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }
    
    private function connect(): void {
        try {
            // MySQL connection settings
            $host = 'localhost';
            $port = 3306;
            $dbname = 'jewelry_shop';
            $username = 'root';
            $password = 'dev123'; // Set during MySQL setup
            
            $dsn = "mysql:host={$host};port={$port};dbname={$dbname};charset=utf8mb4";
            
            $options = [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
                PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8mb4"
            ];
            
            $this->connection = new PDO($dsn, $username, $password, $options);
            
        } catch (PDOException $e) {
            error_log("MySQL connection failed: " . $e->getMessage());
            // Fallback to PostgreSQL if MySQL fails
            $this->connectPostgreSQL();
        }
    }
    
    private function connectPostgreSQL(): void {
        try {
            // Fallback to existing PostgreSQL
            $databaseUrl = getenv('DATABASE_URL');
            
            if (!$databaseUrl) {
                throw new Exception("No database connection available");
            }
            
            // Parse DATABASE_URL
            $parsedUrl = parse_url($databaseUrl);
            
            $dsn = sprintf(
                "pgsql:host=%s;port=%d;dbname=%s",
                $parsedUrl['host'],
                $parsedUrl['port'] ?? 5432,
                ltrim($parsedUrl['path'], '/')
            );
            
            $options = [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ];
            
            $this->connection = new PDO(
                $dsn, 
                $parsedUrl['user'], 
                $parsedUrl['pass'], 
                $options
            );
            
        } catch (PDOException $e) {
            error_log("Database connection failed: " . $e->getMessage());
            throw new Exception("Database connection failed: " . $e->getMessage());
        }
    }
    
    public function getConnection(): PDO {
        if ($this->connection === null) {
            $this->connect();
        }
        return $this->connection;
    }
    
    public function testConnection(): bool {
        try {
            $this->getConnection()->query('SELECT 1');
            return true;
        } catch (Exception $e) {
            error_log("Database test failed: " . $e->getMessage());
            return false;
        }
    }
    
    /**
     * Get all tables in the database
     */
    public function getTables(): array {
        try {
            // Try MySQL first
            $stmt = $this->getConnection()->query("SHOW TABLES");
            return $stmt->fetchAll(PDO::FETCH_COLUMN);
        } catch (Exception $e) {
            // Fallback to PostgreSQL query
            $stmt = $this->getConnection()->query("
                SELECT table_name 
                FROM information_schema.tables 
                WHERE table_schema = 'public' 
                ORDER BY table_name
            ");
            return $stmt->fetchAll(PDO::FETCH_COLUMN);
        }
    }
    
    /**
     * Get table structure
     */
    public function getTableStructure(string $tableName): array {
        try {
            // Try MySQL first
            $stmt = $this->getConnection()->prepare("DESCRIBE `{$tableName}`");
            $stmt->execute();
            return $stmt->fetchAll();
        } catch (Exception $e) {
            // Fallback to PostgreSQL query
            $stmt = $this->getConnection()->prepare("
                SELECT 
                    column_name, 
                    data_type, 
                    is_nullable, 
                    column_default,
                    character_maximum_length
                FROM information_schema.columns 
                WHERE table_name = ? AND table_schema = 'public'
                ORDER BY ordinal_position
            ");
            $stmt->execute([$tableName]);
            return $stmt->fetchAll();
        }
    }
    
    /**
     * Get table data with pagination
     */
    public function getTableData(string $tableName, int $limit = 50, int $offset = 0): array {
        $stmt = $this->getConnection()->prepare("
            SELECT * FROM `{$tableName}` 
            ORDER BY 1 
            LIMIT ? OFFSET ?
        ");
        $stmt->execute([$limit, $offset]);
        return $stmt->fetchAll();
    }
    
    /**
     * Count table rows
     */
    public function getTableRowCount(string $tableName): int {
        $stmt = $this->getConnection()->prepare("SELECT COUNT(*) FROM `{$tableName}`");
        $stmt->execute();
        return $stmt->fetchColumn();
    }
    
    public function __destruct() {
        $this->connection = null;
    }
}

/**
 * Global database connection function
 */
function getDB(): PDO {
    return MySQLConfig::getInstance()->getConnection();
}
?>