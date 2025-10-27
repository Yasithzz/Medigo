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
        try {
            // Get order statistics
            $orderStats = $this->getOrderStatistics();
            
            // Get user count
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
                    'total_orders' => $orderStats['total_orders'],
                    'pending_orders' => $orderStats['pending_orders'],
                    'processing_orders' => $orderStats['processing_orders'],
                    'completed_orders' => $orderStats['completed_orders'],
                    'cancelled_orders' => $orderStats['cancelled_orders'],
                    'confirmed_orders' => $orderStats['confirmed_orders'],
                    'total_revenue' => $orderStats['total_revenue']
                ]
            ];
            
            $this->sendResponse($response);
        } catch (Exception $e) {
            $this->sendResponse([
                'success' => false,
                'message' => 'Error fetching dashboard statistics: ' . $e->getMessage()
            ], 500);
        }
    }
    
    private function getOrderStatistics() {
        try {
            // Get total orders
            $totalQuery = "SELECT COUNT(*) as total FROM `orders`";
            $totalResult = $this->conn->query($totalQuery);
            $totalOrders = $totalResult->fetch_assoc()['total'];
            
            // Get orders by status
            $statusQuery = "SELECT status, COUNT(*) as count FROM `orders` GROUP BY status";
            $statusResult = $this->conn->query($statusQuery);
            
            $statusCounts = [
                'pending' => 0,
                'processing' => 0,
                'completed' => 0,
                'cancelled' => 0,
                'confirmed' => 0
            ];
            
            while ($row = $statusResult->fetch_assoc()) {
                $statusCounts[$row['status']] = (int)$row['count'];
            }
            
            // Calculate total revenue from order items
            $revenueQuery = "SELECT SUM(oi.quantity * oi.price) as total_revenue 
                           FROM order_item oi 
                           INNER JOIN `orders` o ON oi.order_id = o.order_id 
                           WHERE o.status IN ('completed', 'confirmed')";
            $revenueResult = $this->conn->query($revenueQuery);
            $totalRevenue = $revenueResult->fetch_assoc()['total_revenue'] ?? 0;
            
            return [
                'total_orders' => (int)$totalOrders,
                'pending_orders' => $statusCounts['pending'],
                'processing_orders' => $statusCounts['processing'],
                'completed_orders' => $statusCounts['completed'],
                'cancelled_orders' => $statusCounts['cancelled'],
                'confirmed_orders' => $statusCounts['confirmed'],
                'total_revenue' => (float)$totalRevenue
            ];
        } catch (Exception $e) {
            throw new Exception('Error calculating order statistics: ' . $e->getMessage());
        }
    }
    
    public function getRecentActivities() {
        try {
            $users = $this->user->getRecentUsers(5);
            
            // Get recent orders
            $recentOrders = [];
            $orderQuery = "SELECT o.order_id, o.order_date, o.status, o.total_amount, u.name as customer_name 
                          FROM `orders` o 
                          INNER JOIN user u ON o.user_id = u.user_id 
                          ORDER BY o.created_at DESC LIMIT 5";
            $orderResult = $this->conn->query($orderQuery);
            
            while ($row = $orderResult->fetch_assoc()) {
                $recentOrders[] = [
                    'id' => $row['order_id'],
                    'type' => 'order',
                    'name' => 'Order #' . $row['order_id'],
                    'customer' => $row['customer_name'],
                    'status' => $row['status'],
                    'amount' => $row['total_amount'],
                    'date' => $row['order_date']
                ];
            }
            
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
            
            $activities = array_merge($users, $recentOrders, $products);
            
            $this->sendResponse([
                'success' => true,
                'data' => $activities
            ]);
        } catch (Exception $e) {
            $this->sendResponse([
                'success' => false,
                'message' => 'Error fetching recent activities: ' . $e->getMessage()
            ], 500);
        }
    }
    
    public function getOrdersByStatus($status = '') {
        try {
            $query = "SELECT o.order_id, o.order_date, o.status, o.total_amount, o.created_at,
                             u.name as customer_name, u.email as customer_email,
                             COUNT(oi.order_item_id) as item_count
                     FROM `orders` o 
                     INNER JOIN user u ON o.user_id = u.user_id 
                     LEFT JOIN order_item oi ON o.order_id = oi.order_id";
            
            if (!empty($status)) {
                $query .= " WHERE o.status = ?";
            }
            
            $query .= " GROUP BY o.order_id ORDER BY o.created_at DESC";
            
            if (!empty($status)) {
                $stmt = $this->conn->prepare($query);
                $stmt->bind_param("s", $status);
                $stmt->execute();
                $result = $stmt->get_result();
            } else {
                $result = $this->conn->query($query);
            }
            
            $orders = [];
            while ($row = $result->fetch_assoc()) {
                $orders[] = [
                    'order_id' => $row['order_id'],
                    'customer_name' => $row['customer_name'],
                    'customer_email' => $row['customer_email'],
                    'order_date' => $row['order_date'],
                    'status' => $row['status'],
                    'total_amount' => (float)$row['total_amount'],
                    'item_count' => (int)$row['item_count'],
                    'created_at' => $row['created_at']
                ];
            }
            
            $this->sendResponse([
                'success' => true,
                'data' => $orders
            ]);
        } catch (Exception $e) {
            $this->sendResponse([
                'success' => false,
                'message' => 'Error fetching orders: ' . $e->getMessage()
            ], 500);
        }
    }
}
?>