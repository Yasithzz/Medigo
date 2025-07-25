<?php
// filepath: c:\Users\User\Desktop\Medigo\project\Medigo\backend\api\Home\productView.php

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