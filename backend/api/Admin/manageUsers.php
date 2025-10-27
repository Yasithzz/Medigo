<?php
// filepath: d:\2.2\medigo2\backend\api\Admin\manageUsers.php

require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../controllers/BaseController.php';
require_once __DIR__ . '/../../models/User.php';

class ManageUsersController extends BaseController {
    private $user;
    
    public function __construct($connection) {
        parent::__construct($connection);
        $this->user = new User($connection);
    }
    
    public function handleRequest() {
        $method = $_SERVER['REQUEST_METHOD'];
        
        switch ($method) {
            case 'GET':
                $this->getAllUsers();
                break;
            case 'POST':
                $this->handleUserAction();
                break;
            case 'PUT':
                $this->updateUser();
                break;
            case 'DELETE':
                $this->deleteUser();
                break;
            default:
                $this->sendError('Method not allowed', 405);
        }
    }
    
    private function getAllUsers() {
        try {
            $search = $_GET['search'] ?? '';
            $role = $_GET['role'] ?? '';
            
            $sql = "SELECT user_id, name, email, role, tel_no, address, created_at FROM user WHERE 1=1";
            $params = [];
            $types = '';
            
            if (!empty($search)) {
                $sql .= " AND (name LIKE ? OR email LIKE ?)";
                $searchParam = "%$search%";
                $params[] = $searchParam;
                $params[] = $searchParam;
                $types .= 'ss';
            }
            
            if (!empty($role)) {
                $sql .= " AND role = ?";
                $params[] = $role;
                $types .= 's';
            }
            
            $sql .= " ORDER BY created_at DESC";
            
            $stmt = $this->conn->prepare($sql);
            if (!empty($params)) {
                $stmt->bind_param($types, ...$params);
            }
            $stmt->execute();
            $result = $stmt->get_result();
            
            $users = [];
            while ($row = $result->fetch_assoc()) {
                // Format the created_at date
                $row['created_at'] = date('Y-m-d H:i', strtotime($row['created_at']));
                $users[] = $row;
            }
            
            $this->sendResponse([
                'status' => 'success',
                'data' => $users,
                'total' => count($users)
            ]);
            
        } catch (Exception $e) {
            $this->sendError('Failed to fetch users: ' . $e->getMessage(), 500);
        }
    }
    
    private function handleUserAction() {
        $data = $this->getInput();
        $action = $data['action'] ?? '';
        
        switch ($action) {
            case 'get_user_details':
                $this->getUserDetails($data['user_id']);
                break;
            case 'update_role':
                $this->updateUserRole($data['user_id'], $data['new_role']);
                break;
            default:
                $this->sendError('Invalid action', 400);
        }
    }
    
    private function getUserDetails($user_id) {
        try {
            if (empty($user_id)) {
                $this->sendError('User ID is required', 400);
                return;
            }
            
            $sql = "SELECT user_id, name, email, role, address, tel_no, created_at FROM user WHERE user_id = ?";
            $stmt = $this->conn->prepare($sql);
            $stmt->bind_param("i", $user_id);
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($user = $result->fetch_assoc()) {
                $user['created_at'] = date('F j, Y \a\t g:i A', strtotime($user['created_at']));
                $this->sendResponse([
                    'status' => 'success',
                    'data' => $user
                ]);
            } else {
                $this->sendError('User not found', 404);
            }
            
        } catch (Exception $e) {
            $this->sendError('Failed to fetch user details: ' . $e->getMessage(), 500);
        }
    }
    
    private function updateUserRole($user_id, $new_role) {
        try {
            if (empty($user_id) || empty($new_role)) {
                $this->sendError('User ID and new role are required', 400);
                return;
            }
            
            $valid_roles = ['super_admin', 'delivery_manager', 'inventory_manager', 'order_manager', 'customer'];
            if (!in_array($new_role, $valid_roles)) {
                $this->sendError('Invalid role', 400);
                return;
            }
            
            $sql = "UPDATE user SET role = ? WHERE user_id = ?";
            $stmt = $this->conn->prepare($sql);
            $stmt->bind_param("si", $new_role, $user_id);
            
            if ($stmt->execute() && $stmt->affected_rows > 0) {
                $this->sendResponse([
                    'status' => 'success',
                    'message' => 'User role updated successfully'
                ]);
            } else {
                $this->sendError('Failed to update role or user not found', 400);
            }
            
        } catch (Exception $e) {
            $this->sendError('Failed to update role: ' . $e->getMessage(), 500);
        }
    }
    
