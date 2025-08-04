<?php

// Add CORS headers for React frontend
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../controllers/ProductController.php';

$controller = new ProductController($conn);

// Handle different actions based on query parameters
if (isset($_GET['action'])) {
    switch ($_GET['action']) {
        case 'getById':
            $controller->getProductById();
            break;
        case 'getByCategory':
            if (!isset($_GET['category']) || empty($_GET['category'])) {
                http_response_code(400);
                echo json_encode([
                    'status' => 'error',
                    'message' => 'Category parameter is required'
                ]);
                exit; // <-- This is the correct way to stop further execution
            }
            $controller->getProductsByCategory();
            break;
        case 'search':
            $controller->searchProducts();
            break;
        default:
            $controller->getAllProducts();
            break;
    }
} else {
    // Default action - get all products
    $controller->getAllProducts();
}

$conn->close();
?>