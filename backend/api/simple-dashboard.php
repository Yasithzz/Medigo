<?php
// Simplified dashboard status for debugging
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

// Enable error reporting
ini_set('display_errors', 1);
error_reporting(E_ALL);

try {
    // Database connection
    $host = 'localhost';     
    $user = 'root';          
    $password = '';          
    $dbname = 'medigodb';   

    $conn = new mysqli($host, $user, $password, $dbname);

    if ($conn->connect_error) {
        throw new Exception("Database connection failed: " . $conn->connect_error);
    }

    // Get order statistics directly
    $totalQuery = "SELECT COUNT(*) as total FROM `orders`";
    $totalResult = $conn->query($totalQuery);
    if (!$totalResult) {
        throw new Exception("Failed to get total orders: " . $conn->error);
    }
    $totalOrders = $totalResult->fetch_assoc()['total'];

    // Get orders by status
    $statusQuery = "SELECT status, COUNT(*) as count FROM `orders` GROUP BY status";
    $statusResult = $conn->query($statusQuery);
    if (!$statusResult) {
        throw new Exception("Failed to get status counts: " . $conn->error);
    }

    $statusCounts = [
        'pending' => 0,
        'processing' => 0,
        'completed' => 0,
        'cancelled' => 0,
        'confirmed' => 0
    ];

    while ($row = $statusResult->fetch_assoc()) {
        if (isset($statusCounts[$row['status']])) {
            $statusCounts[$row['status']] = (int)$row['count'];
        }
    }

    // Calculate revenue (simple approach)
    $revenueQuery = "SELECT SUM(oi.quantity * oi.price) as total_revenue 
                     FROM order_item oi 
                     INNER JOIN `orders` o ON oi.order_id = o.order_id 
                     WHERE o.status IN ('completed', 'confirmed')";
    $revenueResult = $conn->query($revenueQuery);
    if (!$revenueResult) {
        $totalRevenue = 0; // If revenue calculation fails, set to 0
    } else {
        $totalRevenue = $revenueResult->fetch_assoc()['total_revenue'] ?? 0;
    }

    $conn->close();

    $response = [
        'success' => true,
        'data' => [
            'total_orders' => (int)$totalOrders,
            'pending_orders' => $statusCounts['pending'],
            'processing_orders' => $statusCounts['processing'],
            'completed_orders' => $statusCounts['completed'],
            'cancelled_orders' => $statusCounts['cancelled'],
            'confirmed_orders' => $statusCounts['confirmed'],
            'total_revenue' => (float)$totalRevenue
        ]
    ];

    echo json_encode($response);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Error: ' . $e->getMessage(),
        'debug_info' => [
            'php_version' => phpversion(),
            'mysql_extension' => extension_loaded('mysqli') ? 'loaded' : 'not loaded'
        ]
    ]);
}
?>
