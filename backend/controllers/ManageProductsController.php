<?php
require_once __DIR__ . '/BaseController.php';
require_once __DIR__ . '/../models/Product.php';

class ManageProductsController extends BaseController {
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
    
    public function createProduct() {
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!$input) {
            $this->sendError('Invalid JSON data', 400);
            return;
        }
        
        $required = ['name', 'trade_name', 'price', 'category', 'stock_quantity', 'minimum_quantity'];
        foreach ($required as $field) {
            if (!isset($input[$field]) || trim($input[$field]) === '') {
                $this->sendError("Field '$field' is required", 400);
                return;
            }
        }
        
        $this->product->name = trim($input['name']);
        $this->product->trade_name = trim($input['trade_name']);
        $this->product->price = floatval($input['price']);
        $this->product->category = trim($input['category']);
        $this->product->stock_quantity = intval($input['stock_quantity']);
        $this->product->minimum_quantity = intval($input['minimum_quantity']);
        $this->product->image = isset($input['image']) ? trim($input['image']) : '';
        
        $result = $this->product->createProduct();
        
        if ($result['success']) {
            $this->sendResponse([
                'status' => 'success',
                'message' => $result['message'],
                'product_id' => $result['product_id']
            ], 201);
        } else {
            $this->sendResponse([
                'status' => 'error',
                'message' => $result['message']
            ], 400);
        }
    }
    
    public function updateProduct() {
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!$input || !isset($input['product_id'])) {
            $this->sendError('Invalid data or missing product ID', 400);
            return;
        }
        
        $product_id = intval($input['product_id']);
        $data = [
            'name' => trim($input['name']),
            'trade_name' => trim($input['trade_name']),
            'price' => floatval($input['price']),
            'category' => trim($input['category']),
            'stock_quantity' => intval($input['stock_quantity']),
            'minimum_quantity' => intval($input['minimum_quantity']),
            'image' => isset($input['image']) ? trim($input['image']) : ''
        ];
        
        $result = $this->product->updateProduct($product_id, $data);
        
        if ($result['success']) {
            $this->sendResponse([
                'status' => 'success',
                'message' => $result['message']
            ], 200);
        } else {
            $this->sendResponse([
                'status' => 'error',
                'message' => $result['message']
            ], 400);
        }
    }
    
    public function deleteProduct() {
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!$input || !isset($input['product_id'])) {
            $this->sendError('Invalid data or missing product ID', 400);
            return;
        }
        
        $product_id = intval($input['product_id']);
        $result = $this->product->deleteProduct($product_id);
        
        if ($result['success']) {
            $this->sendResponse([
                'status' => 'success',
                'message' => $result['message']
            ], 200);
        } else {
            $this->sendResponse([
                'status' => 'error',
                'message' => $result['message']
            ], 400);
        }
    }
}
?>