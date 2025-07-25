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
        
        if (!$input) {
            throw new Exception('Invalid JSON data');
        }

        if (empty($input['email']) || empty($input['code']) || empty($input['current_password']) || empty($input['new_password'])) {
            throw new Exception('All fields are required');
        }

        $email = trim(strtolower($input['email']));
        $code = trim($input['code']);
        $current_password = trim($input['current_password']);
        $new_password = trim($input['new_password']);

        if (strlen($new_password) < 8) {
            throw new Exception('New password must be at least 8 characters long');
        }

        $stmt = $conn->prepare("SELECT user_id FROM password_change_tokens WHERE LOWER(email) = ? AND verification_code = ? AND expires_at > NOW()");
        $stmt->bind_param("ss", $email, $code);
        $stmt->execute();
        $result = $stmt->get_result();

        if ($result->num_rows === 0) {
            throw new Exception('Invalid or expired verification code');
        }

        $tokenData = $result->fetch_assoc();
        $user_id = $tokenData['user_id'];

        $userStmt = $conn->prepare("SELECT password FROM user WHERE user_id = ? AND LOWER(email) = ?");
        $userStmt->bind_param("is", $user_id, $email);
        $userStmt->execute();
        $userResult = $userStmt->get_result();

        if ($userResult->num_rows === 0) {
            throw new Exception('User not found');
        }

        $userData = $userResult->fetch_assoc();
        $stored_password_hash = $userData['password'];

        if (!password_verify($current_password, $stored_password_hash)) {
            throw new Exception('Current password is incorrect');
        }

        $new_password_hash = password_hash($new_password, PASSWORD_DEFAULT);

        $conn->begin_transaction();

        try {
            $updateStmt = $conn->prepare("UPDATE user SET password = ? WHERE user_id = ?");
            $updateStmt->bind_param("si", $new_password_hash, $user_id);
            
            if (!$updateStmt->execute()) {
                throw new Exception('Failed to update password');
            }

            $deleteStmt = $conn->prepare("DELETE FROM password_change_tokens WHERE user_id = ? AND verification_code = ?");
            $deleteStmt->bind_param("is", $user_id, $code);
            $deleteStmt->execute();

             
            $conn->commit();

            error_log("Password updated successfully for user ID: $user_id, email: $email");

            echo json_encode([
                'success' => true,
                'message' => 'Password updated successfully'
            ]);

        } catch (Exception $e) {
            $conn->rollback();
            throw $e;
        }

    } catch (Exception $e) {
        error_log("Password update error: " . $e->getMessage());
        
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'message' => $e->getMessage()
        ]);
    }
}

$conn->close();
?>