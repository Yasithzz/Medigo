<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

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

$stmt = $conn->prepare("UPDATE notification SET is_read = 1 WHERE user_id = ?");
$stmt->bind_param('i', $user_id);
if ($stmt->execute()) {
    echo json_encode(['status' => 'success', 'message' => 'All notifications marked as read.']);
} else {
    echo json_encode(['status' => 'error', 'message' => 'Failed to mark notifications as read.']);
}
$stmt->close();
$conn->close();
?>
