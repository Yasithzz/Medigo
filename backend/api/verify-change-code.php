<?php
date_default_timezone_set('Asia/Colombo');


header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once '../config/db.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!$input || empty($input['email']) || empty($input['code'])) {
            throw new Exception('Email and verification code are required');
        }

        $email = trim(strtolower($input['email']));
        $code = trim($input['code']);

        if (!preg_match('/^\d{6}$/', $code)) {
            throw new Exception('Invalid verification code format');
        }

        $stmt = $conn->prepare("SELECT user_id FROM password_change_tokens WHERE LOWER(email) = ? AND verification_code = ? AND expires_at > NOW()");
        $stmt->bind_param("ss", $email, $code);
        $stmt->execute();
        $result = $stmt->get_result();

        if ($result->num_rows === 0) {
            throw new Exception('Invalid or expired verification code');
        }

        error_log("Verification code validated successfully for email: $email");

        echo json_encode([
            'success' => true,
            'message' => 'Verification code is valid'
        ]);

    } catch (Exception $e) {
        error_log("Verification code error: " . $e->getMessage());
        
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'message' => $e->getMessage()
        ]);
    }
}

$conn->close();
?>