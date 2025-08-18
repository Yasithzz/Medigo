<?php
// filepath: c:\Users\User\Desktop\Medigo\project\Medigo\backend\api\Admin\manageUsers.php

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
            // Check if search query exists
            $search = $_GET['search'] ?? '';
            $role_filter = $_GET['role'] ?? '';
            
            $sql = "SELECT user_id, name, email, role, address, tel_no, created_at FROM user WHERE 1=1";
            $params = [];
            $types = "";
            
            // Add search functionality
            if (!empty($search)) {
                $sql .= " AND (name LIKE ? OR email LIKE ?)";
                $searchParam = "%{$search}%";
                $params[] = $searchParam;
                $params[] = $searchParam;
                $types .= "ss";
            }
            
            // Add role filter
            if (!empty($role_filter)) {
                $sql .= " AND role = ?";
                $params[] = $role_filter;
                $types .= "s";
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
                $this->sendError('Invalid role specified', 400);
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
                $this->sendError('Failed to update user role or user not found', 400);
            }
            
        } catch (Exception $e) {
            $this->sendError('Failed to update user role: ' . $e->getMessage(), 500);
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
            $name = $data['name'] ?? '';
            $email = $data['email'] ?? '';
            $address = $data['address'] ?? '';
            $tel_no = $data['tel_no'] ?? '';
            $role = $data['role'] ?? '';
            
            if (empty($name) || empty($email) || empty($role)) {
                $this->sendError('Name, email, and role are required', 400);
                return;
            }
            
            // Validate phone number (10 digits)
            if (!empty($tel_no) && !preg_match('/^\d{10}$/', $tel_no)) {
                $this->sendError('Phone number must be exactly 10 digits', 400);
                return;
            }
            
            $valid_roles = ['super_admin', 'delivery_manager', 'inventory_manager', 'order_manager', 'customer'];
            if (!in_array($role, $valid_roles)) {
                $this->sendError('Invalid role specified', 400);
                return;
            }
            
            $sql = "UPDATE user SET name = ?, email = ?, address = ?, tel_no = ?, role = ? WHERE user_id = ?";
            $stmt = $this->conn->prepare($sql);
            $stmt->bind_param("sssssi", $name, $email, $address, $tel_no, $role, $user_id);
            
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
            
            $user_id = $data['user_id'];
            
            // Check if user exists and is not a super admin
            $checkSql = "SELECT role FROM user WHERE user_id = ?";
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
            
            $sql = "DELETE FROM user WHERE user_id = ?";
            $stmt = $this->conn->prepare($sql);
            $stmt->bind_param("i", $user_id);
            
            if ($stmt->execute() && $stmt->affected_rows > 0) {
                $this->sendResponse([
                    'status' => 'success',
                    'message' => 'User account deleted successfully'
                ]);
            } else {
                $this->sendError('Failed to delete user account', 400);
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