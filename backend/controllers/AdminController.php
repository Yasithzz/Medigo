<?php
// filepath: c:\Users\User\Desktop\Medigo\project\Medigo\backend\controllers\AdminController.php

require_once __DIR__ . '/BaseController.php';
require_once __DIR__ . '/../models/User.php';

class AdminController extends BaseController {
    private $user;
    
    public function __construct($connection) {
        parent::__construct($connection);
        $this->user = new User($connection);
    }
    
    public function assignRole() {
        $data = $this->getInput();
        
        // Validate required fields
        if (empty($data['name']) || empty($data['email']) || empty($data['password']) || 
            empty($data['address']) || empty($data['tel_no']) || empty($data['role'])) {
            $this->sendError('Incomplete data. Please provide name, email, password, address, phone number, and role', 400);
        }
        
        $this->user->name = $data['name'];
        $this->user->email = $data['email'];
        $this->user->password = $data['password'];
        $this->user->address = $data['address'];
        $this->user->tel_no = $data['tel_no'];
        $this->user->role = $data['role'];
        
        $result = $this->user->create();
        
        if ($result['success']) {
            // Try to send email if enabled
            $emailSent = $this->sendCredentialsEmail($data);
            
            $response = [
                'message' => $emailSent ? 
                    'User created successfully and credentials sent to email' : 
                    'User created successfully but email sending failed',
                'email_sent' => $emailSent
            ];
            
            $this->sendResponse($response, 201);
        } else {
            $status_code = ($result['message'] === 'Email already exists') ? 409 : 400;
            $this->sendError($result['message'], $status_code);
        }
    }
    
    private function sendCredentialsEmail($data) {
        $email_config_path = __DIR__ . '/../config/email_config.php';
        
        if (!file_exists($email_config_path)) {
            return false;
        }
        
        try {
            require_once $email_config_path;
            
            if (function_exists('sendAccountCredentials')) {
                return sendAccountCredentials(
                    $data['email'], 
                    $data['name'], 
                    $data['email'], 
                    $data['password'], 
                    $data['role']
                );
            }
        } catch (Exception $e) {
            error_log("Email sending exception: " . $e->getMessage());
        }
        
        return false;
    }
}
?>