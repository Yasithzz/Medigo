<?php

require_once __DIR__ . '/BaseController.php';
require_once __DIR__ . '/../models/User.php';

class AuthController extends BaseController {
    private $user;
    
    // Define valid user roles
    private $validRoles = [
        'super_admin',
        'delivery_manager', 
        'inventory_manager',
        'order_manager',
        'customer',
        'visitor' // For non-logged users
    ];
    
    // Define dashboard routes for each role
    private $roleRoutes = [
        'super_admin' => '/admin-dashboard',
        'delivery_manager' => '/delivery-dashboard',
        'inventory_manager' => '/inventory-dashboard',
        'order_manager' => '/order-dashboard',
        'customer' => '/customer-dashboard',
        'visitor' => '/' // Home page for visitors
    ];
    
    // Define interface themes for each role
    private $roleThemes = [
        'super_admin' => 'blue',
        'delivery_manager' => 'orange',
        'inventory_manager' => 'purple',
        'order_manager' => 'green',
        'customer' => 'teal',
        'visitor' => 'default'
    ];
    
    public function __construct($connection) {
        parent::__construct($connection);
        $this->user = new User($connection);
    }
    
    public function signup() {
        $data = $this->getInput();
        
        // Validate role
        $role = $data['role'] ?? 'customer';
        if (!in_array($role, $this->validRoles) || $role === 'visitor') {
            $this->sendError('Invalid user role provided', 400);
            return;
        }
        
        $this->user->name = $data['name'] ?? '';
        $this->user->email = $data['email'] ?? '';
        $this->user->password = $data['password'] ?? '';
        $this->user->address = $data['address'] ?? '';
        $this->user->tel_no = $data['tel_no'] ?? '';
        $this->user->role = $role;
        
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
        
        // Validate input
        if (empty($data['email']) || empty($data['password'])) {
            $this->sendError('Email and password are required', 400);
            return;
        }
        
        $email = trim($data['email']);
        $password = trim($data['password']);
        
        // Validate email format
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $this->sendError('Invalid email format', 400);
            return;
        }
        
        $result = $this->user->authenticate($email, $password);
        
