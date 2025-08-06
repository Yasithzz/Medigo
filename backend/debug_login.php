<?php

header('Content-Type: text/html; charset=utf-8');
require_once __DIR__ . '/config/db.php';
require_once __DIR__ . '/models/User.php';

echo "<h2>🔍 AUTHENTICATION DEBUG SYSTEM</h2>";

// Step 1: Check database connection
echo "<h3>1. Database Connection:</h3>";
if ($conn->connect_error) {
    echo "<p style='color: red;'>❌ Database connection failed: " . $conn->connect_error . "</p>";
    exit;
} else {
    echo "<p style='color: green;'>✅ Database connected successfully</p>";
}

// Step 2: Check if user table exists
echo "<h3>2. User Table Check:</h3>";
$tableCheck = $conn->query("SHOW TABLES LIKE 'user'");
if ($tableCheck->num_rows > 0) {
    echo "<p style='color: green;'>✅ User table exists</p>";
    
    // Check table structure
    $columns = $conn->query("DESCRIBE user");
    echo "<p><strong>Table structure:</strong></p>";
    echo "<table border='1' style='border-collapse: collapse; margin: 10px 0;'>";
    echo "<tr style='background: #f0f0f0;'><th>Column</th><th>Type</th><th>Null</th><th>Key</th><th>Default</th></tr>";
    while ($col = $columns->fetch_assoc()) {
        echo "<tr>";
        echo "<td>" . $col['Field'] . "</td>";
        echo "<td>" . $col['Type'] . "</td>";
        echo "<td>" . $col['Null'] . "</td>";
        echo "<td>" . $col['Key'] . "</td>";
        echo "<td>" . $col['Default'] . "</td>";
        echo "</tr>";
    }
    echo "</table>";
} else {
    echo "<p style='color: red;'>❌ User table does not exist!</p>";
    exit;
}

// Step 3: Check all users in database
echo "<h3>3. All Users in Database:</h3>";
$sql = "SELECT user_id, name, email, role FROM user ORDER BY role";
$result = $conn->query($sql);

if ($result && $result->num_rows > 0) {
    echo "<table border='1' style='border-collapse: collapse; margin: 10px 0; width: 100%;'>";
    echo "<tr style='background: #f0f0f0;'><th>ID</th><th>Name</th><th>Email</th><th>Role</th><th>Actions</th></tr>";
    while($row = $result->fetch_assoc()) {
        $roleColor = '';
        switch($row['role']) {
            case 'super_admin': $roleColor = 'color: blue; font-weight: bold;'; break;
            case 'delivery_manager': $roleColor = 'color: orange; font-weight: bold;'; break;
            case 'order_manager': $roleColor = 'color: green; font-weight: bold;'; break;
            case 'inventory_manager': $roleColor = 'color: purple; font-weight: bold;'; break;
            case 'customer': $roleColor = 'color: teal; font-weight: bold;'; break;
            default: $roleColor = 'color: gray;';
        }
        echo "<tr>";
        echo "<td>" . $row['user_id'] . "</td>";
        echo "<td>" . $row['name'] . "</td>";
        echo "<td>" . $row['email'] . "</td>";
        echo "<td style='$roleColor'>" . $row['role'] . "</td>";
        echo "<td><button onclick='testLogin(\"" . $row['email'] . "\")'>Test Login</button></td>";
        echo "</tr>";
    }
    echo "</table>";
} else {
    echo "<p style='color: red;'>❌ No users found in database!</p>";
    echo "<p><a href='create_users.php' style='background: #007cba; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;'>Create Test Users</a></p>";
}

// Step 4: Test authentication for common credentials
echo "<h3>4. Authentication Tests:</h3>";

$testCredentials = [
    ['email' => 'admin@test.com', 'password' => 'admin123', 'role' => 'super_admin'],
    ['email' => 'delivery@test.com', 'password' => 'delivery123', 'role' => 'delivery_manager'],
    ['email' => 'order@test.com', 'password' => 'order123', 'role' => 'order_manager'],
    ['email' => 'inventory@test.com', 'password' => 'inventory123', 'role' => 'inventory_manager'],
    ['email' => 'customer@test.com', 'password' => 'customer123', 'role' => 'customer']
];

$user = new User($conn);

echo "<div style='display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 15px; margin: 20px 0;'>";

