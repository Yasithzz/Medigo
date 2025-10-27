<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit(0);
}

require_once '../config/db.php';

try {
    // Check if request method is POST
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        throw new Exception('Invalid request method');
    }

    // Get JSON input
    $input = json_decode(file_get_contents('php://input'), true);
    
    // Check if JSON was parsed successfully
    if (json_last_error() !== JSON_ERROR_NONE) {
        throw new Exception('Invalid JSON data');
    }
    
    // Validate required fields
    if (empty($input['customer_name'])) {
        throw new Exception('Customer name is required');
    }
    
    if (empty($input['customer_email'])) {
        throw new Exception('Customer email is required');
    }
    
    if (empty($input['service_type'])) {
        throw new Exception('Service type is required');
    }
    
    if (empty($input['message'])) {
        throw new Exception('Message is required');
    }

    // Validate email format
    if (!filter_var($input['customer_email'], FILTER_VALIDATE_EMAIL)) {
        throw new Exception('Invalid email format');
    }

    // Validate service type
    $valid_services = ['products', 'orders', 'delivery', 'technical', 'general', 'other'];
    if (!in_array($input['service_type'], $valid_services)) {
        throw new Exception('Invalid service type');
    }

    // Prepare variables for binding (fix for bind_param reference issue)
    $customer_name = trim($input['customer_name']);
    $customer_email = trim($input['customer_email']);
    $phone_number = !empty($input['phone_number']) ? trim($input['phone_number']) : '';
    $service_type = $input['service_type'];
    $message = trim($input['message']);

    // Check if feedback table exists, if not create it
    $check_table = "SHOW TABLES LIKE 'feedback'";
    $table_exists = $conn->query($check_table);
    
    if ($table_exists->num_rows == 0) {
        // Create feedback table if it doesn't exist
        $create_table = "CREATE TABLE `feedback` (
            `feedback_id` int(11) NOT NULL AUTO_INCREMENT,
            `customer_name` varchar(100) NOT NULL,
            `customer_email` varchar(255) NOT NULL,
            `phone_number` varchar(20) DEFAULT NULL,
            `service_type` enum('products','orders','delivery','technical','general','other') NOT NULL,
            `message` text NOT NULL,
            `status` enum('pending','in_progress','resolved','closed') DEFAULT 'pending',
            `priority` enum('low','medium','high','urgent') DEFAULT 'medium',
            `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
            `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
            PRIMARY KEY (`feedback_id`),
            KEY `idx_email` (`customer_email`),
            KEY `idx_status` (`status`),
            KEY `idx_service_type` (`service_type`),
            KEY `idx_created_at` (`created_at`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci";
        
        if (!$conn->query($create_table)) {
            throw new Exception('Failed to create feedback table: ' . $conn->error);
        }
    }

    // Prepare SQL statement with proper null handling
    if (empty($phone_number)) {
        $sql = "INSERT INTO feedback (customer_name, customer_email, phone_number, service_type, message) 
                VALUES (?, ?, NULL, ?, ?)";
        $stmt = $conn->prepare($sql);
        
        if (!$stmt) {
            throw new Exception('Database prepare error: ' . $conn->error);
        }
        
        $stmt->bind_param('ssss', $customer_name, $customer_email, $service_type, $message);
    } else {
        $sql = "INSERT INTO feedback (customer_name, customer_email, phone_number, service_type, message) 
                VALUES (?, ?, ?, ?, ?)";
        $stmt = $conn->prepare($sql);
        
        if (!$stmt) {
            throw new Exception('Database prepare error: ' . $conn->error);
        }
        
        $stmt->bind_param('sssss', $customer_name, $customer_email, $phone_number, $service_type, $message);
    }
    
    // Execute the statement
    if (!$stmt->execute()) {
        throw new Exception('Database execution error: ' . $stmt->error);
    }
    
    $feedback_id = $conn->insert_id;
    
    // Close statement
    $stmt->close();
    
    // Send success response
    echo json_encode([
        'success' => true,
        'message' => 'Feedback submitted successfully',
        'feedback_id' => $feedback_id,
        'data' => [
            'customer_name' => $customer_name,
            'customer_email' => $customer_email,
            'service_type' => $service_type,
            'status' => 'pending',
            'created_at' => date('Y-m-d H:i:s')
        ]
    ]);

} catch (Exception $e) {
    // Send error response
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage(),
        'error_details' => [
            'file' => basename(__FILE__),
            'line' => __LINE__
        ]
    ]);
} catch (Error $e) {
    // Handle PHP errors
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Server error: ' . $e->getMessage(),
        'error_details' => [
            'file' => basename(__FILE__),
            'line' => __LINE__
        ]
    ]);
}

// Close database connection
if (isset($conn)) {
    $conn->close();
}
?>