<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/../../config/db.php';

// Get POST data (support both form-data and raw JSON)
$data = $_POST;
if (empty($data)) {
    $raw = file_get_contents("php://input");
    $json = json_decode($raw, true);
    if ($json) {
        $data = $json;
    }
}

if (
    !empty($data['name']) &&
    !empty($data['email']) &&
    !empty($data['password']) &&
    !empty($data['address'])
) {
    $name = $data['name'];
    $email = $data['email'];
    $rawPassword = isset($data['password']) ? trim($data['password']) : '';
    $password = password_hash($rawPassword, PASSWORD_DEFAULT);
    $address = $data['address'];
    $role = 'customer'; // Always set role to customer for signup

    // Check if email already exists
    $checkStmt = $conn->prepare("SELECT user_id FROM user WHERE email = ? LIMIT 1");
    $checkStmt->bind_param("s", $email);
    $checkStmt->execute();
    $checkStmt->store_result();
    if ($checkStmt->num_rows > 0) {
        http_response_code(409);
        echo json_encode(["message" => "Email already exists"]);
        $checkStmt->close();
        $conn->close();
        exit();
    }
    $checkStmt->close();

    $stmt = $conn->prepare("INSERT INTO user (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)");
    $stmt->bind_param("sssss", $name, $email, $password, $address, $role);

    if ($stmt->execute()) {
        http_response_code(201);
        echo json_encode(["message" => "User registered successfully"]);
    } else {
        http_response_code(500);
        echo json_encode([
            "message" => "Failed to register user",
            "error" => $stmt->error
        ]);
    }

    $stmt->close();
} else {
    http_response_code(400);
    echo json_encode(["message" => "Incomplete data"]);
}

$conn->close();
?>
