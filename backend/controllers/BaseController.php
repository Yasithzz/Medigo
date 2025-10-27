<?php
// filepath: d:\2.2\medigo2\backend\controllers\BaseController.php

class BaseController {
    protected $conn;
    
    public function __construct($connection) {
        $this->conn = $connection;
        $this->setHeaders();
    }
    
    protected function setHeaders() {
        header('Content-Type: application/json');
        header('Access-Control-Allow-Origin: *');
        header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type, Authorization');
        
        if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
            http_response_code(200);
            exit();
        }
    }
    
    protected function sendResponse($data, $status_code = 200) {
        http_response_code($status_code);
        echo json_encode($data);
        exit();
    }
    
    protected function sendError($message, $status_code = 400) {
        http_response_code($status_code);
        echo json_encode(['message' => $message, 'status' => 'error']);
        exit();
    }
    
    protected function getInput() {
        $method = $_SERVER['REQUEST_METHOD'];
        
        if ($method === 'POST') {
            $data = $_POST;
            if (empty($data)) {
                $raw = file_get_contents("php://input");
                $json = json_decode($raw, true);
                if ($json) {
                    $data = $json;
                }
            }
            return $data;
        } elseif ($method === 'PUT' || $method === 'DELETE') {
            // FIXED: Handle JSON data for PUT and DELETE requests
            $raw = file_get_contents("php://input");
            $json = json_decode($raw, true);
            if ($json) {
                return $json;
            }
            return [];
        }
        
        return $_GET;
    }
}
?>