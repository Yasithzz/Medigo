<?php
// filepath: c:\Users\User\Desktop\Medigo\project\Medigo\backend\models\User.php

class User {
    private $conn;
    private $table = 'user';
    
    public $user_id;
    public $name;
    public $email;
    public $password;
    public $address;
    public $tel_no;
    public $role;
    
    public function __construct($connection) {
        $this->conn = $connection;
    }
    
    // Validate phone number
    public function validatePhoneNumber($phone) {
        if (empty($phone)) {
            return ''; // Allow empty phone numbers
        }
        $clean_phone = preg_replace('/[^0-9]/', '', $phone);
        return (strlen($clean_phone) === 10 && ctype_digit($clean_phone)) ? $clean_phone : false;
    }
    
    // Check if email exists
    public function emailExists($email, $exclude_user_id = null) {
        $sql = "SELECT user_id FROM {$this->table} WHERE email = ?";
        $params = [$email];
        $types = "s";
        
        if ($exclude_user_id) {
            $sql .= " AND user_id != ?";
            $params[] = $exclude_user_id;
            $types .= "i";
        }
        
        $stmt = $this->conn->prepare($sql);
        if (!$stmt) {
            error_log("Prepare failed: " . $this->conn->error);
            return false;
        }
        
        $stmt->bind_param($types, ...$params);
        $stmt->execute();
        $result = $stmt->get_result();
        return $result->num_rows > 0;
    }
    
    // Create new user
    public function create() {
        // Validate required fields
        if (empty($this->name) || empty($this->email) || empty($this->password) || 
            empty($this->address) || empty($this->tel_no)) {
            return ['success' => false, 'message' => 'Incomplete data. Please provide all required fields'];
        }
        
        // Validate email format
        if (!filter_var($this->email, FILTER_VALIDATE_EMAIL)) {
            return ['success' => false, 'message' => 'Invalid email format'];
        }
        
        // Check for duplicate email
        if ($this->emailExists($this->email)) {
            return ['success' => false, 'message' => 'Email already exists'];
        }
        
        // Validate phone number
        $clean_phone = $this->validatePhoneNumber($this->tel_no);
        if ($clean_phone === false) {
            return ['success' => false, 'message' => 'Phone number must be exactly 10 digits'];
        }
        
        // Hash password
        $hashed_password = password_hash($this->password, PASSWORD_DEFAULT);
        
        // Set default role if not provided
        if (empty($this->role)) {
            $this->role = 'customer';
        }
        
        $sql = "INSERT INTO {$this->table} (name, email, password, address, tel_no, role) VALUES (?, ?, ?, ?, ?, ?)";
        $stmt = $this->conn->prepare($sql);
        
        if (!$stmt) {
            return ['success' => false, 'message' => 'Database prepare error: ' . $this->conn->error];
        }
        
        $stmt->bind_param("ssssss", $this->name, $this->email, $hashed_password, $this->address, $clean_phone, $this->role);
        
        if ($stmt->execute()) {
            return ['success' => true, 'message' => 'User registered successfully'];
        } else {
            return ['success' => false, 'message' => 'Failed to register user: ' . $stmt->error];
        }
    }
    
    // Authenticate user
    public function authenticate($email, $password) {
        $sql = "SELECT user_id, name, email, password, role FROM {$this->table} WHERE email = ? LIMIT 1";
        $stmt = $this->conn->prepare($sql);
        
        if (!$stmt) {
            return ['success' => false, 'message' => 'Database prepare error: ' . $this->conn->error];
        }
        
        $stmt->bind_param("s", $email);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if ($row = $result->fetch_assoc()) {
            if (password_verify($password, $row['password'])) {
                $login_token = hash('sha256', $row['email'] . $row['user_id'] . time());
                return [
                    'success' => true,
                    'message' => 'Login successful',
                    'user' => [
                        'user_id' => $row['user_id'],
                        'name' => $row['name'],
                        'email' => $row['email'],
                        'role' => $row['role'],
                        'login_token' => $login_token,
                        'showAdminDashboard' => ($row['role'] === 'super_admin')
                    ]
                ];
            }
        }
        
        return ['success' => false, 'message' => 'Invalid email or password'];
    }
    
    // Get user by ID - FIXED to include role and handle field mapping
    public function getUserById($user_id) {
        $sql = "SELECT user_id, name as username, email, tel_no as contact_number, address, role FROM {$this->table} WHERE user_id = ?";
        $stmt = $this->conn->prepare($sql);
        
        if (!$stmt) {
            error_log("Prepare failed: " . $this->conn->error);
            return null;
        }
        
        $stmt->bind_param("i", $user_id);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if ($result->num_rows > 0) {
            $userData = $result->fetch_assoc();
            // Ensure contact_number is not null
            if ($userData['contact_number'] === null) {
                $userData['contact_number'] = '';
            }
            // Ensure address is not null
            if ($userData['address'] === null) {
                $userData['address'] = '';
            }
            return $userData;
        }
        
        return null; // Return null if user not found
    }
    
