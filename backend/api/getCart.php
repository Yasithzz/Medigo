<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once '../config/db.php';

$user_id = isset($_GET['user_id']) ? intval($_GET['user_id']) : 0;
if (!$user_id) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid user ID.']);
    exit;
}

// Get cart
$stmt = $conn->prepare("SELECT cart_id FROM cart WHERE user_id = ?");
$stmt->bind_param('i', $user_id);
$stmt->execute();
$stmt->bind_result($cart_id);
if (!$stmt->fetch()) {
    echo json_encode(['status' => 'success', 'cart' => null, 'items' => []]);
    $stmt->close();
    $conn->close();
    exit;
}
$stmt->close();

// Get cart items with product details
$sql = "SELECT ci.cart_item_id, ci.p_id, ci.quantity, p.name, p.price, p.image, p.category FROM cart_item ci JOIN product p ON ci.p_id = p.p_id WHERE ci.cart_id = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param('i', $cart_id);
$stmt->execute();
$result = $stmt->get_result();
$items = [];
while ($row = $result->fetch_assoc()) {
    $items[] = $row;
}
$stmt->close();
$conn->close();

echo json_encode(['status' => 'success', 'cart_id' => $cart_id, 'items' => $items]);
?>
