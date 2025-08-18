<?php

date_default_timezone_set('Asia/Colombo');

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle OPTIONS preflight request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once '../config/db.php';
require_once '../config/email.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!isset($input['email']) || !isset($input['code']) || !isset($input['newPassword'])) {
            echo json_encode(['success' => false, 'message' => 'Email, code, and new password are required']);
            exit;
        }
        
        $email = filter_var(trim($input['email']), FILTER_VALIDATE_EMAIL);
        $code = trim($input['code']);
        $newPassword = trim($input['newPassword']);
        
        if (!$email) {
            echo json_encode(['success' => false, 'message' => 'Invalid email format']);
            exit;
        }
        
        if (strlen($code) !== 6 || !ctype_digit($code)) {
            echo json_encode(['success' => false, 'message' => 'Invalid verification code format']);
            exit;
        }
        
        if (strlen($newPassword) < 8) {
            echo json_encode(['success' => false, 'message' => 'Password must be at least 8 characters long']);
            exit;
        }
        
        // Verify token is still valid
        $stmt = $conn->prepare("
            SELECT user_id FROM password_reset_tokens 
            WHERE LOWER(email) = ? AND verification_code = ? AND expires_at > NOW()
            ORDER BY created_at DESC
            LIMIT 1
        ");
        $email_lower = strtolower($email);
        $stmt->bind_param("ss", $email_lower, $code);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if ($result->num_rows === 0) {
            echo json_encode(['success' => false, 'message' => 'Invalid or expired verification code']);
            exit;
        }
        
        $tokenData = $result->fetch_assoc();
        $user_id = $tokenData['user_id'];
        
        // FIXED: Check if user exists in 'user' table (not 'users')
        $stmt = $conn->prepare("SELECT user_id, name FROM user WHERE LOWER(email) = ?");
        $stmt->bind_param("s", $email_lower);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if ($result->num_rows === 0) {
            echo json_encode(['success' => false, 'message' => 'User not found']);
            exit;
        }
        
        $user = $result->fetch_assoc();
        
        // Hash the new password
        $hashedPassword = password_hash($newPassword, PASSWORD_DEFAULT);
        
        // Start transaction
        $conn->begin_transaction();
        
        try {
            // FIXED: Update user password in 'user' table (not 'users')
            $stmt = $conn->prepare("UPDATE user SET password = ? WHERE LOWER(email) = ?");
            $stmt->bind_param("ss", $hashedPassword, $email_lower);
            
            if (!$stmt->execute()) {
                throw new Exception('Failed to update password');
            }
            
            // Delete the used token
            $stmt = $conn->prepare("DELETE FROM password_reset_tokens WHERE LOWER(email) = ?");
            $stmt->bind_param("s", $email_lower);
            $stmt->execute();
            
            // Commit transaction
            $conn->commit();
            
            // Send confirmation email
            $subject = "Password Reset Successful - Medigo";
            $confirmationMessage = "
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; margin: 0; padding: 0; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; background: #f9f9f9; }
                    .header { background: linear-gradient(135deg, #4caf50, #2e7d32); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                    .header h1 { margin: 0; font-size: 28px; }
                    .content { padding: 30px; background: white; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
                    .success-box { background: #e8f5e8; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #4caf50; }
                    .info-box { background: #e3f2fd; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #1976d2; }
                    .footer { text-align: center; color: #666; font-size: 14px; margin-top: 30px; padding: 20px; border-top: 1px solid #eee; }
                </style>
            </head>
            <body>
                <div class='container'>
                    <div class='header'>
                        <h1>✅ Password Reset Successful</h1>
                        <p>Medigo - Your Trusted Pharmacy Partner</p>
                    </div>
                    <div class='content'>
                        <h2>Hello {$user['name']},</h2>
                        
                        <div class='success-box'>
                            <strong>🎉 Great news!</strong> Your password has been successfully reset.
                        </div>
                        
                        <p>Your Medigo account password has been updated successfully. You can now log in with your new password.</p>
                        
                        <div class='info-box'>
                            <strong>📧 Account:</strong> {$email}<br>
                            <strong>🕒 Reset Time:</strong> " . date('Y-m-d H:i:s') . "
                        </div>
                        
                        <h3>What's next:</h3>
                        <ol>
                            <li>Visit the Medigo login page</li>
                            <li>Enter your email and new password</li>
                            <li>Access your account and continue shopping</li>
                        </ol>
                        
                        <div class='info-box'>
                            <strong>🛡️ Security Tips:</strong><br>
                            • Keep your password secure and don't share it<br>
                            • Consider using a password manager<br>
                            • If you notice any suspicious activity, contact us immediately
                        </div>
                        
                        <p>If you didn't perform this password reset, please contact our support team immediately.</p>
                        
                        <p>Thank you for using Medigo!</p>
                        <p><strong>The Medigo Support Team</strong></p>
                    </div>
                    <div class='footer'>
                        <p>© 2025 Medigo. All rights reserved.</p>
                        <p>This is an automated message, please do not reply to this email.</p>
                        <p>If you need help, contact us at support@medigo.com</p>
                    </div>
                </div>
            </body>
            </html>
            ";
            
            // Send confirmation email (don't fail if email fails)
            try {
                sendEmail($email, $subject, $confirmationMessage);
            } catch (Exception $e) {
                // Log email error but don't fail the password reset
                error_log("Email sending failed for password reset confirmation: " . $e->getMessage());
            }
            
            // Log the password reset
            error_log("Password reset successful for user: " . $email . " (ID: " . $user['user_id'] . ")");
            
            echo json_encode([
                'success' => true, 
                'message' => 'Password reset successfully',
                'username' => $user['name']
            ]);
            
        } catch (Exception $e) {
            // Rollback transaction
            $conn->rollback();
            throw $e;
        }
        
    } catch (Exception $e) {
        error_log("Reset password error: " . $e->getMessage());
        echo json_encode(['success' => false, 'message' => 'An error occurred: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
}

$conn->close();
?>