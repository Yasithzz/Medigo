<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");
header("Access-Control-Allow-Methods: POST,GET, OPTIONS");

// Instead of DB, just echo back user info from POST body (simulate login session)
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $raw = file_get_contents("php://input");
    $data = json_decode($raw, true);
    if (!empty($data['name']) && !empty($data['email']) && !empty($data['role'])) {
        http_response_code(200);
        echo json_encode([
            'status' => 'success',
            'name' => $data['name'],
            'email' => $data['email'],
            'role' => $data['role']
        ], JSON_UNESCAPED_UNICODE);
    } else {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'User data required'], JSON_UNESCAPED_UNICODE);
    }
} else {
    http_response_code(405);
    echo json_encode(['status' => 'error', 'message' => 'Method not allowed'], JSON_UNESCAPED_UNICODE);
}
