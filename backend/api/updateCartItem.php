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
$cart_item_id = isset($data['cart_item_id']) ? intval($data['cart_item_id']) : 0;
$quantity = isset($data['quantity']) ? intval($data['quantity']) : 1;

if (!$cart_item_id || $quantity < 1) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid input.']);
    exit;
}

$stmt = $conn->prepare("UPDATE cart_item SET quantity = ? WHERE cart_item_id = ?");
$stmt->bind_param('ii', $quantity, $cart_item_id);
if ($stmt->execute()) {
    echo json_encode(['status' => 'success', 'message' => 'Quantity updated.']);
} else {
    echo json_encode(['status' => 'error', 'message' => 'Failed to update quantity.', 'mysql_error' => $stmt->error]);
}
$stmt->close();
$conn->close();
?>
