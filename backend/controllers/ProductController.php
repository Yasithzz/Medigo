<?php
// filepath: c:\Users\User\Desktop\Medigo\project\Medigo\backend\controllers\ProductController.php

require_once __DIR__ . '/BaseController.php';
require_once __DIR__ . '/../models/Product.php';

class ProductController extends BaseController {
    private $product;
    
    public function __construct($connection) {
        parent::__construct($connection);
        $this->product = new Product($connection);
    }
    
    public function getAllProducts() {
        $result = $this->product->getAllProducts();
        
        if ($result['success']) {
            $this->sendResponse([
                'status' => 'success',
                'products' => $result['products'],
                'count' => $result['count']
            ], 200);
        } else {
            $this->sendResponse([
                'status' => 'error',
                'message' => $result['message']
            ], 500);
        }
    }
    
    public function getProductById() {
        if (!isset($_GET['id'])) {
            $this->sendError('Product ID is required', 400);
        }
        
        $product_id = intval($_GET['id']);
        $result = $this->product->getProductById($product_id);
        
        if ($result['success']) {
            $this->sendResponse([
                'status' => 'success',
                'product' => $result['product']
            ], 200);
        } else {
            $this->sendResponse([
                'status' => 'error',
                'message' => $result['message']
            ], 404);
        }
    }
    
    public function getProductsByCategory() {
        if (!isset($_GET['category'])) {
            $this->sendError('Category is required', 400);
        }
        
        $category = trim($_GET['category']);
        $result = $this->product->getProductsByCategory($category);
        
        if ($result['success']) {
            $this->sendResponse([
                'status' => 'success',
                'products' => $result['products'],
                'count' => $result['count']
            ], 200);
        } else {
            $this->sendResponse([
                'status' => 'error',
                'message' => $result['message']
            ], 500);
        }
    }
    
    public function searchProducts() {
        if (!isset($_GET['search'])) {
            $this->sendError('Search term is required', 400);
        }
        
        $searchTerm = trim($_GET['search']);
        $result = $this->product->searchProducts($searchTerm);
        
        if ($result['success']) {
            $this->sendResponse([
                'status' => 'success',
                'products' => $result['products'],
                'count' => $result['count']
            ], 200);
        } else {
            $this->sendResponse([
                'status' => 'error',
                'message' => $result['message']
            ], 500);
        }
    }
}
?>