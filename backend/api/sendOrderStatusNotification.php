<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once '../config/db.php';

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Only POST requests are allowed.']);
    exit;
}

// Get JSON input
$input = json_decode(file_get_contents('php://input'), true);

// Validate required fields
if (!isset($input['order_id']) || !isset($input['status']) || !isset($input['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Missing required fields: order_id, status, user_id']);
    exit;
}

$order_id = intval($input['order_id']);
$status = trim($input['status']);
$user_id = intval($input['user_id']);

// Validate inputs
if ($order_id <= 0 || $user_id <= 0 || empty($status)) {
    echo json_encode(['success' => false, 'message' => 'Invalid input data']);
    exit;
}

try {
    // Create notification message based on status
    $message = '';
    switch (strtolower($status)) {
        case 'confirmed':
            $message = "Your order #$order_id has been confirmed and is being prepared.";
            break;
        case 'processing':
            $message = "Your order #$order_id is now being processed.";
            break;
        case 'completed':
            $message = "Great news! Your order #$order_id has been completed and is ready for pickup/delivery.";
            break;
        case 'cancelled':
            $message = "Your order #$order_id has been cancelled. Please contact support if you have any questions.";
            break;
        case 'pending':
            $message = "Your order #$order_id status has been updated to pending.";
            break;
        default:
            $message = "Your order #$order_id status has been updated to $status.";
    }

    // Insert notification into database
    $stmt = $conn->prepare("INSERT INTO notification (user_id, message, sent_date, is_read) VALUES (?, ?, NOW(), 0)");
    $stmt->bind_param("is", $user_id, $message);
    
    if ($stmt->execute()) {
        $notification_id = $conn->insert_id;
        $stmt->close();
        
        echo json_encode([
            'success' => true, 
            'message' => 'Notification sent successfully',
            'notification_id' => $notification_id,
            'notification_message' => $message
        ]);
    } else {
        throw new Exception('Failed to insert notification: ' . $stmt->error);
    }
    
} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => 'Error sending notification: ' . $e->getMessage()]);
} finally {
    if (isset($stmt)) {
        $stmt->close();
    }
    $conn->close();
}
?>