    // Update user profile - COMPREHENSIVE FIX
    public function updateProfile($user_id, $data) {
        // Log incoming data for debugging
        error_log("UpdateProfile called with user_id: " . $user_id);
        error_log("UpdateProfile data: " . json_encode($data));
        
        // First, check if user exists and get current data
        $checkSql = "SELECT user_id, name, email, tel_no, address FROM {$this->table} WHERE user_id = ?";
        $checkStmt = $this->conn->prepare($checkSql);
        
        if (!$checkStmt) {
            error_log("Prepare failed: " . $this->conn->error);
            return ['success' => false, 'message' => 'Database prepare error: ' . $this->conn->error];
        }
        
        $checkStmt->bind_param("i", $user_id);
        $checkStmt->execute();
        $checkResult = $checkStmt->get_result();
        
        if ($checkResult->num_rows === 0) {
            error_log("User not found with ID: " . $user_id);
            return ['success' => false, 'message' => 'User not found'];
        }
        
        $currentData = $checkResult->fetch_assoc();
        error_log("Current user data: " . json_encode($currentData));
        
        // Validate required fields
        if (empty($data['username']) || empty($data['email'])) {
            return ['success' => false, 'message' => 'Username and email are required'];
        }
        
        // Validate email format
        if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
            return ['success' => false, 'message' => 'Invalid email format'];
        }
        
        // Handle contact number - allow empty values
        $contact_number = '';
        if (!empty($data['contact_number'])) {
            $clean_contact = $this->validatePhoneNumber($data['contact_number']);
            if ($clean_contact === false) {
                return ['success' => false, 'message' => 'Contact number must be exactly 10 digits'];
            }
            $contact_number = $clean_contact;
        }
        
        // Handle address - allow empty values
        $address = isset($data['address']) ? $data['address'] : '';
        
        // Check if email exists for another user
        if ($this->emailExists($data['email'], $user_id)) {
            return ['success' => false, 'message' => 'Email already exists for another user'];
        }
        
        // Check if there are actual changes
        $currentContactNumber = $currentData['tel_no'] ?? '';
        $currentAddress = $currentData['address'] ?? '';
        
        $hasChanges = (
            $currentData['name'] !== $data['username'] ||
            $currentData['email'] !== $data['email'] ||
            $currentContactNumber !== $contact_number ||
            $currentAddress !== $address
        );
        
        error_log("Has changes: " . ($hasChanges ? 'true' : 'false'));
        error_log("Name change: " . $currentData['name'] . " vs " . $data['username']);
        error_log("Email change: " . $currentData['email'] . " vs " . $data['email']);
        error_log("Phone change: " . $currentContactNumber . " vs " . $contact_number);
        error_log("Address change: " . $currentAddress . " vs " . $address);
        
        if (!$hasChanges) {
            return ['success' => true, 'message' => 'Profile is already up to date'];
        }
        
        // Perform the update
        $sql = "UPDATE {$this->table} SET name = ?, email = ?, tel_no = ?, address = ? WHERE user_id = ?";
        $stmt = $this->conn->prepare($sql);
        
        if (!$stmt) {
            error_log("Update prepare failed: " . $this->conn->error);
            return ['success' => false, 'message' => 'Database error: ' . $this->conn->error];
        }
        
        $stmt->bind_param("ssssi", 
            $data['username'], 
            $data['email'], 
            $contact_number, 
            $address, 
            $user_id
        );
        