        if ($result['success']) {
            $userRole = $result['user']['role'];
            
            // Validate user role exists in our system
            if (!in_array($userRole, $this->validRoles) || $userRole === 'visitor') {
                $this->sendError('User role not recognized. Please contact administrator.', 403);
                return;
            }
            
            // Get dashboard route and theme for user role
            $dashboardRoute = $this->getDashboardRoute($userRole);
            $roleTheme = $this->getRoleTheme($userRole);
            
            // Build response with role-based information
            $response = [
                'message' => 'Login successful',
                'status' => 'success',
                'user' => [
                    'user_id' => $result['user']['user_id'],
                    'name' => $result['user']['name'],
                    'email' => $result['user']['email'],
                    'role' => $userRole,
                    'login_token' => $result['user']['login_token']
                ],
                'dashboard' => [
                    'route' => $dashboardRoute,
                    'theme' => $roleTheme,
                    'permissions' => $this->getRolePermissions($userRole)
                ],
                'redirect_url' => $dashboardRoute
            ];
            
            $this->sendResponse($response, 200);
        } else {
            $this->sendError('Invalid email or password. Please check your credentials and try again.', 401);
        }
    }
    
    /**
     * Get dashboard route based on user role
     */
    private function getDashboardRoute($role) {
        return $this->roleRoutes[$role] ?? '/';
    }
    
    /**
     * Get theme based on user role
     */
    private function getRoleTheme($role) {
        return $this->roleThemes[$role] ?? 'default';
    }
    
    /**
     * Get permissions/capabilities for each role
     */
    private function getRolePermissions($role) {
        $permissions = [
            'super_admin' => [
                'manage_users' => true,
                'manage_products' => true,
                'view_orders' => true,
                'view_sales' => true,
                'assign_roles' => true,
                'view_dashboard' => true,
                'manage_system' => true,
                'change_user_roles' => true
            ],
            'delivery_manager' => [
                'view_deliveries' => true,
                'update_delivery_status' => true,
                'manage_routes' => true,
                'view_dashboard' => true,
                'scan_packages' => true,
                'update_location' => true
            ],
            'inventory_manager' => [
                'manage_inventory' => true,
                'view_products' => true,
                'view_orders' => true,
                'view_reports' => true,
                'stock_alerts' => true,
                'view_dashboard' => true,
                'generate_reports' => true
            ],
            'order_manager' => [
                'manage_inventory' => true,
                'manage_products' => true,
                'view_orders' => true,
                'process_orders' => true,
                'view_reports' => true,
                'stock_alerts' => true,
                'view_dashboard' => true,
                'approve_orders' => true
            ],
            'customer' => [
                'place_orders' => true,
                'view_order_history' => true,
                'update_profile' => true,
                'track_orders' => true,
                'write_reviews' => true,
                'view_products' => true
            ],
            'visitor' => [
                'view_products' => true,
                'view_public_pages' => true
            ]
        ];
        
        return $permissions[$role] ?? [];
    }
    
    /**
     * Get visitor session (for non-logged users)
     */
    public function getVisitorSession() {
        $response = [
            'status' => 'success',
            'message' => 'Visitor session',
            'user' => [
                'role' => 'visitor',
                'name' => 'Guest User'
            ],
            'dashboard' => [
                'route' => '/',
                'theme' => 'default',
                'permissions' => $this->getRolePermissions('visitor')
            ]
        ];
        
        $this->sendResponse($response, 200);
    }
    
    /**
     * Validate user session and role
     */
    public function validateSession() {
        $data = $this->getInput();
        $token = $data['login_token'] ?? '';
        $user_id = $data['user_id'] ?? '';
        
        if (empty($token) || empty($user_id)) {
            $this->sendError('Session validation requires token and user ID', 400);
            return;
        }
        
        $user = $this->user->getUserById($user_id);
        
        if ($user) {
            $response = [
                'status' => 'success',
                'message' => 'Session valid',
                'user' => [
                    'user_id' => $user['user_id'],
                    'name' => $user['username'],
                    'email' => $user['email'],
                    'role' => $user['role'] ?? 'customer'
                ],
                'dashboard' => [
                    'route' => $this->getDashboardRoute($user['role'] ?? 'customer'),
                    'theme' => $this->getRoleTheme($user['role'] ?? 'customer'),
                    'permissions' => $this->getRolePermissions($user['role'] ?? 'customer')
                ]
            ];
            $this->sendResponse($response, 200);
        } else {
            $this->sendError('Invalid session', 401);
        }
    }
    
    /**
     * Change user role (only for super_admin)
     */
    public function changeUserRole() {
        $data = $this->getInput();
        $requester_role = $data['requester_role'] ?? '';
        $target_user_id = $data['target_user_id'] ?? '';
        $new_role = $data['new_role'] ?? '';
        
        // Only super_admin can change roles
        if ($requester_role !== 'super_admin') {
            $this->sendError('Unauthorized: Only super admin can change user roles', 403);
            return;
        }
        
        if (empty($target_user_id) || empty($new_role)) {
            $this->sendError('Target user ID and new role are required', 400);
            return;
        }
        
        if (!in_array($new_role, $this->validRoles) || $new_role === 'visitor') {
            $this->sendError('Invalid role provided', 400);
            return;
        }
        
        $result = $this->user->updateUserRole($target_user_id, $new_role);
        
        if ($result['success']) {
            $this->sendResponse([
                'message' => $result['message'],
                'new_dashboard_route' => $this->getDashboardRoute($new_role)
            ], 200);
        } else {
            $this->sendError($result['message'], 400);
        }
    }
}
?>