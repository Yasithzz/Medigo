<?php
// filepath: d:\2.2\medigo2\backend\api\getFeedback.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit(0);
}

require_once '../config/db.php';

try {
    // Check if request method is GET
    if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
        throw new Exception('Invalid request method');
    }

    // Check if feedback table exists
    $check_table = "SHOW TABLES LIKE 'feedback'";
    $table_exists = $conn->query($check_table);
    
    if ($table_exists->num_rows == 0) {
        // Return empty array if table doesn't exist
        echo json_encode([
            'status' => 'success',
            'message' => 'No feedbacks found - table does not exist',
            'feedbacks' => []
        ]);
        exit;
    }

    // Get all feedbacks from the database
    $sql = "SELECT 
                feedback_id,
                customer_name,
                customer_email,
                phone_number,
                service_type,
                message,
                status,
                priority,
                created_at,
                updated_at
            FROM feedback 
            ORDER BY created_at DESC";

    $result = $conn->query($sql);

    if (!$result) {
        throw new Exception('Database query error: ' . $conn->error);
    }

    $feedbacks = [];

    while ($row = $result->fetch_assoc()) {
        // Format data for frontend display
        $feedbacks[] = [
            'id' => (int)$row['feedback_id'],
            'feedback_id' => (int)$row['feedback_id'],
            'customer_name' => $row['customer_name'],
            'email' => $row['customer_email'],
            'phone_number' => $row['phone_number'],
            'service_type' => $row['service_type'],
            'subject' => ucfirst(str_replace('_', ' ', $row['service_type'])) . ' Inquiry',
            'message' => $row['message'],
            'status' => $row['status'],
            'priority' => $row['priority'],
            'rating' => generateRatingFromStatus($row['status']),
            'created_at' => $row['created_at'],
            'updated_at' => $row['updated_at']
        ];
    }

    // Send success response
    echo json_encode([
        'status' => 'success',
        'message' => 'Feedbacks retrieved successfully',
        'feedbacks' => $feedbacks,
        'total' => count($feedbacks)
    ]);

} catch (Exception $e) {
    // Send error response
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => $e->getMessage(),
        'feedbacks' => []
    ]);
} catch (Error $e) {
    // Handle PHP errors
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'Server error: ' . $e->getMessage(),
        'feedbacks' => []
    ]);
}

// Helper function to generate rating based on status (for display purposes only)
function generateRatingFromStatus($status) {
    switch ($status) {
        case 'resolved':
            return 5; // Resolved feedback - 5 stars
        case 'in_progress':
            return 4; // Being handled - 4 stars
        case 'pending':
            return 3; // New feedback - 3 stars
        case 'closed':
            return 2; // Closed feedback - 2 stars
        default:
            return 3; // Default rating
    }
}

// Close database connection
if (isset($conn)) {
    $conn->close();
}
?>