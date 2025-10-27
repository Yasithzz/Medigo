<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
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

$stmt = $conn->prepare("SELECT notification_id, message, sent_date, is_read FROM notification WHERE user_id = ? ORDER BY notification_id DESC");
$stmt->bind_param('i', $user_id);
$stmt->execute();
$result = $stmt->get_result();
$notifications = [];
$unreadCount = 0;
while ($row = $result->fetch_assoc()) {
    if (isset($row['is_read']) && $row['is_read'] == 0) $unreadCount++;
    $notifications[] = $row;
}
$stmt->close();
$conn->close();

echo json_encode(['status' => 'success', 'notifications' => $notifications, 'unreadCount' => $unreadCount]);
?>
