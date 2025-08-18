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
                        'trade_name' => $row['trade_name'], // Keep consistent naming
                        'description' => $row['trade_name'], // Backward compatibility
                        'price' => floatval($row['price']),
                        'category' => $row['category'],
                        'stock_quantity' => intval($row['stock_quantity']),
                        'minimum_quantity' => intval($row['minimum_quantity']),
                        'image' => $row['image'] ?: '/images/default-product.jpg',
                        'image_url' => $row['image'] ?: '/images/default-product.jpg' // Backward compatibility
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
                        'trade_name' => $row['trade_name'],
                        'description' => $row['trade_name'], // Backward compatibility
                        'price' => floatval($row['price']),
                        'category' => $row['category'],
                        'stock_quantity' => intval($row['stock_quantity']),
                        'minimum_quantity' => intval($row['minimum_quantity']),
                        'image' => $row['image'] ?: '/images/default-product.jpg',
                        'image_url' => $row['image'] ?: '/images/default-product.jpg'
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
                        'trade_name' => $row['trade_name'],
                        'description' => $row['trade_name'], // Backward compatibility
                        'price' => floatval($row['price']),
                        'category' => $row['category'],
                        'stock_quantity' => intval($row['stock_quantity']),
                        'minimum_quantity' => intval($row['minimum_quantity']),
                        'image' => $row['image'] ?: '/images/default-product.jpg',
                        'image_url' => $row['image'] ?: '/images/default-product.jpg'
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
                        'trade_name' => $row['trade_name'],
                        'description' => $row['trade_name'], // Backward compatibility
                        'price' => floatval($row['price']),
                        'category' => $row['category'],
                        'stock_quantity' => intval($row['stock_quantity']),
                        'minimum_quantity' => intval($row['minimum_quantity']),
                        'image' => $row['image'] ?: '/images/default-product.jpg',
                        'image_url' => $row['image'] ?: '/images/default-product.jpg'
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

    // Create new product
    public function createProduct() {
        try {
            // Validate required fields
            if (empty($this->name) || empty($this->trade_name) || empty($this->category)) {
                return [
                    'success' => false,
                    'message' => 'Name, trade name, and category are required'
                ];
            }

            if ($this->price < 0) {
                return [
                    'success' => false,
                    'message' => 'Price cannot be negative'
                ];
            }

            if ($this->stock_quantity < 0 || $this->minimum_quantity < 0) {
                return [
                    'success' => false,
                    'message' => 'Stock quantities cannot be negative'
                ];
            }

            // Set default image if empty
            if (empty($this->image)) {
                $this->image = '/images/default-product.jpg';
            }

            $sql = "INSERT INTO {$this->table} (name, trade_name, price, category, stock_quantity, minimum_quantity, image) VALUES (?, ?, ?, ?, ?, ?, ?)";
            $stmt = $this->conn->prepare($sql);
            
            if (!$stmt) {
                return [
                    'success' => false,
                    'message' => 'Database error: ' . $this->conn->error
                ];
            }

            $stmt->bind_param("ssdsiis", 
                $this->name,
                $this->trade_name,
                $this->price,
                $this->category,
                $this->stock_quantity,
                $this->minimum_quantity,
                $this->image
            );
            
            if ($stmt->execute()) {
                $product_id = $this->conn->insert_id;
                return [
                    'success' => true,
                    'message' => 'Product created successfully',
                    'product_id' => $product_id
                ];
            } else {
                return [
                    'success' => false,
                    'message' => 'Failed to create product: ' . $stmt->error
                ];
            }
            
        } catch (Exception $e) {
            return [
                'success' => false,
                'message' => 'Error creating product: ' . $e->getMessage()
            ];
        }
    }

    // Update product
    public function updateProduct($product_id, $data) {
        try {
            // Validate product exists
            $checkSql = "SELECT p_id FROM {$this->table} WHERE p_id = ?";
            $checkStmt = $this->conn->prepare($checkSql);
            $checkStmt->bind_param("i", $product_id);
            $checkStmt->execute();
            $checkResult = $checkStmt->get_result();
            
            if ($checkResult->num_rows === 0) {
                return [
                    'success' => false,
                    'message' => 'Product not found'
                ];
            }

            // Validate required fields
            if (empty($data['name']) || empty($data['trade_name']) || empty($data['category'])) {
                return [
                    'success' => false,
                    'message' => 'Name, trade name, and category are required'
                ];
            }

            if ($data['price'] < 0) {
                return [
                    'success' => false,
                    'message' => 'Price cannot be negative'
                ];
            }

            if ($data['stock_quantity'] < 0 || $data['minimum_quantity'] < 0) {
                return [
                    'success' => false,
                    'message' => 'Stock quantities cannot be negative'
                ];
            }

            // Set default image if empty
            if (empty($data['image'])) {
                $data['image'] = '/images/default-product.jpg';
            }

            $sql = "UPDATE {$this->table} SET name = ?, trade_name = ?, price = ?, category = ?, stock_quantity = ?, minimum_quantity = ?, image = ? WHERE p_id = ?";
            $stmt = $this->conn->prepare($sql);
            
            if (!$stmt) {
                return [
                    'success' => false,
                    'message' => 'Database error: ' . $this->conn->error
                ];
            }

            $stmt->bind_param("ssdsiisi",
                $data['name'],
                $data['trade_name'],
                $data['price'],
                $data['category'],
                $data['stock_quantity'],
                $data['minimum_quantity'],
                $data['image'],
                $product_id
            );
            
            if ($stmt->execute()) {
                if ($stmt->affected_rows > 0) {
                    return [
                        'success' => true,
                        'message' => 'Product updated successfully'
                    ];
                } else {
                    return [
                        'success' => false,
                        'message' => 'No changes made or product not found'
                    ];
                }
            } else {
                return [
                    'success' => false,
                    'message' => 'Failed to update product: ' . $stmt->error
                ];
            }
            
        } catch (Exception $e) {
            return [
                'success' => false,
                'message' => 'Error updating product: ' . $e->getMessage()
            ];
        }
    }

    // Delete product
    public function deleteProduct($product_id) {
        try {
            // Validate product exists
            $checkSql = "SELECT p_id FROM {$this->table} WHERE p_id = ?";
            $checkStmt = $this->conn->prepare($checkSql);
            $checkStmt->bind_param("i", $product_id);
            $checkStmt->execute();
            $checkResult = $checkStmt->get_result();
            
            if ($checkResult->num_rows === 0) {
                return [
                    'success' => false,
                    'message' => 'Product not found'
                ];
            }

            // Check if product is referenced in orders (if order table exists)
            $orderCheckResult = $this->conn->query("SHOW TABLES LIKE 'order_items'");
            if ($orderCheckResult->num_rows > 0) {
                $orderSql = "SELECT COUNT(*) as count FROM order_items WHERE product_id = ?";
                $orderStmt = $this->conn->prepare($orderSql);
                $orderStmt->bind_param("i", $product_id);
                $orderStmt->execute();
                $orderResult = $orderStmt->get_result();
                $orderCount = $orderResult->fetch_assoc()['count'];
                
                if ($orderCount > 0) {
                    return [
                        'success' => false,
                        'message' => 'Cannot delete product. It is referenced in existing orders.'
                    ];
                }
            }

            $sql = "DELETE FROM {$this->table} WHERE p_id = ?";
            $stmt = $this->conn->prepare($sql);
            
            if (!$stmt) {
                return [
                    'success' => false,
                    'message' => 'Database error: ' . $this->conn->error
                ];
            }

            $stmt->bind_param("i", $product_id);
            
            if ($stmt->execute()) {
                if ($stmt->affected_rows > 0) {
                    return [
                        'success' => true,
                        'message' => 'Product deleted successfully'
                    ];
                } else {
                    return [
                        'success' => false,
                        'message' => 'Product not found'
                    ];
                }
            } else {
                return [
                    'success' => false,
                    'message' => 'Failed to delete product: ' . $stmt->error
                ];
            }
            
        } catch (Exception $e) {
            return [
                'success' => false,
                'message' => 'Error deleting product: ' . $e->getMessage()
            ];
        }
    }
}
?>