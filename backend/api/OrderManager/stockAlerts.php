<?php
// filepath: d:\2.2\medigo2\backend\api\OrderManager\stockAlerts.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json");

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once __DIR__ . '/../../config/db.php';

try {
    switch ($_SERVER['REQUEST_METHOD']) {
        case 'GET':
            handleGetAlerts();
            break;
        case 'PUT':
            handleResolveAlert();
            break;
        default:
            throw new Exception('Method not allowed');
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Error: ' . $e->getMessage()
    ]);
}

function handleGetAlerts() {
    global $conn;
    
    $status = $_GET['status'] ?? 'active'; // 'active', 'resolved', 'all'
    $type = $_GET['type'] ?? 'all'; // 'LOW_STOCK', 'OUT_OF_STOCK', 'all'
    
    $sql = "SELECT 
                sa.alert_id,
                sa.product_id,
                sa.product_name,
                sa.current_stock,
                sa.minimum_quantity,
                sa.alert_message,
                sa.alert_type,
                sa.created_at,
                sa.is_resolved,
                sa.resolved_at,
                p.category,
                p.price,
                p.image
            FROM stock_alerts sa
            LEFT JOIN product p ON sa.product_id = p.p_id
            WHERE 1=1";
    
    $params = [];
    $types = "";
    
    // Filter by status
    if ($status === 'active') {
        $sql .= " AND sa.is_resolved = FALSE";
    } elseif ($status === 'resolved') {
        $sql .= " AND sa.is_resolved = TRUE";
    }
    
    // Filter by alert type
    if ($type !== 'all') {
        $sql .= " AND sa.alert_type = ?";
        $params[] = $type;
        $types .= "s";
    }
    
    $sql .= " ORDER BY sa.created_at DESC";
    
    $stmt = $conn->prepare($sql);
    if (!empty($params)) {
        $stmt->bind_param($types, ...$params);
    }
    $stmt->execute();
    $result = $stmt->get_result();
    
    $alerts = [];
    while ($row = $result->fetch_assoc()) {
        $alerts[] = [
            'alert_id' => (int)$row['alert_id'],
            'product_id' => (int)$row['product_id'],
            'product_name' => $row['product_name'],
            'current_stock' => (int)$row['current_stock'],
            'minimum_quantity' => (int)$row['minimum_quantity'],
            'alert_message' => $row['alert_message'],
            'alert_type' => $row['alert_type'],
            'created_at' => $row['created_at'],
            'is_resolved' => (bool)$row['is_resolved'],
            'resolved_at' => $row['resolved_at'],
            'category' => $row['category'],
            'price' => $row['price'] ? (float)$row['price'] : null,
            'image' => $row['image']
        ];
    }
    
    echo json_encode([
        'success' => true,
        'alerts' => $alerts,
        'count' => count($alerts)
    ]);
}

function handleResolveAlert() {
    global $conn;
    
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!isset($input['alert_id'])) {
        throw new Exception('Alert ID is required');
    }
    
    $alert_id = (int)$input['alert_id'];
    
    $sql = "UPDATE stock_alerts SET is_resolved = TRUE, resolved_at = CURRENT_TIMESTAMP WHERE alert_id = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("i", $alert_id);
    
    if ($stmt->execute()) {
        if ($stmt->affected_rows > 0) {
            echo json_encode([
                'success' => true,
                'message' => 'Alert resolved successfully'
            ]);
        } else {
            throw new Exception('Alert not found or already resolved');
        }
    } else {
        throw new Exception('Failed to resolve alert');
    }
}

$conn->close();
?>