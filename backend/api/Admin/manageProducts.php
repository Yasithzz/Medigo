<?php
// filepath: c:\Users\User\Desktop\Medigo\project\Medigo\backend\api\Admin\manageProducts.php

// Add CORS headers for React frontend
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../controllers/ManageProductsController.php';

try {
    $controller = new ManageProductsController($conn);
    
    switch ($_SERVER['REQUEST_METHOD']) {
        case 'GET':
            $controller->getAllProducts();
            break;
            
        case 'POST':
            $controller->createProduct();
            break;
            
        case 'PUT':
            $controller->updateProduct();
            break;
            
        case 'DELETE':
            $controller->deleteProduct();
            break;
            
        default:
            http_response_code(405);
            echo json_encode([
                'status' => 'error',
                'message' => 'Method not allowed'
            ]);
            break;
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'Server error: ' . $e->getMessage()
    ]);
}

$conn->close();
?>