<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");
header("Access-Control-Allow-Methods: POST,GET, OPTIONS");

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/../../config/db.php';

$raw = file_get_contents("php://input");
$data = json_decode($raw, true);

if (!empty($data['email']) && !empty($data['password'])) {
    $email = trim($data['email']);
    $password = trim($data['password']);
    error_log('[LOGIN DEBUG] Input email: ' . $email);
    error_log('[LOGIN DEBUG] Input password: ' . $password);

    $stmt = $conn->prepare("SELECT user_id, name, email, password, role FROM user WHERE email = ? LIMIT 1");
    $stmt->bind_param("s", $email);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($row = $result->fetch_assoc()) {
        $db_hash = $row['password'];
        error_log('[LOGIN DEBUG] DB hash: ' . $db_hash);
        $verify = password_verify($password, $db_hash);
        error_log('[LOGIN DEBUG] password_verify result: ' . ($verify ? 'true' : 'false'));
        if ($verify) {
            $role = $row['role'];
            // Generate a simple login token (for demo, not secure for production)
            $login_token = hash('sha256', $row['email'] . $row['user_id'] . time());
            // Optionally, you could store this token in a session or DB for real auth
            $response = [
                'message' => 'Login successful',
                'status' => 'success',
                'role' => $role,
                'user_id' => $row['user_id'],
                'name' => $row['name'],
                'email' => $row['email'],
                'login_token' => $login_token,
                'showAdminDashboard' => ($role === 'super_admin')
            ];
            echo json_encode($response);
        } else {
            error_log('[LOGIN DEBUG] password_verify failed. Input password: ' . $password . ' | DB hash: ' . $db_hash);
            http_response_code(401);
            echo json_encode(['message' => 'Invalid password', 'status' => 'error']);
        }
    } else {
        error_log('[LOGIN DEBUG] User not found for email: ' . $email);
        http_response_code(404);
        echo json_encode(['message' => 'User not found', 'status' => 'error']);
    }
    $stmt->close();
} else {
    error_log('[LOGIN DEBUG] Email and password required');
    http_response_code(400);
    echo json_encode(['message' => 'Email and password required', 'status' => 'error']);
}

$conn->close();
?>
