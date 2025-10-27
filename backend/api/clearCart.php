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

$data = json_decode(file_get_contents("php://input"), true);
$user_id = isset($data['user_id']) ? intval($data['user_id']) : 0;

if (!$user_id) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid user ID.']);
    exit;
}

// Delete all cart items for this user
$stmt = $conn->prepare("DELETE FROM cart_item WHERE cart_id = (SELECT cart_id FROM cart WHERE user_id = ?)");
$stmt->bind_param('i', $user_id);
if ($stmt->execute()) {
    echo json_encode(['status' => 'success', 'message' => 'Cart cleared.']);
} else {
    echo json_encode(['status' => 'error', 'message' => 'Failed to clear cart.', 'mysql_error' => $stmt->error]);
}
$stmt->close();
$conn->close();
?>
