<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once "../config/db.php";

// Get JSON input
$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data['user_id']) || !isset($data['current_password']) || !isset($data['new_password'])) {
    echo json_encode([
        'success' => false,
        'message' => 'Missing required fields'
    ]);
    exit;
}

$userId = mysqli_real_escape_string($conn, $data['user_id']);
$currentPassword = $data['current_password'];
$newPassword = $data['new_password'];

// First verify the current password
$stmt = $conn->prepare("SELECT password FROM user WHERE user_id = ?");
$stmt->bind_param("s", $userId);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    echo json_encode([
        'success' => false,
        'message' => 'User not found'
    ]);
    exit;
}

$user = $result->fetch_assoc();

// Verify current password
if (!password_verify($currentPassword, $user['password'])) {
    echo json_encode([
        'success' => false,
        'message' => 'Current password is incorrect'
    ]);
    exit;
}

// Hash the new password
$hashedPassword = password_hash($newPassword, PASSWORD_DEFAULT);

// Update the password
$updateStmt = $conn->prepare("UPDATE user SET password = ? WHERE user_id = ?");
$updateStmt->bind_param("ss", $hashedPassword, $userId);

if ($updateStmt->execute()) {
    echo json_encode([
        'success' => true,
        'message' => 'Password updated successfully'
    ]);
} else {
    echo json_encode([
        'success' => false,
        'message' => 'Failed to update password'
    ]);
}

$stmt->close();
$updateStmt->close();
$conn->close();
?>
