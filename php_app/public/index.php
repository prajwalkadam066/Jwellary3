<?php
/**
 * Jewelry Store Database Admin Panel
 * PostgreSQL Database Management Interface (phpMyAdmin-like)
 */

error_reporting(E_ALL);
ini_set('display_errors', 1);

require_once __DIR__ . '/../config/postgresql.php';

// Simple routing
$request = $_SERVER['REQUEST_URI'];
$path = parse_url($request, PHP_URL_PATH);
$query = parse_url($request, PHP_URL_QUERY);
parse_str($query ?? '', $params);

// Handle AJAX requests
if (isset($_POST['action'])) {
    header('Content-Type: application/json');
    handleAjaxRequest();
    exit;
}

?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Jewelry Store - Database Admin</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: #f5f5f5;
            color: #333;
        }
        
        .header {
            background: #2c3e50;
            color: white;
            padding: 1rem 2rem;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        
        .header h1 {
            margin: 0;
            font-size: 1.5rem;
        }
        
        .container {
            display: flex;
            min-height: calc(100vh - 70px);
        }
        
        .sidebar {
            width: 250px;
            background: white;
            border-right: 1px solid #ddd;
            padding: 1rem;
        }
        
        .sidebar h3 {
            margin-bottom: 1rem;
            color: #2c3e50;
            font-size: 1rem;
        }
        
        .table-list {
            list-style: none;
        }
        
        .table-list li {
            margin-bottom: 0.5rem;
        }
        
        .table-list a {
            display: block;
            padding: 0.5rem;
            text-decoration: none;
            color: #333;
            border-radius: 4px;
            transition: background 0.2s;
        }
        
        .table-list a:hover,
        .table-list a.active {
            background: #3498db;
            color: white;
        }
        
        .main-content {
            flex: 1;
            padding: 2rem;
            overflow-x: auto;
        }
        
        .content-header {
            display: flex;
            justify-content: between;
            align-items: center;
            margin-bottom: 2rem;
        }
        
        .content-header h2 {
            color: #2c3e50;
        }
        
        .btn {
            padding: 0.5rem 1rem;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            text-decoration: none;
            display: inline-block;
            font-size: 0.9rem;
            transition: background 0.2s;
        }
        
        .btn-primary {
            background: #3498db;
            color: white;
        }
        
        .btn-primary:hover {
            background: #2980b9;
        }
        
        .btn-danger {
            background: #e74c3c;
            color: white;
        }
        
        .btn-danger:hover {
            background: #c0392b;
        }
        
        .data-table {
            width: 100%;
            border-collapse: collapse;
            background: white;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        
        .data-table th,
        .data-table td {
            padding: 0.75rem;
            text-align: left;
            border-bottom: 1px solid #ddd;
        }
        
        .data-table th {
            background: #f8f9fa;
            font-weight: 600;
            color: #2c3e50;
        }
        
        .data-table tr:hover {
            background: #f8f9fa;
        }
        
        .pagination {
            margin-top: 1rem;
            display: flex;
            gap: 0.5rem;
        }
        
        .status-box {
            padding: 1rem;
            border-radius: 4px;
            margin-bottom: 1rem;
        }
        
        .status-success {
            background: #d4edda;
            color: #155724;
            border: 1px solid #c3e6cb;
        }
        
        .status-error {
            background: #f8d7da;
            color: #721c24;
            border: 1px solid #f5c6cb;
        }
        
        .loading {
            text-align: center;
            padding: 2rem;
            color: #666;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>💎 Jewelry Store - Database Admin Panel</h1>
    </div>
    
    <div class="container">
        <div class="sidebar">
            <h3>Database Tables</h3>
            <ul class="table-list" id="tableList">
                <li><a href="?view=overview" class="<?= (!isset($params['table']) ? 'active' : '') ?>">📊 Overview</a></li>
                <?php
                try {
                    $db = PostgreSQLConfig::getInstance();
                    $tables = $db->getTables();
                    
                    foreach ($tables as $table) {
                        $isActive = isset($params['table']) && $params['table'] === $table ? 'active' : '';
                        echo "<li><a href='?table={$table}' class='{$isActive}'>📋 {$table}</a></li>";
                    }
                } catch (Exception $e) {
                    echo "<li style='color: red;'>❌ Connection Error</li>";
                }
                ?>
            </ul>
        </div>
        
        <div class="main-content">
            <?php renderMainContent($params); ?>
        </div>
    </div>
    
    <script>
        // Simple AJAX helper
        function sendRequest(action, data, callback) {
            const xhr = new XMLHttpRequest();
            xhr.open('POST', '', true);
            xhr.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded');
            xhr.onreadystatechange = function() {
                if (xhr.readyState === 4) {
                    if (xhr.status === 200) {
                        try {
                            const response = JSON.parse(xhr.responseText);
                            callback(response);
                        } catch (e) {
                            callback({success: false, error: 'Invalid response'});
                        }
                    } else {
                        callback({success: false, error: 'Request failed'});
                    }
                }
            };
            
            const params = new URLSearchParams(data);
            params.append('action', action);
            xhr.send(params.toString());
        }
    </script>
</body>
</html>

<?php
function renderMainContent($params) {
    if (!isset($params['table'])) {
        renderOverview();
        return;
    }
    
    $tableName = $params['table'];
    renderTableView($tableName);
}

function renderOverview() {
    try {
        $db = PostgreSQLConfig::getInstance();
        $tables = $db->getTables();
        
        echo '<div class="content-header">';
        echo '<h2>📊 Database Overview</h2>';
        echo '</div>';
        
        if ($db->testConnection()) {
            echo '<div class="status-box status-success">✅ Database connection successful</div>';
        } else {
            echo '<div class="status-box status-error">❌ Database connection failed</div>';
        }
        
        echo '<table class="data-table">';
        echo '<thead><tr><th>Table Name</th><th>Row Count</th><th>Actions</th></tr></thead>';
        echo '<tbody>';
        
        foreach ($tables as $table) {
            $rowCount = $db->getTableRowCount($table);
            echo "<tr>";
            echo "<td><a href='?table={$table}'>{$table}</a></td>";
            echo "<td>{$rowCount}</td>";
            echo "<td><a href='?table={$table}' class='btn btn-primary'>View Data</a></td>";
            echo "</tr>";
        }
        
        echo '</tbody></table>';
        
    } catch (Exception $e) {
        echo '<div class="status-box status-error">❌ Error: ' . htmlspecialchars($e->getMessage()) . '</div>';
    }
}

function renderTableView($tableName) {
    try {
        $db = PostgreSQLConfig::getInstance();
        $limit = 50;
        $offset = isset($_GET['offset']) ? (int)$_GET['offset'] : 0;
        
        echo '<div class="content-header">';
        echo '<h2>📋 Table: ' . htmlspecialchars($tableName) . '</h2>';
        echo '<a href="?table=' . urlencode($tableName) . '&action=structure" class="btn btn-primary">View Structure</a>';
        echo '</div>';
        
        // Show table structure if requested
        if (isset($_GET['action']) && $_GET['action'] === 'structure') {
            renderTableStructure($tableName);
            return;
        }
        
        $data = $db->getTableData($tableName, $limit, $offset);
        $totalRows = $db->getTableRowCount($tableName);
        
        echo "<p>Total rows: {$totalRows}</p>";
        
        if (empty($data)) {
            echo '<div class="status-box">📝 No data found in this table</div>';
            return;
        }
        
        echo '<table class="data-table">';
        echo '<thead><tr>';
        
        // Table headers
        foreach (array_keys($data[0]) as $column) {
            echo '<th>' . htmlspecialchars($column) . '</th>';
        }
        echo '</tr></thead>';
        
        echo '<tbody>';
        foreach ($data as $row) {
            echo '<tr>';
            foreach ($row as $value) {
                $displayValue = $value === null ? '<em>NULL</em>' : htmlspecialchars(substr($value, 0, 100));
                echo '<td>' . $displayValue . '</td>';
            }
            echo '</tr>';
        }
        echo '</tbody></table>';
        
        // Pagination
        renderPagination($tableName, $totalRows, $limit, $offset);
        
    } catch (Exception $e) {
        echo '<div class="status-box status-error">❌ Error: ' . htmlspecialchars($e->getMessage()) . '</div>';
    }
}

function renderTableStructure($tableName) {
    try {
        $db = PostgreSQLConfig::getInstance();
        $structure = $db->getTableStructure($tableName);
        
        echo '<h3>Table Structure</h3>';
        echo '<table class="data-table">';
        echo '<thead><tr><th>Column</th><th>Type</th><th>Nullable</th><th>Default</th><th>Max Length</th></tr></thead>';
        echo '<tbody>';
        
        foreach ($structure as $column) {
            echo '<tr>';
            echo '<td><strong>' . htmlspecialchars($column['column_name']) . '</strong></td>';
            echo '<td>' . htmlspecialchars($column['data_type']) . '</td>';
            echo '<td>' . ($column['is_nullable'] === 'YES' ? 'Yes' : 'No') . '</td>';
            echo '<td>' . htmlspecialchars($column['column_default'] ?? 'None') . '</td>';
            echo '<td>' . htmlspecialchars($column['character_maximum_length'] ?? 'N/A') . '</td>';
            echo '</tr>';
        }
        
        echo '</tbody></table>';
        echo '<br><a href="?table=' . urlencode($tableName) . '" class="btn btn-primary">Back to Data</a>';
        
    } catch (Exception $e) {
        echo '<div class="status-box status-error">❌ Error: ' . htmlspecialchars($e->getMessage()) . '</div>';
    }
}

function renderPagination($tableName, $totalRows, $limit, $offset) {
    $totalPages = ceil($totalRows / $limit);
    $currentPage = floor($offset / $limit) + 1;
    
    if ($totalPages <= 1) return;
    
    echo '<div class="pagination">';
    
    // Previous page
    if ($currentPage > 1) {
        $prevOffset = ($currentPage - 2) * $limit;
        echo '<a href="?table=' . urlencode($tableName) . '&offset=' . $prevOffset . '" class="btn btn-primary">« Previous</a>';
    }
    
    // Page numbers
    $startPage = max(1, $currentPage - 2);
    $endPage = min($totalPages, $currentPage + 2);
    
    for ($i = $startPage; $i <= $endPage; $i++) {
        $pageOffset = ($i - 1) * $limit;
        $activeClass = $i === $currentPage ? 'btn-danger' : 'btn-primary';
        echo '<a href="?table=' . urlencode($tableName) . '&offset=' . $pageOffset . '" class="btn ' . $activeClass . '">' . $i . '</a>';
    }
    
    // Next page
    if ($currentPage < $totalPages) {
        $nextOffset = $currentPage * $limit;
        echo '<a href="?table=' . urlencode($tableName) . '&offset=' . $nextOffset . '" class="btn btn-primary">Next »</a>';
    }
    
    echo '</div>';
}

function handleAjaxRequest() {
    // Handle AJAX requests here for future features
    echo json_encode(['success' => true, 'message' => 'AJAX ready']);
}
?>