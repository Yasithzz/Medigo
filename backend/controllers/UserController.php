<?php
// filepath: c:\Users\User\Desktop\Medigo\project\Medigo\backend\controllers\UserController.php

require_once __DIR__ . '/BaseController.php';
require_once __DIR__ . '/../models/User.php';

class UserController extends BaseController {
    private $user;
    
    public function __construct($connection) {
        parent::__construct($connection);
        $this->user = new User($connection);
    }
    
    public function getProfile() {
        if (!isset($_GET['user_id'])) {
            $this->sendError('User ID is required', 400);
        }
        
        $user_id = intval($_GET['user_id']);
        $result = $this->user->getUserById($user_id);
        
        if ($result['success']) {
            $this->sendResponse($result, 200);
        } else {
            $this->sendError($result['message'], 404);
        }
    }
    
    public function updateProfile() {
        $data = $this->getInput();
        
        if (!isset($data['user_id'])) {
            $this->sendError('User ID is required', 400);
        }
        
        $user_id = intval($data['user_id']);
        $result = $this->user->updateProfile($user_id, $data);
        
        if ($result['success']) {
            $this->sendResponse($result, 200);
        } else {
            $this->sendError($result['message'], 400);
        }
    }
}
?>