    private function updateUser() {
        $data = $this->getInput();
        
        try {
            if (empty($data['user_id'])) {
                $this->sendError('User ID is required', 400);
                return;
            }
            
            $user_id = $data['user_id'];
            $name = trim($data['name'] ?? '');
            $email = trim($data['email'] ?? '');
            $role = $data['role'] ?? '';
            $tel_no = trim($data['tel_no'] ?? '');
            $address = trim($data['address'] ?? '');
            
            // Validate required fields
            if (empty($name) || empty($email) || empty($role)) {
                $this->sendError('Name, email, and role are required', 400);
                return;
            }
            
            // Validate email format
            if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
                $this->sendError('Invalid email format', 400);
                return;
            }
            
            // Check if email already exists for another user
            $emailCheckSql = "SELECT user_id FROM user WHERE email = ? AND user_id != ?";
            $emailStmt = $this->conn->prepare($emailCheckSql);
            $emailStmt->bind_param("si", $email, $user_id);
            $emailStmt->execute();
            if ($emailStmt->get_result()->num_rows > 0) {
                $this->sendError('Email already exists', 409);
                return;
            }
            
            $sql = "UPDATE user SET name = ?, email = ?, role = ?, tel_no = ?, address = ? WHERE user_id = ?";
            $stmt = $this->conn->prepare($sql);
            $stmt->bind_param("sssssi", $name, $email, $role, $tel_no, $address, $user_id);
            
            if ($stmt->execute() && $stmt->affected_rows > 0) {
                $this->sendResponse([
                    'status' => 'success',
                    'message' => 'User updated successfully'
                ]);
            } else {
                $this->sendError('Failed to update user or no changes made', 400);
            }
            
        } catch (Exception $e) {
            if (strpos($e->getMessage(), 'Duplicate entry') !== false) {
                $this->sendError('Email already exists', 409);
            } else {
                $this->sendError('Failed to update user: ' . $e->getMessage(), 500);
            }
        }
    }
    
    private function deleteUser() {
        $data = $this->getInput();
        
        try {
            if (empty($data['user_id'])) {
                $this->sendError('User ID is required', 400);
                return;
            }
            
            $user_id = intval($data['user_id']);
            
            // Check if user exists and is not a super admin
            $checkSql = "SELECT role, email FROM user WHERE user_id = ?";
            $checkStmt = $this->conn->prepare($checkSql);
            $checkStmt->bind_param("i", $user_id);
            $checkStmt->execute();
            $result = $checkStmt->get_result();
            
            if (!$user = $result->fetch_assoc()) {
                $this->sendError('User not found', 404);
                return;
            }
            
            // Prevent deletion of super admin accounts
            if ($user['role'] === 'super_admin') {
                $this->sendError('Cannot delete super admin accounts', 403);
                return;
            }
            
            // Start transaction for cascading delete
            $this->conn->autocommit(FALSE);
            
            try {
                // Delete related records first to avoid foreign key constraints
                
                // 1. Delete notifications
                $deleteNotifications = "DELETE FROM notification WHERE user_id = ?";
                $stmt1 = $this->conn->prepare($deleteNotifications);
                if ($stmt1) {
                    $stmt1->bind_param("i", $user_id);
                    $stmt1->execute();
                    $stmt1->close();
                }
                
                // 2. Delete orders (if any) - check if orders table has user_id
                $deleteOrders = "DELETE FROM orders WHERE user_id = ?";
                $stmt2 = $this->conn->prepare($deleteOrders);
                if ($stmt2) {
                    $stmt2->bind_param("i", $user_id);
                    $stmt2->execute();
                    $stmt2->close();
                }
                
                // 3. Delete cart items first, then cart
                $deleteCartItems = "DELETE ci FROM cart_item ci 
                                  INNER JOIN cart c ON ci.cart_id = c.cart_id 
                                  WHERE c.user_id = ?";
                $stmt3 = $this->conn->prepare($deleteCartItems);
                if ($stmt3) {
                    $stmt3->bind_param("i", $user_id);
                    $stmt3->execute();
                    $stmt3->close();
                }
                
                $deleteCart = "DELETE FROM cart WHERE user_id = ?";
                $stmt4 = $this->conn->prepare($deleteCart);
                if ($stmt4) {
                    $stmt4->bind_param("i", $user_id);
                    $stmt4->execute();
                    $stmt4->close();
                }
                
                // 4. Delete password reset tokens (if any)
                $deleteTokens = "DELETE FROM password_reset_tokens WHERE email = ?";
                $stmt5 = $this->conn->prepare($deleteTokens);
                if ($stmt5) {
                    $stmt5->bind_param("s", $user['email']);
                    $stmt5->execute();
                    $stmt5->close();
                }
                
                // 5. Delete password change tokens (if any)
                $deleteChangeTokens = "DELETE FROM password_change_tokens WHERE email = ?";
                $stmt6 = $this->conn->prepare($deleteChangeTokens);
                if ($stmt6) {
                    $stmt6->bind_param("s", $user['email']);
                    $stmt6->execute();
                    $stmt6->close();
                }
                
                // 6. Finally delete the user
                $deleteUser = "DELETE FROM user WHERE user_id = ?";
                $stmt7 = $this->conn->prepare($deleteUser);
                $stmt7->bind_param("i", $user_id);
                $stmt7->execute();
                
                if ($stmt7->affected_rows > 0) {
                    // Commit the transaction
                    $this->conn->commit();
                    $this->conn->autocommit(TRUE);
                    
                    $this->sendResponse([
                        'status' => 'success',
                        'message' => 'User account and all related data deleted successfully'
                    ], 200);
                } else {
                    // Rollback on failure
                    $this->conn->rollback();
                    $this->conn->autocommit(TRUE);
                    $this->sendError('Failed to delete user account', 400);
                }
                
                $stmt7->close();
                
            } catch (Exception $e) {
                // Rollback transaction on any error
                $this->conn->rollback();
                $this->conn->autocommit(TRUE);
                throw $e;
            }
            
        } catch (Exception $e) {
            $this->sendError('Failed to delete user: ' . $e->getMessage(), 500);
        }
    }
}

$controller = new ManageUsersController($conn);
$controller->handleRequest();

$conn->close();
?>