<?php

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
        if (!$clean_phone) {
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
        $stmt->bind_param("ssssss", $this->name, $this->email, $hashed_password, $this->address, $clean_phone, $this->role);
        
        if ($stmt->execute()) {
            return ['success' => true, 'message' => 'User registered successfully'];
        } else {
            return ['success' => false, 'message' => 'Failed to register user'];
        }
    }
    
    // Authenticate user
    public function authenticate($email, $password) {
        $sql = "SELECT user_id, name, email, password, role FROM {$this->table} WHERE email = ? LIMIT 1";
        $stmt = $this->conn->prepare($sql);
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
    
    // Get user by ID - FIXED to include role
    public function getUserById($user_id) {
        $sql = "SELECT user_id, name as username, email, tel_no as contact_number, address, role FROM {$this->table} WHERE user_id = ?";
        $stmt = $this->conn->prepare($sql);
        $stmt->bind_param("i", $user_id);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if ($result->num_rows > 0) {
            return $result->fetch_assoc(); // Return user data directly
        }
        
        return null; // Return null if user not found
    }
    
    // Update user profile
    public function updateProfile($user_id, $data) {
        // Validate required fields
        if (empty($data['username']) || empty($data['email'])) {
            return ['success' => false, 'message' => 'Username and email are required'];
        }
        
        // Validate email format
        if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
            return ['success' => false, 'message' => 'Invalid email format'];
        }
        
        // Validate contact number if provided
        if (!empty($data['contact_number'])) {
            $clean_contact = $this->validatePhoneNumber($data['contact_number']);
            if (!$clean_contact) {
                return ['success' => false, 'message' => 'Contact number must be exactly 10 digits'];
            }
            $data['contact_number'] = $clean_contact;
        }
        
        // Check if email exists for another user
        if ($this->emailExists($data['email'], $user_id)) {
            return ['success' => false, 'message' => 'Email already exists for another user'];
        }
        
        $sql = "UPDATE {$this->table} SET name = ?, email = ?, tel_no = ?, address = ? WHERE user_id = ?";
        $stmt = $this->conn->prepare($sql);
        $stmt->bind_param("ssssi", 
            $data['username'], 
            $data['email'], 
            $data['contact_number'], 
            $data['address'], 
            $user_id
        );
        
        if ($stmt->execute()) {
            if ($stmt->affected_rows > 0) {
                return ['success' => true, 'message' => 'Profile updated successfully'];
            } else {
                return ['success' => false, 'message' => 'No changes made or user not found'];
            }
        }
        
        return ['success' => false, 'message' => 'Failed to update profile'];
    }
    
    // Get user count
    public function getUserCount() {
        $sql = "SELECT COUNT(*) as count FROM {$this->table}";
        $result = $this->conn->query($sql);
        $row = $result->fetch_assoc();
        return $row['count'];
    }
    
    // Get recent users
    public function getRecentUsers($limit = 5) {
        $sql = "SELECT user_id as id, name, 'user' as type FROM {$this->table} ORDER BY user_id DESC LIMIT ?";
        $stmt = $this->conn->prepare($sql);
        $stmt->bind_param("i", $limit);
        $stmt->execute();
        $result = $stmt->get_result();
        
        $users = [];
        while ($row = $result->fetch_assoc()) {
            $users[] = $row;
        }
        
        return $users;
    }
    
    // Get all users with their roles - NEW METHOD
    public function getAllUsers() {
        $sql = "SELECT user_id, name, email, role, address, tel_no FROM {$this->table} ORDER BY user_id DESC";
        $result = $this->conn->query($sql);
        
        $users = [];
        while ($row = $result->fetch_assoc()) {
            $users[] = $row;
        }
        
        return $users;
    }
    
    // Update user role - NEW METHOD
    public function updateUserRole($user_id, $new_role) {
        $valid_roles = ['super_admin', 'delivery_manager', 'inventory_manager', 'order_manager', 'customer'];
        
        if (!in_array($new_role, $valid_roles)) {
            return ['success' => false, 'message' => 'Invalid role provided'];
        }
        
        $sql = "UPDATE {$this->table} SET role = ? WHERE user_id = ?";
        $stmt = $this->conn->prepare($sql);
        $stmt->bind_param("si", $new_role, $user_id);
        
        if ($stmt->execute()) {
            if ($stmt->affected_rows > 0) {
                return ['success' => true, 'message' => 'User role updated successfully'];
            } else {
                return ['success' => false, 'message' => 'User not found or no changes made'];
            }
        }
        
        return ['success' => false, 'message' => 'Failed to update user role'];
    }
}
?>