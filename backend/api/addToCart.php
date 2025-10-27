<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once '../config/db.php';

$data = json_decode(file_get_contents("php://input"), true);
$user_id = isset($data['user_id']) ? intval($data['user_id']) : 0;
$product_id = isset($data['product_id']) ? intval($data['product_id']) : 0;
$quantity = isset($data['quantity']) ? intval($data['quantity']) : 1;

if (!$user_id || !$product_id || $quantity < 1) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid input.']);
    exit;
}

// $conn is defined in db.php

// Check if user already has an active cart
$cart_id = null;
$stmt = $conn->prepare("SELECT cart_id FROM cart WHERE user_id = ? ORDER BY created_date DESC LIMIT 1");
$stmt->bind_param('i', $user_id);
$stmt->execute();
$result = $stmt->get_result();
$cart_row = $result->fetch_assoc();
$stmt->close();

// If no cart exists, create a new one
if (!$cart_row) {
    $stmt = $conn->prepare("INSERT INTO cart (user_id, created_date) VALUES (?, CURDATE())");
    $stmt->bind_param('i', $user_id);
    if (!$stmt->execute()) {
        echo json_encode([
            'status' => 'error', 
            'message' => 'Failed to create cart.',
            'error' => $stmt->error
        ]);
        $stmt->close();
        $conn->close();
        exit;
    }
    $cart_id = $stmt->insert_id;
    $stmt->close();
} else {
    $cart_id = $cart_row['cart_id'];
}


try {
    // Check if product already exists in cart
    $stmt = $conn->prepare("SELECT cart_item_id, quantity FROM cart_item WHERE cart_id = ? AND p_id = ?");
    if (!$stmt) {
        throw new Exception("Failed to prepare statement: " . $conn->error);
    }
    $stmt->bind_param('ii', $cart_id, $product_id);
    if (!$stmt->execute()) {
        throw new Exception("Failed to execute statement: " . $stmt->error);
    }
    $result = $stmt->get_result();
    $existing_item = $result->fetch_assoc();
    $stmt->close();

    if ($existing_item) {
        // Product exists, update quantity
        $new_quantity = $existing_item['quantity'] + $quantity;
        
        // First check if the product has enough stock
        $stmt = $conn->prepare("SELECT stock_quantity FROM product WHERE p_id = ?");
        $stmt->bind_param('i', $product_id);
        $stmt->execute();
        $product_result = $stmt->get_result();
        $product = $product_result->fetch_assoc();
        $stmt->close();

        if ($new_quantity > $product['stock_quantity']) {
            throw new Exception("Not enough stock available. Only " . $product['stock_quantity'] . " items remaining.");
        }

        $stmt = $conn->prepare("UPDATE cart_item SET quantity = ? WHERE cart_item_id = ?");
        if (!$stmt) {
            throw new Exception("Failed to prepare update statement: " . $conn->error);
        }
        $stmt->bind_param('ii', $new_quantity, $existing_item['cart_item_id']);
        if (!$stmt->execute()) {
            throw new Exception("Failed to update quantity: " . $stmt->error);
        }
        $stmt->close();
        echo json_encode(['status' => 'success', 'message' => 'Product quantity updated in cart.']);
    } else {
        // Check product stock before adding
        $stmt = $conn->prepare("SELECT stock_quantity FROM product WHERE p_id = ?");
        $stmt->bind_param('i', $product_id);
        $stmt->execute();
        $product_result = $stmt->get_result();
        $product = $product_result->fetch_assoc();
        $stmt->close();

        if ($quantity > $product['stock_quantity']) {
            throw new Exception("Not enough stock available. Only " . $product['stock_quantity'] . " items remaining.");
        }

        // Product not in cart, insert new row
        $stmt = $conn->prepare("INSERT INTO cart_item (cart_id, p_id, quantity) VALUES (?, ?, ?)");
        if (!$stmt) {
            throw new Exception("Failed to prepare insert statement: " . $conn->error);
        }
        $stmt->bind_param('iii', $cart_id, $product_id, $quantity);
        if (!$stmt->execute()) {
            throw new Exception("Failed to add item to cart: " . $stmt->error);
        }
        $stmt->close();
        echo json_encode(['status' => 'success', 'message' => 'Product added to cart.']);
    }
} catch (Exception $e) {
    echo json_encode([
        'status' => 'error',
        'message' => $e->getMessage()
    ]);
}
$conn->close();
?>
