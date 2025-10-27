<?php


header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit(0);
}

require_once '../config/db.php';

try {
    // Query to get delivered orders with delivery information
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
                d.delivery_date,
                d.delivery_status,
                COUNT(oi.order_item_id) as item_count
            FROM orders o 
            LEFT JOIN user u ON o.user_id = u.user_id
            LEFT JOIN order_item oi ON o.order_id = oi.order_id
            LEFT JOIN delivery d ON o.order_id = d.order_id
            WHERE o.status = 'delivered'
            GROUP BY o.order_id 
            ORDER BY d.delivery_date DESC, o.created_at DESC";
    
    $stmt = $conn->prepare($sql);
    $stmt->execute();
    $result = $stmt->get_result();
    
    $orders = [];
    while ($row = $result->fetch_assoc()) {
        $orders[] = $row;
    }
    
    echo json_encode([
        'success' => true,
        'orders' => $orders,
        'count' => count($orders)
    ]);

} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Error fetching delivered orders: ' . $e->getMessage()
    ]);
}
?>
