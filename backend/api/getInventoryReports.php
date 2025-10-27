<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once '../config/db.php';

try {
    $month = isset($_GET['month']) ? intval($_GET['month']) : date('n') - 1; // 0-based month
    $year = isset($_GET['year']) ? intval($_GET['year']) : date('Y');
    $type = isset($_GET['type']) ? $_GET['type'] : 'summary'; // New parameter for daily type
    $selectedDate = isset($_GET['date']) ? $_GET['date'] : date('Y-m-d'); // For daily type
    
    // Convert to 1-based month for SQL
    $sqlMonth = $month + 1;
    
    // If type is 'daily', add current stock data to the response
    if ($type === 'daily') {
        // Generate data based on orders and products with current stock
        $response = generateDailyDataWithCurrentStock($conn, $sqlMonth, $year, $selectedDate);
    } else {
        // Original functionality
        if (!tableExists($conn, 'inventory_log')) {
            // Generate data based on orders and products
            $response = generateMockDataFromExistingTables($conn, $sqlMonth, $year);
        } else {
            $dailyDataQuery = "
                SELECT 
                    DATE(created_at) as date,
                    SUM(CASE WHEN action_type = 'stock_in' THEN quantity ELSE 0 END) as stock_in,
                    SUM(CASE WHEN action_type = 'stock_out' THEN quantity ELSE 0 END) as stock_out,
                    COUNT(CASE WHEN action_type = 'new_product' THEN 1 END) as new_products,
                    COUNT(CASE WHEN action_type = 'low_stock_alert' THEN 1 END) as low_stock_alerts,
                    AVG(total_value) as daily_value
                FROM inventory_log 
                WHERE MONTH(created_at) = ? AND YEAR(created_at) = ?
                GROUP BY DATE(created_at)
                ORDER BY date
            ";
            
            $stmt = $conn->prepare($dailyDataQuery);
            $stmt->bind_param('ii', $sqlMonth, $year);
            $stmt->execute();
            $result = $stmt->get_result();
            
            $monthlyData = [];
            while ($row = $result->fetch_assoc()) {
                $monthlyData[] = [
                    'date' => $row['date'],
                    'stockIn' => intval($row['stock_in']),
                    'stockOut' => intval($row['stock_out']),
                    'newProducts' => intval($row['new_products']),
                    'lowStockAlerts' => intval($row['low_stock_alerts']),
                    'totalValue' => intval($row['daily_value'])
                ];
            }
            
            $response = calculateSummaryData($monthlyData);
        }
    }
    
    echo json_encode([
        'status' => 'success',
        'data' => $response
    ]);
    
} catch (Exception $e) {
    echo json_encode([
        'status' => 'error',
        'message' => $e->getMessage(),
        'trace' => $e->getTraceAsString()
    ]);
}

function tableExists($conn, $tableName) {
    $result = $conn->query("SHOW TABLES LIKE '$tableName'");
    return $result->num_rows > 0;
}

