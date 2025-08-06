<?php
// filepath: c:\Users\User\Desktop\Medigo\project\Medigo\backend\api\Admin\editProfile.php

require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../controllers/UserController.php';

$controller = new UserController($conn);

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $controller->getProfile();
} else if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $controller->updateProfile();
}

$conn->close();
?>s