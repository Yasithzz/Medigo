<?php
// filepath: c:\Users\User\Desktop\Medigo\project\Medigo\backend\api\Admin\recent-activities.php

require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../controllers/DashboardController.php';

$controller = new DashboardController($conn);
$controller->getRecentActivities();

$conn->close();
?>