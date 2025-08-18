<?php

// Add detailed debugging
error_reporting(E_ALL);
ini_set('display_errors', 1);

date_default_timezone_set('Asia/Colombo');

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Log the request method for debugging
error_log("Request method: " . $_SERVER['REQUEST_METHOD']);
error_log("Request URI: " . $_SERVER['REQUEST_URI']);

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    error_log("OPTIONS request handled");
    exit(0);
}

// Check if it's POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    error_log("Non-POST request received: " . $_SERVER['REQUEST_METHOD']);
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'message' => 'Method not allowed. Expected POST, got ' . $_SERVER['REQUEST_METHOD'],
        'debug' => [
            'method' => $_SERVER['REQUEST_METHOD'],
            'uri' => $_SERVER['REQUEST_URI'],
            'headers' => getallheaders()
        ]
    ]);
    exit;
}

require_once '../config/db.php';
require_once '../config/email.php';

try {
    // Get and log raw input
    $raw_input = file_get_contents('php://input');
    error_log("Raw input: " . $raw_input);
    
    $input = json_decode($raw_input, true);
    error_log("Decoded input: " . print_r($input, true));
    
    if (!$input || empty($input['email'])) {
        throw new Exception('Email is required');
    }

    $email = trim(strtolower($input['email']));
    error_log("Processing email: " . $email);

    // Validate email format
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        throw new Exception('Invalid email format');
    }

    // Check if user exists
    $stmt = $conn->prepare("SELECT user_id, name FROM user WHERE LOWER(email) = ?");
    $stmt->bind_param("s", $email);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows === 0) {
        throw new Exception('No account found with this email address');
    }

    $user = $result->fetch_assoc();
    $user_id = $user['user_id'];
    $user_name = $user['name'];

    error_log("User found: ID=$user_id, Name=$user_name");

    // Generate verification code
    $verification_code = sprintf("%06d", mt_rand(100000, 999999));
    $expires_at = date('Y-m-d H:i:s', strtotime('+15 minutes'));

    error_log("Generated code: $verification_code");

    // Create password_reset_tokens table if it doesn't exist
    $tableCheck = $conn->query("SHOW TABLES LIKE 'password_reset_tokens'");
    if ($tableCheck->num_rows == 0) {
        $createTable = "CREATE TABLE password_reset_tokens (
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
        if (!$conn->query($createTable)) {
            throw new Exception('Failed to create tokens table: ' . $conn->error);
        }
        error_log("Created password_reset_tokens table");
    }

    // Delete any existing tokens for this user
    $deleteStmt = $conn->prepare("DELETE FROM password_reset_tokens WHERE user_id = ?");
    $deleteStmt->bind_param("i", $user_id);
    $deleteStmt->execute();

    // Insert new token
    $insertStmt = $conn->prepare("INSERT INTO password_reset_tokens (user_id, email, verification_code, expires_at) VALUES (?, ?, ?, ?)");
    $insertStmt->bind_param("isss", $user_id, $email, $verification_code, $expires_at);
    
    if (!$insertStmt->execute()) {
        throw new Exception('Failed to generate verification code: ' . $insertStmt->error);
    }

    error_log("Token inserted successfully");

    // Prepare email
    $subject = "Password Reset Verification - Medigo";
    $message = "
    <html>
    <head>
        <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #1976d2; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { padding: 30px; background: #f9f9fa; }
            .code { background: #1976d2; color: white; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; border-radius: 8px; margin: 20px 0; letter-spacing: 8px; }
            .footer { background: #eee; padding: 15px; text-align: center; color: #666; border-radius: 0 0 8px 8px; }
        </style>
    </head>
    <body>
        <div class='container'>
            <div class='header'>
                <h1>🔐 Password Reset Request</h1>
            </div>
            <div class='content'>
                <h2>Hello $user_name,</h2>
                <p>You requested to reset your password. Use this verification code to proceed:</p>
                <div class='code'>$verification_code</div>
                <p><strong>This code expires in 15 minutes.</strong></p>
                <p>If you didn't request this password reset, please ignore this email.</p>
            </div>
            <div class='footer'>
                <p>MEDIgo Healthcare Management System</p>
            </div>
        </div>
    </body>
    </html>
    ";

    // Check if sendEmail function exists
    if (!function_exists('sendEmail')) {
        throw new Exception('Email function not available. Please check email configuration.');
    }

    // Send email
    error_log("Attempting to send email to: $email");
    if (sendEmail($email, $subject, $message)) {
        error_log("Email sent successfully to: $email");
        echo json_encode([
            'success' => true,
            'message' => 'Verification code sent to your email address',
            'debug' => [
                'email' => $email,
                'code' => $verification_code, // Remove this in production
                'user_id' => $user_id
            ]
        ]);
    } else {
        error_log("Failed to send email to: $email");
        throw new Exception('Failed to send verification email. Please check email configuration.');
    }

} catch (Exception $e) {
    error_log("Password reset request error: " . $e->getMessage());
    
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage(),
        'debug' => [
            'method' => $_SERVER['REQUEST_METHOD'],
            'input_received' => isset($raw_input) ? $raw_input : 'No input',
            'error_location' => $e->getFile() . ':' . $e->getLine()
        ]
    ]);
}

$conn->close();
?>