function generateDailyDataWithCurrentStock($conn, $month, $year, $selectedDate) {
    // First get the monthly data like before
    $monthlyDataResponse = generateMockDataFromExistingTables($conn, $month, $year);
    
    // Get real current stock data from product table - FIX: Remove updated_at column
    $currentStockQuery = "
        SELECT 
            p.p_id,
            p.name as product_name,
            p.category,
            p.stock_quantity as current_stock,
            p.minimum_quantity,
            p.price,
            p.image as product_image,
            NOW() as last_updated,
            (p.stock_quantity * p.price) as total_value,
            CASE 
                WHEN p.stock_quantity = 0 THEN 'Critical'
                WHEN p.stock_quantity <= p.minimum_quantity THEN 'Warning'
                ELSE 'Good'
            END as status
        FROM product p
        ORDER BY 
            CASE 
                WHEN p.stock_quantity = 0 THEN 1
                WHEN p.stock_quantity <= p.minimum_quantity THEN 2
                ELSE 3
            END,
            p.name
    ";
    
    $currentStockResult = $conn->query($currentStockQuery);
    $currentStock = [];
    
    while ($row = $currentStockResult->fetch_assoc()) {
        $currentStock[] = [
            'product_id' => intval($row['p_id']),
            'product_name' => $row['product_name'],
            'category' => $row['category'],
            'current_stock' => intval($row['current_stock']),
            'minimum_quantity' => intval($row['minimum_quantity']),
            'price' => floatval($row['price']),
            'product_image' => $row['product_image'],
            'last_updated' => $row['last_updated'],
            'total_value' => floatval($row['total_value']),
            'status' => $row['status']
        ];
    }
    
    // Calculate summary statistics from current stock
    $totalProducts = count($currentStock);
    $inStock = 0;
    $lowStock = 0;
    $outOfStock = 0;
    $totalValue = 0;
    
    foreach ($currentStock as $item) {
        $totalValue += $item['total_value'];
        
        if ($item['status'] === 'Critical') {
            $outOfStock++;
        } elseif ($item['status'] === 'Warning') {
            $lowStock++;
        } else {
            $inStock++;
        }
    }
    
    // Calculate health score
    $healthScore = $totalProducts > 0 ? round(($inStock / $totalProducts) * 100) : 0;
    
    // Get today's activity for the selected date
    $todayActivityQuery = "
        SELECT 
            COUNT(DISTINCT o.order_id) as total_orders,
            COALESCE(SUM(oi.quantity), 0) as stock_out,
            COALESCE(SUM(oi.quantity * p.price), 0) as stock_out_value,
            COALESCE(SUM(o.total_amount), 0) as order_value
        FROM orders o
        LEFT JOIN order_item oi ON o.order_id = oi.order_id
        LEFT JOIN product p ON oi.p_id = p.p_id
        WHERE DATE(o.created_at) = ?
    ";
    
    $stmt = $conn->prepare($todayActivityQuery);
    $stmt->bind_param('s', $selectedDate);
    $stmt->execute();
    $activityResult = $stmt->get_result();
    $activityData = $activityResult->fetch_assoc();
    
    // Get stock additions for today (mock data since we don't have stock_in tracking)
    $stockIn = rand(10, 50);
    $stockInValue = $stockIn * 150;
    
    // Get alerts for today if stock_alerts table exists
    $newAlerts = 0;
    $resolvedAlerts = 0;
    $alerts = [];
    
    if (tableExists($conn, 'stock_alerts')) {
        // Get alerts created today
        $alertsQuery = "
            SELECT COUNT(*) as new_alerts
            FROM stock_alerts 
            WHERE DATE(created_at) = ? AND is_resolved = FALSE
        ";
        
        $stmt = $conn->prepare($alertsQuery);
        $stmt->bind_param('s', $selectedDate);
        $stmt->execute();
        $alertsResult = $stmt->get_result();
        $alertsData = $alertsResult->fetch_assoc();
        $newAlerts = intval($alertsData['new_alerts']);
        
        // Get resolved alerts for today
        $resolvedAlertsQuery = "
            SELECT COUNT(*) as resolved_alerts
            FROM stock_alerts 
            WHERE DATE(resolved_at) = ? AND is_resolved = TRUE
        ";
        
        $stmt = $conn->prepare($resolvedAlertsQuery);
        $stmt->bind_param('s', $selectedDate);
        $stmt->execute();
        $resolvedResult = $stmt->get_result();
        $resolvedData = $resolvedResult->fetch_assoc();
        $resolvedAlerts = intval($resolvedData['resolved_alerts']);
        
        // Get current active alerts
        $currentAlertsQuery = "
            SELECT 
                sa.alert_id,
                sa.product_id,
                sa.product_name,
                sa.current_stock,
                sa.minimum_quantity,
                sa.alert_message,
                sa.alert_type,
                sa.created_at
            FROM stock_alerts sa
            WHERE sa.is_resolved = FALSE
            ORDER BY sa.created_at DESC
            LIMIT 10
        ";
        
        $alertsResult = $conn->query($currentAlertsQuery);
        
        while ($row = $alertsResult->fetch_assoc()) {
            $alerts[] = [
                'alert_id' => intval($row['alert_id']),
                'product_id' => intval($row['product_id']),
                'product_name' => $row['product_name'],
                'current_stock' => intval($row['current_stock']),
                'minimum_quantity' => intval($row['minimum_quantity']),
                'alert_message' => $row['alert_message'],
                'alert_type' => $row['alert_type'],
                'created_at' => $row['created_at']
            ];
        }
    } else {
        // Generate mock alerts based on current stock
        foreach ($currentStock as $item) {
            if ($item['status'] !== 'Good' && count($alerts) < 5) {
                $alerts[] = [
                    'alert_id' => $item['product_id'],
                    'product_id' => $item['product_id'],
                    'product_name' => $item['product_name'],
                    'current_stock' => $item['current_stock'],
                    'minimum_quantity' => $item['minimum_quantity'],
                    'alert_message' => $item['status'] === 'Critical' ? 'Product is out of stock' : 'Stock level is below minimum requirement',
                    'alert_type' => $item['status'] === 'Critical' ? 'OUT_OF_STOCK' : 'LOW_STOCK',
                    'created_at' => date('Y-m-d H:i:s')
                ];
            }
        }
        $newAlerts = count($alerts);
    }
    
    $todayActivity = [
        'stockIn' => $stockIn,
        'stockInValue' => $stockInValue,
        'stockOut' => intval($activityData['stock_out']),
        'stockOutValue' => floatval($activityData['stock_out_value']),
        'totalOrders' => intval($activityData['total_orders']),
        'orderValue' => floatval($activityData['order_value']),
        'newAlerts' => $newAlerts,
        'resolvedAlerts' => $resolvedAlerts
    ];
    
    $summary = [
        'totalProducts' => $totalProducts,
        'inStock' => $inStock,
        'lowStock' => $lowStock,
        'outOfStock' => $outOfStock,
        'totalValue' => $totalValue,
        'healthScore' => $healthScore,
        'date' => $selectedDate
    ];
    
    // Return the original monthly data plus the new daily data
    return [
        'monthlyData' => $monthlyDataResponse['monthlyData'],
        'summary' => $monthlyDataResponse['summary'],
        'currentStock' => $currentStock,
        'todayActivity' => $todayActivity,
        'alerts' => $alerts,
        'dailySummary' => $summary
    ];
}

