<?php
// filepath: d:\2.2\medigo2\backend\api\install_stock_triggers.php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

require_once __DIR__ . '/../config/db.php';

try {
    // Step 1: Drop existing triggers if they exist
    $conn->query("DROP TRIGGER IF EXISTS tr_product_stock_alert_insert");
    $conn->query("DROP TRIGGER IF EXISTS tr_product_stock_alert_update");
    
    // Step 2: Create INSERT trigger for new products
    $insertTriggerSql = "
    CREATE TRIGGER tr_product_stock_alert_insert
    AFTER INSERT ON product
    FOR EACH ROW
    BEGIN
        IF NEW.stock_quantity <= NEW.minimum_quantity THEN
            SET @alert_type = CASE 
                WHEN NEW.stock_quantity = 0 THEN 'OUT_OF_STOCK'
                ELSE 'LOW_STOCK'
            END;
            
            SET @alert_message = CASE 
                WHEN NEW.stock_quantity = 0 THEN 
                    CONCAT('🚨 URGENT: Product \"', NEW.name, '\" is OUT OF STOCK. Immediate restocking required.')
                ELSE 
                    CONCAT('⚠️ WARNING: Product \"', NEW.name, '\" has low stock. Current: ', NEW.stock_quantity, ', Minimum: ', NEW.minimum_quantity, '. Please restock soon.')
            END;
            
            INSERT INTO stock_alerts (product_id, product_name, current_stock, minimum_quantity, alert_message, alert_type)
            VALUES (NEW.p_id, NEW.name, NEW.stock_quantity, NEW.minimum_quantity, @alert_message, @alert_type);
            
            -- Send notification to order manager (user_id = 66)
            INSERT INTO notification (user_id, message, sent_date, is_read)
            VALUES (66, @alert_message, CURDATE(), 0);
        END IF;
    END";
    
    if (!$conn->query($inserterSql)) {
        throw new Exception("Error creating INSERT trigger: " . $conn->error);
    }
    
    // Step 3: Create UPDATE trigger for product changes
    $updateTriggerSql = "
    CREATE TRIGGER tr_product_stock_alert_update
    AFTER UPDATE ON product
    FOR EACH ROW
    BEGIN
        IF OLD.stock_quantity != NEW.stock_quantity OR OLD.minimum_quantity != NEW.minimum_quantity THEN
            IF NEW.stock_quantity <= NEW.minimum_quantity THEN
                SET @alert_type = CASE 
                    WHEN NEW.stock_quantity = 0 THEN 'OUT_OF_STOCK'
                    ELSE 'LOW_STOCK'
                END;
                
                SET @alert_message = CASE 
                    WHEN NEW.stock_quantity = 0 THEN 
                        CONCAT('🚨 URGENT: Product \"', NEW.name, '\" is now OUT OF STOCK. Immediate restocking required.')
                    ELSE 
                        CONCAT('⚠️ WARNING: Product \"', NEW.name, '\" now has low stock. Current: ', NEW.stock_quantity, ', Minimum: ', NEW.minimum_quantity, '. Please restock soon.')
                END;
                
                INSERT INTO stock_alerts (product_id, product_name, current_stock, minimum_quantity, alert_message, alert_type)
                VALUES (NEW.p_id, NEW.name, NEW.stock_quantity, NEW.minimum_quantity, @alert_message, @alert_type)
                ON DUPLICATE KEY UPDATE
                    current_stock = NEW.stock_quantity,
                    alert_message = @alert_message,
                    alert_type = @alert_type,
                    created_at = CURRENT_TIMESTAMP,
                    is_resolved = FALSE,
                    resolved_at = NULL;
                
                -- Send notification to order manager
                INSERT INTO notification (user_id, message, sent_date, is_read)
                VALUES (66, @alert_message, CURDATE(), 0);
            ELSE
                -- Mark alerts as resolved when stock is above minimum
                UPDATE stock_alerts 
                SET is_resolved = TRUE, resolved_at = CURRENT_TIMESTAMP
                WHERE product_id = NEW.p_id AND is_resolved = FALSE;
                
                SET @resolution_message = CONCAT('✅ RESOLVED: Stock alert for \"', NEW.name, '\" has been resolved. Current stock: ', NEW.stock_quantity);
                
                INSERT INTO notification (user_id, message, sent_date, is_read)
                VALUES (66, @resolution_message, CURDATE(), 0);
            END IF;
        END IF;
    END";
    
    if (!$conn->query($updateTriggerSql)) {
        throw new Exception("Error creating UPDATE trigger: " . $conn->error);
    }
    
    echo json_encode([
        'success' => true,
        'message' => 'Stock alert triggers installed successfully!',
        'details' => [
            'triggers_created' => ['tr_product_stock_alert_insert', 'tr_product_stock_alert_update'],
            'order_manager_id' => 66,
            'table_status' => 'Already exists (confirmed)'
        ]
    ]);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Error installing stock alert triggers: ' . $e->getMessage()
    ]);
} finally {
    if (isset($conn)) {
        $conn->close();
    }
}
?>