<?php
header("Content-Type: application/json");
require_once __DIR__ . '/../../config/db.php';

$name = 'Yasitha Subasingha';
$email = 'yasithaprabodhana2002@gmail.com';
$plainPassword = 'syps2002';
$plainPassword = trim($plainPassword);
$debug_log = 'Super Admin plain password (trimmed): ' . $plainPassword;
error_log($debug_log);
$address = 'Bothalegama, Bulathsinhala';
$tel_no = '0752189332'; 
$role = 'super_admin';


$delete = $conn->prepare("DELETE FROM user WHERE role = 'super_admin' OR role = 'superadmin'");
$delete->execute();
$delete->close();

$hashedPassword = password_hash($plainPassword, PASSWORD_DEFAULT);
$debug_hash_log = 'Super Admin password hash: ' . $hashedPassword;
error_log($debug_hash_log);

$stmt = $conn->prepare("INSERT INTO user (name, email, password, address, tel_no, role) VALUES (?, ?, ?, ?, ?, ?)");
$stmt->bind_param("ssssss", $name, $email, $hashedPassword, $address, $tel_no, $role);

if ($stmt->execute()) {
    echo json_encode([
        "message" => "Super Admin created successfully",
        "name" => $name,
        "email" => $email,
        "tel_no" => $tel_no,
        "role" => $role,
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
