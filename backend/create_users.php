<?php

require_once __DIR__ . '/config/db.php';
require_once __DIR__ . '/models/User.php';

$user = new User($conn);

// Users to create
$users = [
    [
        'name' => 'Super Administrator',
        'email' => 'admin@test.com',
        'password' => 'admin123',
        'address' => '123 Admin Street',
        'tel_no' => '1111111111',
        'role' => 'super_admin'
    ],
    [
        'name' => 'Delivery Manager',
        'email' => 'delivery@test.com',
        'password' => 'delivery123',
        'address' => '456 Delivery Ave',
        'tel_no' => '2222222222',
        'role' => 'delivery_manager'
    ],
    [
        'name' => 'Order Manager',
        'email' => 'order@test.com',
        'password' => 'order123',
        'address' => '789 Order Blvd',
        'tel_no' => '3333333333',
        'role' => 'order_manager'
    ],
    [
        'name' => 'Inventory Manager',
        'email' => 'inventory@test.com',
        'password' => 'inventory123',
        'address' => '321 Inventory St',
        'tel_no' => '4444444444',
        'role' => 'inventory_manager'
    ],
    [
        'name' => 'Customer User',
        'email' => 'customer@test.com',
        'password' => 'customer123',
        'address' => '654 Customer Lane',
        'tel_no' => '5555555555',
        'role' => 'customer'
    ]
];

echo "<h2>Creating Test Users</h2>";

foreach ($users as $userData) {
    // Check if user already exists
    $checkSql = "SELECT email FROM user WHERE email = ?";
    $checkStmt = $conn->prepare($checkSql);
    $checkStmt->bind_param("s", $userData['email']);
    $checkStmt->execute();
    $checkResult = $checkStmt->get_result();
    
    if ($checkResult->num_rows > 0) {
        echo "<p style='color: orange;'>User {$userData['email']} already exists - skipping</p>";
        continue;
    }
    
    $user->name = $userData['name'];
    $user->email = $userData['email'];
    $user->password = $userData['password'];
    $user->address = $userData['address'];
    $user->tel_no = $userData['tel_no'];
    $user->role = $userData['role'];
    
    $result = $user->create();
    
    if ($result['success']) {
        echo "<p style='color: green;'>✓ Created: {$userData['name']} ({$userData['email']}) - Role: {$userData['role']}</p>";
    } else {
        echo "<p style='color: red;'>✗ Failed to create {$userData['email']}: {$result['message']}</p>";
    }
}

echo "<h3>Test Login Credentials:</h3>";
echo "<ul>";
foreach ($users as $userData) {
    echo "<li>{$userData['role']}: Email: {$userData['email']}, Password: {$userData['password']}</li>";
}
echo "</ul>";

$conn->close();
