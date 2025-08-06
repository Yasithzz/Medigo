<?php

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
            return;
        }
        
        $user_id = intval($_GET['user_id']);
        $userData = $this->user->getUserById($user_id);
        
        if ($userData) {
            $response = [
                'success' => true,
                'message' => 'Profile loaded successfully',
                'user' => $userData
            ];
            $this->sendResponse($response, 200);
        } else {
            $this->sendError('User not found', 404);
        }
    }
    
    public function updateProfile() {
        $data = $this->getInput();
        
        if (!isset($data['user_id'])) {
            $this->sendError('User ID is required', 400);
            return;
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
