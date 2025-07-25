<?php
// filepath: c:\Users\User\Desktop\Medigo\project\Medigo\backend\api\Admin\assignroles.php

require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../controllers/AdminController.php';

$controller = new AdminController($conn);
$controller->assignRole();

$conn->close();
?>