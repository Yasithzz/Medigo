<?php
// Database connection test
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

try {
    // Test database connection
    $host = 'localhost';     
    $user = 'root';          
    $password = '';          
    $dbname = 'medigodb';   

    $conn = new mysqli($host, $user, $password, $dbname);

    if ($conn->connect_error) {
        throw new Exception("Database connection failed: " . $conn->connect_error);
    }

    // Test basic query
    $result = $conn->query("SELECT COUNT(*) as count FROM `orders`");
    if (!$result) {
        throw new Exception("Query failed: " . $conn->error);
    }
    
    $orderCount = $result->fetch_assoc()['count'];
    
    $conn->close();
    
    echo json_encode([
        'success' => true,
        'message' => 'Database connection successful',
        'data' => [
            'order_count' => (int)$orderCount,
            'database' => $dbname,
            'host' => $host
        ]
    ]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
?>
