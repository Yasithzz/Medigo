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
    if (!isset($_GET['order_id'])) {
        throw new Exception('Order ID is required');
    }
    
    $orderId = intval($_GET['order_id']);
    
    // Get order details with customer information using MySQLi
    $orderSql = "SELECT o.*, u.name as customer_name, u.email as customer_email, 
                        u.tel_no as customer_phone, u.address as customer_address
                 FROM orders o 
                 LEFT JOIN user u ON o.user_id = u.user_id 
                 WHERE o.order_id = ?";
    $orderStmt = $conn->prepare($orderSql);
    $orderStmt->bind_param('i', $orderId);
    $orderStmt->execute();
    $orderResult = $orderStmt->get_result();
    $order = $orderResult->fetch_assoc();
    
    if (!$order) {
        throw new Exception('Order not found');
    }
    
    // Get order items using MySQLi
    $itemsSql = "SELECT oi.*, p.name as product_name, p.trade_name 
                 FROM order_item oi 
                 LEFT JOIN product p ON oi.p_id = p.p_id 
                 WHERE oi.order_id = ?";
    $itemsStmt = $conn->prepare($itemsSql);
    $itemsStmt->bind_param('i', $orderId);
    $itemsStmt->execute();
    $itemsResult = $itemsStmt->get_result();
    
    $items = [];
    while ($row = $itemsResult->fetch_assoc()) {
        $items[] = $row;
    }
    
    // Get payment details if they exist (corrected table name from 'payments' to 'payment')
    $paymentSql = "SELECT * FROM payment WHERE order_id = ?";
    $paymentStmt = $conn->prepare($paymentSql);
    $paymentStmt->bind_param('i', $orderId);
    $paymentStmt->execute();
    $paymentResult = $paymentStmt->get_result();
    $payment = $paymentResult->fetch_assoc();
    
    echo json_encode([
        'success' => true,
        'data' => [
            'order' => $order,
            'items' => $items,
            'payment' => $payment
        ]
    ]);

} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Error fetching order details: ' . $e->getMessage()
    ]);
}
?>