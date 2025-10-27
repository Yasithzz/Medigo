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
    // Get today's date in MySQL format
    $today = date('Y-m-d');
    
    // Count orders delivered today using the delivery table (RECOMMENDED)
    $sqlTodayDelivered = "SELECT COUNT(*) as delivered_today 
                         FROM delivery d
                         INNER JOIN orders o ON d.order_id = o.order_id
                         WHERE DATE(d.delivery_date) = ? 
                         AND d.delivery_status = 'completed'";
    $stmtToday = $conn->prepare($sqlTodayDelivered);
    $stmtToday->bind_param('s', $today);
    $stmtToday->execute();
    $resultToday = $stmtToday->get_result();
    $deliveredToday = $resultToday->fetch_assoc()['delivered_today'];
    
    // Count total delivered orders (from orders table)
    $sqlTotal = "SELECT COUNT(*) as total_delivered FROM orders WHERE status = 'delivered'";
    $stmtTotal = $conn->prepare($sqlTotal);
    $stmtTotal->execute();
    $resultTotal = $stmtTotal->get_result();
    $totalDelivered = $resultTotal->fetch_assoc()['total_delivered'];
    
    // Get today's delivery value (optional)
    $sqlTodayValue = "SELECT SUM(o.total_amount) as today_value 
                     FROM delivery d
                     INNER JOIN orders o ON d.order_id = o.order_id
                     WHERE DATE(d.delivery_date) = ? 
                     AND d.delivery_status = 'completed'";
    $stmtTodayValue = $conn->prepare($sqlTodayValue);
    $stmtTodayValue->bind_param('s', $today);
    $stmtTodayValue->execute();
    $resultTodayValue = $stmtTodayValue->get_result();
    $todayValue = $resultTodayValue->fetch_assoc()['today_value'] ?? 0;
    
    echo json_encode([
        'success' => true,
        'count' => (int)$deliveredToday, // Actual orders delivered today
        'delivered_today' => (int)$deliveredToday,
        'total_delivered' => (int)$totalDelivered,
        'today_value' => (float)$todayValue,
        'date' => $today,
        'note' => 'Using delivery table for accurate delivery date tracking'
    ]);

} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Error fetching delivered count: ' . $e->getMessage()
    ]);
}
?>