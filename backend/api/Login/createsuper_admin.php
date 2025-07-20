<?php
header("Content-Type: application/json");
require_once __DIR__ . '/../../config/db.php';

$name = 'Yasitha Subasingha';
$email = 'syps2002@gmail.com';
$plainPassword = 'syps20020817';
$plainPassword = trim($plainPassword);
$debug_log = 'Super Admin plain password (trimmed): ' . $plainPassword;
error_log($debug_log);
$address = 'Bothalegama, Bulathsinhala';
$role = 'super_admin';


// Delete any existing super admin user to allow forced recreation
$delete = $conn->prepare("DELETE FROM user WHERE role = 'super_admin' OR role = 'superadmin'");
$delete->execute();
$delete->close();

$hashedPassword = password_hash($plainPassword, PASSWORD_DEFAULT);
$debug_hash_log = 'Super Admin password hash: ' . $hashedPassword;
error_log($debug_hash_log);

$stmt = $conn->prepare("INSERT INTO user (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)");
$stmt->bind_param("sssss", $name, $email, $hashedPassword, $address, $role);

if ($stmt->execute()) {
    echo json_encode([
        "message" => "Super Admin created successfully",
        "hashedPassword" => $hashedPassword
    ]);
} else {
    echo json_encode([
        "message" => "Failed to create Super Admin",
        "error" => $stmt->error
    ]);
}

$stmt->close();
$conn->close();
?>
