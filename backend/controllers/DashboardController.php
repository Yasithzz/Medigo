<?php
// filepath: c:\Users\User\Desktop\Medigo\project\Medigo\backend\controllers\DashboardController.php

require_once __DIR__ . '/BaseController.php';
require_once __DIR__ . '/../models/User.php';

class DashboardController extends BaseController {
    private $user;
    
    public function __construct($connection) {
        parent::__construct($connection);
        $this->user = new User($connection);
    }
    
    public function getStatus() {
        $userCount = $this->user->getUserCount();
        
        // Get product count (if product table exists)
        $productCount = 0;
        $productResult = $this->conn->query("SHOW TABLES LIKE 'product'");
        if ($productResult->num_rows > 0) {
            $result = $this->conn->query("SELECT COUNT(*) as count FROM product");
            $productCount = $result->fetch_assoc()['count'];
        }
        
        $response = [
            'success' => true,
            'data' => [
                'userCount' => $userCount,
                'productCount' => $productCount,
                'orderCount' => 0, // Placeholder
                'revenue' => 0     // Placeholder
            ]
        ];
        
        $this->sendResponse($response);
    }
    
    public function getRecentActivities() {
        $users = $this->user->getRecentUsers(5);
        
        // Get recent products if table exists
        $products = [];
        $productResult = $this->conn->query("SHOW TABLES LIKE 'product'");
        if ($productResult->num_rows > 0) {
            $stmt = $this->conn->prepare("SELECT p_id as id, name, 'product' as type FROM product ORDER BY p_id DESC LIMIT 5");
            $stmt->execute();
            $result = $stmt->get_result();
            while ($row = $result->fetch_assoc()) {
                $products[] = $row;
            }
        }
        
        $activities = array_merge($users, $products);
        
        $this->sendResponse([
            'success' => true,
            'data' => $activities
        ]);
    }
}
?>