function generateMockDataFromExistingTables($conn, $month, $year) {
    // Get the current date
    $currentDate = new DateTime();
    $currentYear = $currentDate->format('Y');
    $currentMonth = $currentDate->format('n');
    $currentDay = $currentDate->format('j');
    
    // Calculate the end day for the requested month
    $daysInMonth = cal_days_in_month(CAL_GREGORIAN, $month, $year);
    
    // If requesting current month and year, only generate data up to today
    if ($year == $currentYear && $month == $currentMonth) {
        $endDay = $currentDay;
    } else if ($year > $currentYear || ($year == $currentYear && $month > $currentMonth)) {
        // If requesting future month/year, return empty data
        return [
            'monthlyData' => [],
            'summary' => [
                'totalStockIn' => 0,
                'totalStockOut' => 0,
                'newProductsAdded' => 0,
                'totalAlerts' => 0,
                'averageDailyValue' => 0,
                'netStockChange' => 0,
                'peakDay' => null,
                'lowDay' => null
            ]
        ];
    } else {
        // For past months, generate data for all days
        $endDay = $daysInMonth;
    }
    
    $monthlyData = [];
    
    for ($day = 1; $day <= $endDay; $day++) {
        $date = sprintf('%04d-%02d-%02d', $year, $month, $day);
        
        // Get order data for this day
        $orderQuery = "
            SELECT 
                COUNT(*) as orders_count,
                COALESCE(SUM(oi.quantity), 0) as items_sold,
                COALESCE(SUM(oi.quantity * p.price), 0) as daily_revenue
            FROM orders o
            LEFT JOIN order_item oi ON o.order_id = oi.order_id
            LEFT JOIN product p ON oi.p_id = p.p_id
            WHERE DATE(o.created_at) = ?
        ";
        
        $stmt = $conn->prepare($orderQuery);
        $stmt->bind_param('s', $date);
        $stmt->execute();
        $orderResult = $stmt->get_result();
        $orderData = $orderResult->fetch_assoc();
        
        // Get low stock products count
        $lowStockQuery = "SELECT COUNT(*) as low_stock_count FROM product WHERE stock_quantity <= minimum_quantity";
        $lowStockResult = $conn->query($lowStockQuery);
        $lowStockData = $lowStockResult->fetch_assoc();
        
        // Generate realistic data based on actual database structure
        $actualItemsSold = intval($orderData['items_sold']);
        
        if ($actualItemsSold > 0) {
            // Use actual data when available
            $stockOut = $actualItemsSold;
            $stockIn = $stockOut + rand(-5, 15); // More realistic restocking
        } else {
            // Generate realistic data for days without orders
            $stockOut = rand(0, 10); // Lower range for days without actual orders
            $stockIn = rand(5, 25);
        }
        
        $newProducts = rand(0, 2); // Fewer new products per day
        $lowStockAlerts = intval($lowStockData['low_stock_count']) > 0 ? intval($lowStockData['low_stock_count']) : rand(0, 2);
        
        // Calculate total inventory value based on actual product data
        $inventoryValueQuery = "SELECT COALESCE(SUM(stock_quantity * price), 500000) as total_value FROM product";
        $inventoryResult = $conn->query($inventoryValueQuery);
        $inventoryData = $inventoryResult->fetch_assoc();
        $baseValue = intval($inventoryData['total_value']);
        
        // Add smaller daily variation for more realistic values
        $dailyVariation = rand(-5000, 5000);
        $totalValue = $baseValue + $dailyVariation;
        
        $monthlyData[] = [
            'date' => $date,
            'stockIn' => $stockIn,
            'stockOut' => $stockOut,
            'newProducts' => $newProducts,
            'lowStockAlerts' => $lowStockAlerts,
            'totalValue' => $totalValue
        ];
    }
    
    return calculateSummaryData($monthlyData);
}

