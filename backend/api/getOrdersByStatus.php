<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit(0);
}

require_once '../config/db.php';

try {
    if (!isset($_GET['status'])) {
        throw new Exception('Status parameter is required');
    }
    
    $status = trim($_GET['status']);
    
    // Using MySQLi - JOIN with user table for customer info
    $sql = "SELECT 
                o.order_id,
                u.name as customer_name,
                u.email as customer_email,
                u.tel_no as customer_phone,
                u.address as customer_address,
                o.order_date,
                o.status,
                o.total_amount,
                o.created_at,
                COUNT(oi.order_item_id) as item_count
            FROM orders o 
            LEFT JOIN user u ON o.user_id = u.user_id
            LEFT JOIN order_item oi ON o.order_id = oi.order_id
            WHERE o.status = ?
            GROUP BY o.order_id 
            ORDER BY o.created_at DESC";
    
    $stmt = $conn->prepare($sql);
    $stmt->bind_param('s', $status);
    $stmt->execute();
    $result = $stmt->get_result();
    
    $orders = [];
    while ($row = $result->fetch_assoc()) {
        $orders[] = $row;
    }
    
    echo json_encode([
        'success' => true,
        'data' => $orders
    ]);

} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Error fetching orders: ' . $e->getMessage()
    ]);
}
?>