<?php
// filepath: c:\Users\User\Desktop\Medigo\project\Medigo\backend\models\Product.php

class Product {
    private $conn;
    private $table = 'product';
    
    public $p_id;
    public $name;
    public $trade_name;
    public $price;
    public $category;
    public $stock_quantity;
    public $minimum_quantity;
    public $image;
    
    public function __construct($connection) {
        $this->conn = $connection;
    }
    
    // Get all products
    public function getAllProducts() {
        try {
            $sql = "SELECT * FROM {$this->table} ORDER BY p_id DESC";
            $result = $this->conn->query($sql);
            
            $products = [];
            if ($result && $result->num_rows > 0) {
                while ($row = $result->fetch_assoc()) {
                    $products[] = [
                        'product_id' => $row['p_id'],
                        'name' => $row['name'],
                        'description' => $row['trade_name'],
                        'price' => floatval($row['price']),
                        'category' => $row['category'],
                        'stock_quantity' => intval($row['stock_quantity']),
                        'minimum_quantity' => intval($row['minimum_quantity']),
                        'image_url' => '/images/default-product.jpg'
                    ];
                }
            }
            
            return [
                'success' => true,
                'products' => $products,
                'count' => count($products)
            ];
            
        } catch (Exception $e) {
            return [
                'success' => false,
                'message' => $e->getMessage()
            ];
        }
    }
    
    // Get product by ID
    public function getProductById($product_id) {
        try {
            $sql = "SELECT * FROM {$this->table} WHERE p_id = ?";
            $stmt = $this->conn->prepare($sql);
            $stmt->bind_param("i", $product_id);
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($result->num_rows > 0) {
                $row = $result->fetch_assoc();
                return [
                    'success' => true,
                    'product' => [
                        'product_id' => $row['p_id'],
                        'name' => $row['name'],
                        'description' => $row['trade_name'],
                        'price' => floatval($row['price']),
                        'category' => $row['category'],
                        'stock_quantity' => intval($row['stock_quantity']),
                        'minimum_quantity' => intval($row['minimum_quantity']),
                        'image_url' => '/images/default-product.jpg'
                    ]
                ];
            } else {
                return [
                    'success' => false,
                    'message' => 'Product not found'
                ];
            }
            
        } catch (Exception $e) {
            return [
                'success' => false,
                'message' => $e->getMessage()
            ];
        }
    }
    
    // Get products by category
    public function getProductsByCategory($category) {
        try {
            $sql = "SELECT * FROM {$this->table} WHERE category = ? ORDER BY p_id DESC";
            $stmt = $this->conn->prepare($sql);
            $stmt->bind_param("s", $category);
            $stmt->execute();
            $result = $stmt->get_result();
            
            $products = [];
            if ($result && $result->num_rows > 0) {
                while ($row = $result->fetch_assoc()) {
                    $products[] = [
                        'product_id' => $row['p_id'],
                        'name' => $row['name'],
                        'description' => $row['trade_name'],
                        'price' => floatval($row['price']),
                        'category' => $row['category'],
                        'stock_quantity' => intval($row['stock_quantity']),
                        'minimum_quantity' => intval($row['minimum_quantity']),
                        'image_url' => '/images/default-product.jpg'
                    ];
                }
            }
            
            return [
                'success' => true,
                'products' => $products,
                'count' => count($products)
            ];
            
        } catch (Exception $e) {
            return [
                'success' => false,
                'message' => $e->getMessage()
            ];
        }
    }
    
    // Get product count
    public function getProductCount() {
        try {
            $sql = "SELECT COUNT(*) as count FROM {$this->table}";
            $result = $this->conn->query($sql);
            $row = $result->fetch_assoc();
            return $row['count'];
        } catch (Exception $e) {
            return 0;
        }
    }
    
    // Get recent products
    public function getRecentProducts($limit = 5) {
        try {
            $sql = "SELECT p_id as id, name, 'product' as type FROM {$this->table} ORDER BY p_id DESC LIMIT ?";
            $stmt = $this->conn->prepare($sql);
            $stmt->bind_param("i", $limit);
            $stmt->execute();
            $result = $stmt->get_result();
            
            $products = [];
            while ($row = $result->fetch_assoc()) {
                $products[] = $row;
            }
            
            return $products;
        } catch (Exception $e) {
            return [];
        }
    }
    
    // Search products
    public function searchProducts($searchTerm) {
        try {
            $searchTerm = "%{$searchTerm}%";
            $sql = "SELECT * FROM {$this->table} WHERE name LIKE ? OR trade_name LIKE ? OR category LIKE ? ORDER BY p_id DESC";
            $stmt = $this->conn->prepare($sql);
            $stmt->bind_param("sss", $searchTerm, $searchTerm, $searchTerm);
            $stmt->execute();
            $result = $stmt->get_result();
            
            $products = [];
            if ($result && $result->num_rows > 0) {
                while ($row = $result->fetch_assoc()) {
                    $products[] = [
                        'product_id' => $row['p_id'],
                        'name' => $row['name'],
                        'description' => $row['trade_name'],
                        'price' => floatval($row['price']),
                        'category' => $row['category'],
                        'stock_quantity' => intval($row['stock_quantity']),
                        'minimum_quantity' => intval($row['minimum_quantity']),
                        'image_url' => '/images/default-product.jpg'
                    ];
                }
            }
            
            return [
                'success' => true,
                'products' => $products,
                'count' => count($products)
            ];
            
        } catch (Exception $e) {
            return [
                'success' => false,
                'message' => $e->getMessage()
            ];
        }
    }
}
?>