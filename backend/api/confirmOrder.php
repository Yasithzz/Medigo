<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once '../config/db.php';

// Get input
$input = json_decode(file_get_contents('php://input'), true);
$user_id = intval($input['user_id'] ?? 0);
$payment_method = $input['payment_method'] ?? '';
$payment_status = $input['payment_status'] ?? 'pending';
$amount = floatval($input['amount'] ?? 0);
$card_number = $input['card_number'] ?? '';
$cardholder_name = $input['cardholder_name'] ?? '';

if ($user_id <= 0) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid user ID.']);
    exit;
}

// Start transaction
$conn->autocommit(FALSE);

try {
    // Get cart
    $sql = "SELECT cart_id FROM cart WHERE user_id = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param('i', $user_id);
    $stmt->execute();
    $stmt->bind_result($cart_id);
    if (!$stmt->fetch()) {
        echo json_encode(['status' => 'error', 'message' => 'Cart not found.']);
        $stmt->close();
        $conn->rollback();
        $conn->close();
        exit;
    }
    $stmt->close();

    // Get cart items
    $sql = "SELECT ci.p_id, ci.quantity, p.stock_quantity, p.name, p.price FROM cart_item ci JOIN product p ON ci.p_id = p.p_id WHERE ci.cart_id = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param('i', $cart_id);
    $stmt->execute();
    $result = $stmt->get_result();
    $items = [];
    $out_of_stock = [];
    $total_amount = 0;
    while ($row = $result->fetch_assoc()) {
        if ($row['quantity'] > $row['stock_quantity']) {
            $out_of_stock[] = $row['name'];
        }
        $total_amount += $row['price'] * $row['quantity'];
        $items[] = $row;
    }
    $stmt->close();

    if (count($out_of_stock) > 0) {
        // Send notification for out of stock
        $message = "Order failed. Out of stock: " . implode(', ', $out_of_stock);
        $stmt = $conn->prepare("INSERT INTO notification (user_id, message, sent_date) VALUES (?, ?, CURDATE())");
        $stmt->bind_param('is', $user_id, $message);
        $stmt->execute();
        $stmt->close();
        echo json_encode(['status' => 'error', 'message' => $message]);
        $conn->rollback();
        $conn->close();
        exit;
    }

    // Save order
    $stmt = $conn->prepare("INSERT INTO `orders` (user_id, created_at, status, total_amount) VALUES (?, NOW(), 'pending', ?)");
    $stmt->bind_param('id', $user_id, $total_amount);
    if (!$stmt->execute()) {
        echo json_encode(['status' => 'error', 'message' => 'Failed to save order: ' . $stmt->error]);
        $stmt->close();
        $conn->rollback();
        $conn->close();
        exit;
    }
    $order_id = $conn->insert_id;
    $stmt->close();

    // Save order items and decrease stock
    foreach ($items as $item) {
        // Save order item
        $stmt = $conn->prepare("INSERT INTO order_item (order_id, p_id, quantity, price) VALUES (?, ?, ?, ?)");
        $stmt->bind_param('iiid', $order_id, $item['p_id'], $item['quantity'], $item['price']);
        if (!$stmt->execute()) {
            echo json_encode(['status' => 'error', 'message' => 'Failed to save order items: ' . $stmt->error]);
            $stmt->close();
            $conn->rollback();
            $conn->close();
            exit;
        }
        $stmt->close();

        // Decrease stock
        $stmt = $conn->prepare("UPDATE product SET stock_quantity = stock_quantity - ? WHERE p_id = ?");
        $stmt->bind_param('ii', $item['quantity'], $item['p_id']);
        $stmt->execute();
        $stmt->close();
    }

    // Save payment record
    if ($payment_status === 'paid') {
        // Mask card number for security (show only last 4 digits)
        $masked_card = '**** **** **** ' . substr($card_number, -4);
        
        $stmt = $conn->prepare("INSERT INTO payment (order_id, amount, payment_date, payment_status) VALUES (?, ?, NOW(), 'paid')");
        $stmt->bind_param('id', $order_id, $amount);
        if (!$stmt->execute()) {
            echo json_encode(['status' => 'error', 'message' => 'Failed to save payment record: ' . $stmt->error]);
            $stmt->close();
            $conn->rollback();
            $conn->close();
            exit;
        }
        $payment_id = $conn->insert_id;
        $stmt->close();
    }

    // Clear cart items
    $stmt = $conn->prepare("DELETE FROM cart_item WHERE cart_id = ?");
    $stmt->bind_param('i', $cart_id);
    $stmt->execute();
    $stmt->close();

    // Delete cart
    $stmt = $conn->prepare("DELETE FROM cart WHERE cart_id = ?");
    $stmt->bind_param('i', $cart_id);
    $stmt->execute();
    $stmt->close();

    // Get customer name
    $stmt = $conn->prepare("SELECT name FROM user WHERE user_id = ?");
    $stmt->bind_param('i', $user_id);
    $stmt->execute();
    $stmt->bind_result($customer_name);
    $stmt->fetch();
    $stmt->close();

    // Send notification to customer
    $customer_message = "Order #" . $order_id . " has been placed successfully and is now pending.";
    if ($payment_status === 'paid') {
        $customer_message = "Payment successful! Order #" . $order_id . " has been confirmed and is now pending processing.";
    }
    $stmt = $conn->prepare("INSERT INTO notification (user_id, message, sent_date, is_read) VALUES (?, ?, NOW(), 0)");
    $stmt->bind_param('is', $user_id, $customer_message);
    $stmt->execute();
    $stmt->close();

    // Send notification to Order Manager
    $manager_message = "New order #" . $order_id . " placed by " . $customer_name . " requires confirmation.";
    if ($payment_status === 'paid') {
        $manager_message = "New paid order #" . $order_id . " from " . $customer_name . " (Amount: Rs. " . number_format($amount, 2) . ") requires confirmation.";
    }
    $stmt = $conn->prepare("INSERT INTO notification (user_id, message, sent_date, is_read) 
                           SELECT user_id, ?, NOW(), 0 
                           FROM user 
                           WHERE role = 'order_manager'");
    $stmt->bind_param('s', $manager_message);
    $stmt->execute();
    $stmt->close();

    // Commit transaction
    $conn->commit();
    $conn->autocommit(TRUE);
    $conn->close();

    $response_message = 'Order #' . $order_id . ' has been placed successfully and is now pending.';
    if ($payment_status === 'paid') {
        $response_message = 'Payment successful! Order #' . $order_id . ' has been confirmed and is now pending processing.';
    }

    echo json_encode([
        'status' => 'success', 
        'message' => $response_message,
        'order_id' => $order_id,
        'payment_id' => isset($payment_id) ? $payment_id : null,
        'total_amount' => $total_amount
    ]);

} catch (Exception $e) {
    $conn->rollback();
    $conn->autocommit(TRUE);
    echo json_encode(['status' => 'error', 'message' => 'Transaction failed: ' . $e->getMessage()]);
    $conn->close();
}
?>