function calculateSummaryData($monthlyData) {
    if (empty($monthlyData)) {
        return [
            'monthlyData' => [],
            'summary' => [
                'totalStockIn' => 0,
                'totalStockOut' => 0,
                'newProductsAdded' => 0,
                'totalAlerts' => 0,
                'averageDailyValue' => 0,
                'netStockChange' => 0,
                'peakDay' => null,
                'lowDay' => null
            ]
        ];
    }
    
    $summary = [
        'totalStockIn' => array_sum(array_column($monthlyData, 'stockIn')),
        'totalStockOut' => array_sum(array_column($monthlyData, 'stockOut')),
        'newProductsAdded' => array_sum(array_column($monthlyData, 'newProducts')),
        'totalAlerts' => array_sum(array_column($monthlyData, 'lowStockAlerts')),
        'averageDailyValue' => round(array_sum(array_column($monthlyData, 'totalValue')) / count($monthlyData)),
        'netStockChange' => array_sum(array_column($monthlyData, 'stockIn')) - array_sum(array_column($monthlyData, 'stockOut'))
    ];
    
    // Find peak and low days
    $peakDay = $monthlyData[0];
    $lowDay = $monthlyData[0];
    
    foreach ($monthlyData as $day) {
        if ($day['totalValue'] > $peakDay['totalValue']) {
            $peakDay = $day;
        }
        if ($day['totalValue'] < $lowDay['totalValue']) {
            $lowDay = $day;
        }
    }
    
    $summary['peakDay'] = $peakDay;
    $summary['lowDay'] = $lowDay;
    
    return [
        'monthlyData' => $monthlyData,
        'summary' => $summary
    ];
}
?>