        if ($stmt->execute()) {
            error_log("Update executed successfully. Affected rows: " . $stmt->affected_rows);
            if ($stmt->affected_rows > 0) {
                return ['success' => true, 'message' => 'Profile updated successfully'];
            } else {
                // This shouldn't happen if we detected changes, but just in case
                return ['success' => true, 'message' => 'Profile update completed (no changes detected)'];
            }
        } else {
            error_log("Update execution failed: " . $stmt->error);
            return ['success' => false, 'message' => 'Failed to update profile: ' . $stmt->error];
        }
    }
    
    // Get user count
    public function getUserCount() {
        $sql = "SELECT COUNT(*) as count FROM {$this->table}";
        $result = $this->conn->query($sql);
        
        if (!$result) {
            error_log("getUserCount query failed: " . $this->conn->error);
            return 0;
        }
        
        $row = $result->fetch_assoc();
        return $row['count'];
    }
    
    // Get recent users
    public function getRecentUsers($limit = 5) {
        $sql = "SELECT user_id as id, name, 'user' as type FROM {$this->table} ORDER BY user_id DESC LIMIT ?";
        $stmt = $this->conn->prepare($sql);
        
        if (!$stmt) {
            error_log("getRecentUsers prepare failed: " . $this->conn->error);
            return [];
        }
        
        $stmt->bind_param("i", $limit);
        $stmt->execute();
        $result = $stmt->get_result();
        
        $users = [];
        while ($row = $result->fetch_assoc()) {
            $users[] = $row;
        }
        
        return $users;
    }
    
    // Get all users (for admin management)
    public function getAllUsers() {
        $sql = "SELECT user_id, name, email, tel_no as contact_number, address, role FROM {$this->table} ORDER BY user_id DESC";
        $result = $this->conn->query($sql);
        
        if (!$result) {
            error_log("getAllUsers query failed: " . $this->conn->error);
            return [];
        }
        
        $users = [];
        while ($row = $result->fetch_assoc()) {
            // Ensure no null values
            $row['contact_number'] = $row['contact_number'] ?? '';
            $row['address'] = $row['address'] ?? '';
            $users[] = $row;
        }
        
        return $users;
    }
    
    // Delete user
    public function deleteUser($user_id) {
        $sql = "DELETE FROM {$this->table} WHERE user_id = ?";
        $stmt = $this->conn->prepare($sql);
        
        if (!$stmt) {
            return ['success' => false, 'message' => 'Database prepare error: ' . $this->conn->error];
        }
        
        $stmt->bind_param("i", $user_id);
        
        if ($stmt->execute()) {
            if ($stmt->affected_rows > 0) {
                return ['success' => true, 'message' => 'User deleted successfully'];
            } else {
                return ['success' => false, 'message' => 'User not found'];
            }
        } else {
            return ['success' => false, 'message' => 'Failed to delete user: ' . $stmt->error];
        }
    }
    
    // Update user password
    public function updatePassword($user_id, $current_password, $new_password) {
        // First verify current password
        $sql = "SELECT password FROM {$this->table} WHERE user_id = ?";
        $stmt = $this->conn->prepare($sql);
        
        if (!$stmt) {
            return ['success' => false, 'message' => 'Database prepare error: ' . $this->conn->error];
        }
        
        $stmt->bind_param("i", $user_id);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if ($result->num_rows === 0) {
            return ['success' => false, 'message' => 'User not found'];
        }
        
        $row = $result->fetch_assoc();
        
        if (!password_verify($current_password, $row['password'])) {
            return ['success' => false, 'message' => 'Current password is incorrect'];
        }
        
        // Update with new password
        $hashed_password = password_hash($new_password, PASSWORD_DEFAULT);
        $updateSql = "UPDATE {$this->table} SET password = ? WHERE user_id = ?";
        $updateStmt = $this->conn->prepare($updateSql);
        
        if (!$updateStmt) {
            return ['success' => false, 'message' => 'Database prepare error: ' . $this->conn->error];
        }
        
        $updateStmt->bind_param("si", $hashed_password, $user_id);
        
        if ($updateStmt->execute()) {
            return ['success' => true, 'message' => 'Password updated successfully'];
        } else {
            return ['success' => false, 'message' => 'Failed to update password: ' . $updateStmt->error];
        }
    }
    
    // Get users by role
    public function getUsersByRole($role) {
        $sql = "SELECT user_id, name, email, tel_no as contact_number, address, role FROM {$this->table} WHERE role = ? ORDER BY name";
        $stmt = $this->conn->prepare($sql);
        
        if (!$stmt) {
            error_log("getUsersByRole prepare failed: " . $this->conn->error);
            return [];
        }
        
        $stmt->bind_param("s", $role);
        $stmt->execute();
        $result = $stmt->get_result();
        
        $users = [];
        while ($row = $result->fetch_assoc()) {
            // Ensure no null values
            $row['contact_number'] = $row['contact_number'] ?? '';
            $row['address'] = $row['address'] ?? '';
            $users[] = $row;
        }
        
        return $users;
    }
    
    // Update user role (admin function)
    public function updateUserRole($user_id, $new_role) {
        $valid_roles = ['super_admin', 'delivery_manager', 'order_manager', 'inventory_manager', 'customer'];
        
        if (!in_array($new_role, $valid_roles)) {
            return ['success' => false, 'message' => 'Invalid role specified'];
        }
        
        $sql = "UPDATE {$this->table} SET role = ? WHERE user_id = ?";
        $stmt = $this->conn->prepare($sql);
        
        if (!$stmt) {
            return ['success' => false, 'message' => 'Database prepare error: ' . $this->conn->error];
        }
        
        $stmt->bind_param("si", $new_role, $user_id);
        
        if ($stmt->execute()) {
            if ($stmt->affected_rows > 0) {
                return ['success' => true, 'message' => 'User role updated successfully'];
            } else {
                return ['success' => false, 'message' => 'User not found or role unchanged'];
            }
        } else {
            return ['success' => false, 'message' => 'Failed to update user role: ' . $stmt->error];
        }
    }
}
?>