foreach ($testCredentials as $cred) {
    echo "<div style='border: 1px solid #ddd; padding: 15px; border-radius: 8px; background: #f9f9f9;'>";
    echo "<h4 style='margin: 0 0 10px 0; color: #333;'>🧪 Testing {$cred['role']}</h4>";
    echo "<p><strong>Email:</strong> {$cred['email']}</p>";
    echo "<p><strong>Password:</strong> {$cred['password']}</p>";
    
    // Check if user exists
    $sql = "SELECT user_id, name, email, role, password FROM user WHERE email = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("s", $cred['email']);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($row = $result->fetch_assoc()) {
        echo "<p style='color: green;'>✅ User found: {$row['name']}</p>";
        echo "<p style='color: blue;'>📋 Role in DB: {$row['role']}</p>";
        
        // Test password verification
        if (password_verify($cred['password'], $row['password'])) {
            echo "<p style='color: green;'>✅ Password verification: SUCCESS</p>";
            
            // Test full authentication method
            $authResult = $user->authenticate($cred['email'], $cred['password']);
            if ($authResult['success']) {
                echo "<p style='color: green;'>✅ Full authentication: SUCCESS</p>";
                echo "<p style='color: blue;'>👤 Returned role: {$authResult['user']['role']}</p>";
                echo "<p style='color: green;'>🎯 Login should work!</p>";
            } else {
                echo "<p style='color: red;'>❌ Full authentication: FAILED</p>";
                echo "<p style='color: red;'>Error: {$authResult['message']}</p>";
            }
        } else {
            echo "<p style='color: red;'>❌ Password verification: FAILED</p>";
            echo "<p style='color: orange;'>🔧 Password hash: " . substr($row['password'], 0, 20) . "...</p>";
        }
    } else {
        echo "<p style='color: red;'>❌ User not found in database</p>";
        echo "<p style='color: orange;'>💡 Need to create this user</p>";
    }
    echo "</div>";
}

echo "</div>";

// Step 5: Quick login test form
echo "<h3>5. Quick Login Test:</h3>";
echo "<div style='background: #f0f8ff; padding: 20px; border-radius: 8px; margin: 20px 0;'>";
echo "<form method='POST' style='display: grid; gap: 15px; max-width: 400px;'>";
echo "<h4>🚀 Test Login Directly:</h4>";
echo "<input type='email' name='test_email' placeholder='Enter email' required style='padding: 10px; border: 1px solid #ddd; border-radius: 4px;'>";
echo "<input type='password' name='test_password' placeholder='Enter password' required style='padding: 10px; border: 1px solid #ddd; border-radius: 4px;'>";
echo "<button type='submit' name='test_login' style='background: #007cba; color: white; padding: 10px; border: none; border-radius: 4px; cursor: pointer;'>Test Login</button>";
echo "</form>";

if (isset($_POST['test_login'])) {
    $testEmail = $_POST['test_email'];
    $testPassword = $_POST['test_password'];
    
    echo "<div style='margin-top: 20px; padding: 15px; background: white; border-radius: 4px; border-left: 4px solid #007cba;'>";
    echo "<h5>🧪 Login Test Results for: $testEmail</h5>";
    
    $authResult = $user->authenticate($testEmail, $testPassword);
    if ($authResult['success']) {
        echo "<p style='color: green;'>✅ Login successful!</p>";
        echo "<p><strong>User:</strong> {$authResult['user']['name']}</p>";
        echo "<p><strong>Role:</strong> {$authResult['user']['role']}</p>";
        echo "<p><strong>Token:</strong> " . substr($authResult['user']['login_token'], 0, 20) . "...</p>";
    } else {
        echo "<p style='color: red;'>❌ Login failed: {$authResult['message']}</p>";
    }
    echo "</div>";
}

echo "</div>";

echo "<h3>6. Recommended Actions:</h3>";
echo "<div style='background: #fff3cd; padding: 20px; border-radius: 8px; margin: 20px 0;'>";
echo "<ol>";
echo "<li>If no users exist: <a href='create_users.php'>Create Test Users</a></li>";
echo "<li>If authentication fails: Check password hashing method</li>";
echo "<li>If login still doesn't work: Check frontend login code</li>";
echo "<li>Test login at: <a href='../frontend/public/index.html'>Frontend Application</a></li>";
echo "</ol>";
echo "</div>";

$conn->close();
?>

<script>
function testLogin(email) {
    // You can implement AJAX testing here if needed
    alert('Manual test: Try logging in with email: ' + email);
}
</script>

<style>
body { font-family: Arial, sans-serif; margin: 20px; }
h2, h3 { color: #333; }
table { width: 100%; }
th, td { padding: 8px; text-align: left; }
button { background: #007cba; color: white; border: none; padding: 5px 10px; border-radius: 3px; cursor: pointer; }
button:hover { background: #005a8a; }
</style>