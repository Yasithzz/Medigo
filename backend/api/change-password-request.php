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
require_once '../config/email_config_phpmailer.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!$input || empty($input['email'])) {
            throw new Exception('Email is required');
        }

        $email = trim(strtolower($input['email']));

        $stmt = $conn->prepare("SELECT user_id, name FROM user WHERE LOWER(email) = ?");
        $stmt->bind_param("s", $email);
        $stmt->execute();
        $result = $stmt->get_result();

        if ($result->num_rows === 0) {
            throw new Exception('User not found');
        }

        $user = $result->fetch_assoc();
        $user_id = $user['user_id'];
        $user_name = $user['name'];

        
        $verification_code = sprintf("%06d", mt_rand(100000, 999999));
        $expires_at = date('Y-m-d H:i:s', strtotime('+15 minutes'));

        $tableCheck = $conn->query("SHOW TABLES LIKE 'password_change_tokens'");
        if ($tableCheck->num_rows == 0) {
            $createTable = "CREATE TABLE password_change_tokens (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                email VARCHAR(255) NOT NULL,
                verification_code VARCHAR(6) NOT NULL,
                expires_at DATETIME NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX idx_user_id (user_id),
                INDEX idx_code (verification_code),
                INDEX idx_expires_at (expires_at),
                FOREIGN KEY (user_id) REFERENCES user(user_id) ON DELETE CASCADE
            )";
            $conn->query($createTable);
        }

        $deleteStmt = $conn->prepare("DELETE FROM password_change_tokens WHERE user_id = ?");
        $deleteStmt->bind_param("i", $user_id);
        $deleteStmt->execute();

       
        $insertStmt = $conn->prepare("INSERT INTO password_change_tokens (user_id, email, verification_code, expires_at) VALUES (?, ?, ?, ?)");
        $insertStmt->bind_param("isss", $user_id, $email, $verification_code, $expires_at);
        
        if (!$insertStmt->execute()) {
            throw new Exception('Failed to generate verification code');
        }

        
        $subject = "Password Change Verification - Medigo";
        $body = "
        <html>
        <head>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: #1976d2; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
                .content { padding: 30px; background: #f9f9fa; }
                .code { background: #1976d2; color: white; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; border-radius: 8px; margin: 20px 0; letter-spacing: 8px; }
            </style>
        </head>
        <body>
            <div class='container'>
                <div class='header'>
                    <h1>🔐 Password Change Verification</h1>
                </div>
                <div class='content'>
                    <h2>Hello $user_name,</h2>
                    <p>You requested to change your password. Use this verification code:</p>
                    <div class='code'>$verification_code</div>
                    <p><strong>This code expires in 15 minutes.</strong></p>
                </div>
            </div>
        </body>
        </html>
        ";

        if (function_exists('sendEmailPHPMailer')) {
            sendEmailPHPMailer($email, $user_name, $subject, $body);
        }

        error_log("Password change verification code for $email: $verification_code");

        echo json_encode([
            'success' => true,
            'message' => 'Verification code sent successfully',
            'code' => $verification_code 
        ]);

    } catch (Exception $e) {
        error_log("Password change request error: " . $e->getMessage());
        
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'message' => $e->getMessage()
        ]);
    }
}

$conn->close();
?>