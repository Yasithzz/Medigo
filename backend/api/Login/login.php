<?php
// filepath: c:\Users\User\Desktop\Medigo\project\Medigo\backend\api\Login\login.php

require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../controllers/AuthController.php';

$controller = new AuthController($conn);
$controller->login();

$conn->close();
?>