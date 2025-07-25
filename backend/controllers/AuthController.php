<?php
// filepath: c:\Users\User\Desktop\Medigo\project\Medigo\backend\controllers\AuthController.php

require_once __DIR__ . '/BaseController.php';
require_once __DIR__ . '/../models/User.php';

class AuthController extends BaseController {
    private $user;
    
    public function __construct($connection) {
        parent::__construct($connection);
        $this->user = new User($connection);
    }
    
    public function signup() {
        $data = $this->getInput();
        
        $this->user->name = $data['name'] ?? '';
        $this->user->email = $data['email'] ?? '';
        $this->user->password = $data['password'] ?? '';
        $this->user->address = $data['address'] ?? '';
        $this->user->tel_no = $data['tel_no'] ?? '';
        $this->user->role = $data['role'] ?? 'customer';
        
        $result = $this->user->create();
        
        if ($result['success']) {
            $this->sendResponse(['message' => $result['message']], 201);
        } else {
            $status_code = ($result['message'] === 'Email already exists') ? 409 : 400;
            $this->sendResponse(['message' => $result['message']], $status_code);
        }
    }
    
    public function login() {
        $data = $this->getInput();
        
        if (empty($data['email']) || empty($data['password'])) {
            $this->sendError('Email and password are required', 400);
        }
        
        $result = $this->user->authenticate(trim($data['email']), trim($data['password']));
        
        if ($result['success']) {
            $response = [
                'message' => $result['message'],
                'status' => 'success',
                'role' => $result['user']['role'],
                'user_id' => $result['user']['user_id'],
                'name' => $result['user']['name'],
                'email' => $result['user']['email'],
                'login_token' => $result['user']['login_token'],
                'showAdminDashboard' => $result['user']['showAdminDashboard']
            ];
            $this->sendResponse($response, 200);
        } else {
            $this->sendError($result['message'], 401);
        }
    }
}
?>