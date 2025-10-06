<?php include BASE_PATH . '/views/layouts/header.php'; ?>

<div class="min-h-screen bg-gray-100">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div class="bg-white rounded-lg shadow">
            <!-- Header -->
            <div class="px-6 py-4 border-b border-gray-200">
                <h1 class="text-2xl font-bold text-gray-900">🗄️ Database Management - phpMyAdmin Interface</h1>
                <p class="text-gray-600 mt-2">Manage your database tables and execute SQL queries</p>
            </div>
            
            <!-- Database Tables Overview -->
            <div class="p-6">
                <h2 class="text-lg font-semibold mb-4">Database Tables</h2>
                <?php if (!empty($tables)): ?>
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                        <?php foreach ($tables as $table): ?>
                            <div class="bg-gray-50 p-4 rounded-lg border">
                                <h3 class="font-medium text-gray-900"><?= htmlspecialchars($table) ?></h3>
                                <p class="text-sm text-gray-600 mt-1">
                                    <?= $table_info[$table]['row_count'] ?? 0 ?> rows
                                </p>
                                <div class="mt-2 space-x-2">
                                    <a href="?table=<?= urlencode($table) ?>&action=browse" class="text-xs bg-blue-500 text-white px-2 py-1 rounded">Browse</a>
                                    <a href="?table=<?= urlencode($table) ?>&action=structure" class="text-xs bg-green-500 text-white px-2 py-1 rounded">Structure</a>
                                </div>
                            </div>
                        <?php endforeach; ?>
                    </div>
                <?php else: ?>
                    <p class="text-gray-600">No tables found in the database.</p>
                <?php endif; ?>
                
                <!-- SQL Query Interface -->
                <div class="border-t pt-6">
                    <h2 class="text-lg font-semibold mb-4">🔍 SQL Query Interface</h2>
                    
                    <!-- Quick Queries -->
                    <div class="mb-4">
                        <h3 class="text-md font-medium mb-2">Quick Queries:</h3>
                        <div class="flex flex-wrap gap-2">
                            <button onclick="insertQuery('SELECT * FROM products LIMIT 10;')" class="text-xs bg-gray-500 text-white px-3 py-1 rounded">Products</button>
                            <button onclick="insertQuery('SELECT * FROM categories LIMIT 10;')" class="text-xs bg-gray-500 text-white px-3 py-1 rounded">Categories</button>
                            <button onclick="insertQuery('SELECT * FROM users LIMIT 10;')" class="text-xs bg-gray-500 text-white px-3 py-1 rounded">Users</button>
                            <button onclick="insertQuery('SELECT * FROM orders LIMIT 10;')" class="text-xs bg-gray-500 text-white px-3 py-1 rounded">Orders</button>
                            <button onclick="insertQuery('SHOW TABLES;')" class="text-xs bg-gray-500 text-white px-3 py-1 rounded">Show Tables</button>
                        </div>
                    </div>
                    
                    <form method="POST" class="space-y-4">
                        <input type="hidden" name="csrf_token" value="<?= $csrf_token ?>">
                        <div>
                            <label for="sql" class="block text-sm font-medium text-gray-700 mb-2">SQL Query:</label>
                            <textarea name="sql" id="sql" rows="6" class="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500" placeholder="Enter your SQL query here..."><?= htmlspecialchars($_POST['sql'] ?? '') ?></textarea>
                        </div>
                        <div class="flex space-x-2">
                            <button type="submit" class="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md font-medium">
                                🚀 Execute Query
                            </button>
                            <button type="button" onclick="clearQuery()" class="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-md font-medium">
                                🗑️ Clear
                            </button>
                        </div>
                    </form>
                    
                    <!-- Results Section -->
                    <?php if ($error): ?>
                        <div class="mt-6 bg-red-50 border border-red-200 rounded-md p-4">
                            <h3 class="text-lg font-medium text-red-800 mb-2">❌ Query Error</h3>
                            <pre class="text-sm text-red-700 whitespace-pre-wrap"><?= htmlspecialchars($error) ?></pre>
                        </div>
                    <?php endif; ?>
                    
                    <?php if ($result): ?>
                        <div class="mt-6 bg-green-50 border border-green-200 rounded-md p-4">
                            <h3 class="text-lg font-medium text-green-800 mb-4">✅ Query Results</h3>
                            
                            <?php if (isset($result['affected_rows'])): ?>
                                <p class="text-green-700">Query executed successfully. Affected rows: <?= $result['affected_rows'] ?></p>
                            <?php elseif (is_array($result) && !empty($result)): ?>
                                <div class="overflow-x-auto">
                                    <table class="min-w-full bg-white border border-gray-200 rounded-lg">
                                        <thead class="bg-gray-100">
                                            <tr>
                                                <?php foreach (array_keys($result[0]) as $column): ?>
                                                    <th class="px-4 py-2 text-left text-sm font-medium text-gray-700 border-b"><?= htmlspecialchars($column) ?></th>
                                                <?php endforeach; ?>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <?php foreach ($result as $row): ?>
                                                <tr class="hover:bg-gray-50">
                                                    <?php foreach ($row as $value): ?>
                                                        <td class="px-4 py-2 text-sm text-gray-900 border-b">
                                                            <?php if ($value === null): ?>
                                                                <span class="text-gray-400 italic">NULL</span>
                                                            <?php elseif (is_bool($value)): ?>
                                                                <span class="<?= $value ? 'text-green-600' : 'text-red-600' ?>"><?= $value ? 'TRUE' : 'FALSE' ?></span>
                                                            <?php else: ?>
                                                                <?= htmlspecialchars(substr($value, 0, 100)) ?><?= strlen($value) > 100 ? '...' : '' ?>
                                                            <?php endif; ?>
                                                        </td>
                                                    <?php endforeach; ?>
                                                </tr>
                                            <?php endforeach; ?>
                                        </tbody>
                                    </table>
                                    <p class="text-sm text-gray-600 mt-2"><?= count($result) ?> row(s) returned</p>
                                </div>
                            <?php else: ?>
                                <p class="text-green-700">Query executed successfully. No results returned.</p>
                            <?php endif; ?>
                        </div>
                    <?php endif; ?>
                </div>
                
                <!-- Table Information -->
                <?php if (!empty($table_info)): ?>
                    <div class="border-t pt-6 mt-8">
                        <h2 class="text-lg font-semibold mb-4">📊 Table Statistics</h2>
                        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            <?php foreach ($table_info as $table => $info): ?>
                                <div class="bg-blue-50 p-4 rounded-lg border">
                                    <h3 class="font-medium text-blue-900"><?= htmlspecialchars($table) ?></h3>
                                    <p class="text-sm text-blue-700 mt-1"><?= $info['row_count'] ?> rows</p>
                                    <p class="text-xs text-blue-600 mt-1"><?= count($info['structure']) ?> columns</p>
                                </div>
                            <?php endforeach; ?>
                        </div>
                    </div>
                <?php endif; ?>
            </div>
        </div>
    </div>
</div>

<script>
    function insertQuery(query) {
        document.getElementById('sql').value = query;
    }
    
    function clearQuery() {
        document.getElementById('sql').value = '';
    }
    
    // Auto-resize textarea
    const textarea = document.getElementById('sql');
    textarea.addEventListener('input', function() {
        this.style.height = 'auto';
        this.style.height = this.scrollHeight + 'px';
    });
</script>

<?php include BASE_PATH . '/views/layouts/footer.php'; ?>