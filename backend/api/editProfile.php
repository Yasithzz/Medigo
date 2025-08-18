<?php
// filepath: c:\Users\User\Desktop\Medigo\project\Medigo\backend\api\editProfile.php

// Enable error reporting for debugging
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Enable CORS
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json');

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

// Include required files
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../controllers/UserController.php';

// Log the request for debugging
error_log("editProfile.php - Request Method: " . $_SERVER['REQUEST_METHOD']);
error_log("editProfile.php - Request URI: " . $_SERVER['REQUEST_URI']);
error_log("editProfile.php - GET data: " . json_encode($_GET));

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = file_get_contents('php://input');
    error_log("editProfile.php - POST data: " . $input);
}

try {
    // Check if database connection exists
    if (!isset($conn) || $conn->connect_error) {
        throw new Exception("Database connection failed: " . (isset($conn) ? $conn->connect_error : "Connection not established"));
    }

    $controller = new UserController($conn);

    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        // Handle GET request - fetch user profile
        if (!isset($_GET['user_id']) || empty($_GET['user_id'])) {
            http_response_code(400);
            echo json_encode([
                'success' => false, 
                'message' => 'User ID is required as a query parameter'
            ]);
            exit;
        }

        $userId = intval($_GET['user_id']);
        error_log("editProfile.php - Fetching profile for user ID: " . $userId);
        
        $controller->getProfile();
        
    } else if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        // Handle POST request - update user profile
        $input = file_get_contents('php://input');
        
        if (empty($input)) {
            http_response_code(400);
            echo json_encode([
                'success' => false, 
                'message' => 'No data received in request body'
            ]);
            exit;
        }

        $data = json_decode($input, true);
        
        if (json_last_error() !== JSON_ERROR_NONE) {
            http_response_code(400);
            echo json_encode([
                'success' => false, 
                'message' => 'Invalid JSON format: ' . json_last_error_msg()
            ]);
            exit;
        }

        if (!isset($data['user_id']) || empty($data['user_id'])) {
            http_response_code(400);
            echo json_encode([
                'success' => false, 
                'message' => 'User ID is required in request data'
            ]);
            exit;
        }

        error_log("editProfile.php - Updating profile for user ID: " . $data['user_id']);
        error_log("editProfile.php - Update data: " . json_encode($data));
        
        $controller->updateProfile();
        
    } else {
        // Handle unsupported methods
        http_response_code(405);
        echo json_encode([
            'success' => false, 
            'message' => 'Method not allowed. Only GET and POST are supported.'
        ]);
    }

} catch (Exception $e) {
    error_log("editProfile.php - Exception: " . $e->getMessage());
    error_log("editProfile.php - Stack trace: " . $e->getTraceAsString());
    
    http_response_code(500);
    echo json_encode([
        'success' => false, 
        'message' => 'Server error: ' . $e->getMessage(),
        'error_details' => [
            'file' => $e->getFile(),
            'line' => $e->getLine(),
            'trace' => $e->getTraceAsString()
        ]
    ]);
} finally {
    // Close database connection if it exists
    if (isset($conn) && $conn instanceof mysqli) {
        $conn->close();
    }
}
?>