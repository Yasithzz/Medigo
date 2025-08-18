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
        try {
            if (!isset($_GET['user_id'])) {
                $this->sendError('User ID is required', 400);
                return;
            }
            
            $user_id = intval($_GET['user_id']);
            error_log("UserController::getProfile - Fetching for user_id: " . $user_id);
            
            $userData = $this->user->getUserById($user_id);
            
            if ($userData) {
                $response = [
                    'success' => true,
                    'message' => 'Profile loaded successfully',
                    'user' => $userData
                ];
                error_log("UserController::getProfile - Success: " . json_encode($response));
                $this->sendResponse($response, 200);
            } else {
                error_log("UserController::getProfile - User not found for ID: " . $user_id);
                $this->sendError('User not found', 404);
            }
        } catch (Exception $e) {
            error_log("UserController::getProfile - Exception: " . $e->getMessage());
            $this->sendError('Error fetching profile: ' . $e->getMessage(), 500);
        }
    }
    
    public function updateProfile() {
        try {
            $data = $this->getInput();
            error_log("UserController::updateProfile - Input data: " . json_encode($data));
            
            if (!isset($data['user_id'])) {
                $this->sendError('User ID is required', 400);
                return;
            }
            
            $user_id = intval($data['user_id']);
            error_log("UserController::updateProfile - Updating user_id: " . $user_id);
            
            $result = $this->user->updateProfile($user_id, $data);
            error_log("UserController::updateProfile - Result: " . json_encode($result));
            
            if ($result['success']) {
                $this->sendResponse($result, 200);
            } else {
                $this->sendError($result['message'], 400);
            }
        } catch (Exception $e) {
            error_log("UserController::updateProfile - Exception: " . $e->getMessage());
            $this->sendError('Error updating profile: ' . $e->getMessage(), 500);
        }
    }
}
?>