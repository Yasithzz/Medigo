<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

// Handle OPTIONS preflight request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once "../config/db.php";

// Enable error reporting for debugging
ini_set('display_errors', 1);
error_reporting(E_ALL);

// Log errors to a file
ini_set('log_errors', 1);
ini_set('error_log', '../logs/php_errors.log');

// Check if database connection exists
if (!isset($conn)) {
    error_log("Database connection variable is not set");
    echo json_encode([
        'status' => 'error',
        'message' => 'Database configuration error'
    ]);
    exit;
}

// Check database connection
if ($conn->connect_error) {
    error_log("Database connection failed: " . $conn->connect_error);
    echo json_encode([
        'status' => 'error',
        'message' => 'Database connection failed: ' . $conn->connect_error
    ]);
    exit;
}

// Test database connection and check table structure
try {
    $testQuery = $conn->query("SELECT 1");
    if (!$testQuery) {
        throw new Exception($conn->error);
    }

    // Check if tables exist
    $tables = ['orders', 'order_item', 'product'];
    foreach ($tables as $table) {
        $checkTable = $conn->query("SHOW TABLES LIKE '$table'");
        if ($checkTable === false) {
            throw new Exception("Error checking table $table: " . $conn->error);
        }
        if ($checkTable->num_rows === 0) {
            throw new Exception("Table $table does not exist");
        }
        error_log("Table $table exists");
    }

    // Check table structures
    foreach ($tables as $table) {
        $descQuery = $conn->query("DESCRIBE `$table`");
        if ($descQuery === false) {
            throw new Exception("Error describing table $table: " . $conn->error);
        }
        $columns = [];
        while ($row = $descQuery->fetch_assoc()) {
            $columns[] = $row['Field'];
        }
        error_log("$table columns: " . implode(", ", $columns));
    }
} catch (Exception $e) {
    error_log("Database test failed: " . $e->getMessage());
    echo json_encode([
        'status' => 'error',
        'message' => 'Database setup error: ' . $e->getMessage()
    ]);
    exit;
}

if (!isset($_GET['user_id'])) {
    echo json_encode([
        'status' => 'error',
        'message' => 'User ID is required'
    ]);
    exit;
}

$userId = mysqli_real_escape_string($conn, $_GET['user_id']);

// Debug logging
error_log("Attempting to fetch orders for user_id: " . $userId);

// Get all orders for the user
// First check if orders table exists
$checkTable = $conn->query("SHOW TABLES LIKE 'orders'");
if ($checkTable->num_rows == 0) {
    echo json_encode([
        'status' => 'error',
        'message' => 'Orders table does not exist'
    ]);
    exit;
}

try {
    $ordersQuery = "SELECT 
                    o.`order_id`, 
                    o.`user_id`, 
                    DATE_FORMAT(o.`created_at`, '%M %d, %Y') as formatted_date,
                    o.`status` as order_status, 
                    o.`total_amount`
                    FROM `orders` o 
                    WHERE o.`user_id` = ?
                    ORDER BY o.`created_at` DESC";

    $stmt = $conn->prepare($ordersQuery);
    if (!$stmt) {
        throw new Exception("Prepare failed: " . $conn->error);
    }

    if (!$stmt->bind_param("s", $userId)) {
        throw new Exception("Binding parameters failed: " . $stmt->error);
    }

    if (!$stmt->execute()) {
        throw new Exception("Execute failed: " . $stmt->error);
    }

    $result = $stmt->get_result();
    if (!$result) {
        throw new Exception("Getting result failed: " . $stmt->error);
    }
} catch (Exception $e) {
    error_log("Orders query failed: " . $e->getMessage());
    echo json_encode([
        'status' => 'error',
        'message' => 'Failed to retrieve orders: Database error'
    ]);
    exit;
}

$orders = [];

while ($order = $result->fetch_assoc()) {
    // Get items for each order
    try {
        $itemsQuery = "SELECT 
                      oi.`order_item_id`, 
                      oi.`p_id` as product_id, 
                      oi.`quantity`,
                      p.`name` as product_name, 
                      oi.`price`
                      FROM `order_item` oi
                      LEFT JOIN `product` p ON oi.`p_id` = p.`p_id`
                      WHERE oi.`order_id` = ?";
        
        $itemStmt = $conn->prepare($itemsQuery);
        if (!$itemStmt) {
            throw new Exception("Prepare failed for items: " . $conn->error);
        }
        
        if (!$itemStmt->bind_param("s", $order['order_id'])) {
            throw new Exception("Binding parameters failed for items: " . $itemStmt->error);
        }
        
        if (!$itemStmt->execute()) {
            throw new Exception("Execute failed for items: " . $itemStmt->error);
        }
        
        $itemsResult = $itemStmt->get_result();
        if (!$itemsResult) {
            throw new Exception("Getting items result failed: " . $itemStmt->error);
        }
    } catch (Exception $e) {
        error_log("Items query failed for order " . $order['order_id'] . ": " . $e->getMessage());
        continue; // Skip this order if any query operation fails
    }
    
    $items = [];
    while ($item = $itemsResult->fetch_assoc()) {
        $items[] = [
            'item_id' => $item['order_item_id'],
            'product_name' => $item['product_name'],
            'quantity' => $item['quantity'],
            'price' => $item['price']
        ];
    }
    
    // Format the total amount with 2 decimal places
    $formatted_total = number_format($order['total_amount'], 2);

    $orders[] = [
        'order_id' => $order['order_id'],
        'order_date' => $order['formatted_date'],
        'status' => $order['order_status'],
        'total_amount' => number_format($order['total_amount'], 2),
        'items' => $items
    ];
}

echo json_encode([
    'status' => 'success',
    'orders' => $orders
]);

$conn->close();
?>
