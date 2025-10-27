<?php


header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit(0);
}

require_once '../config/db.php';
require_once '../config/email.php'; // Include email functionality

try {
    // Get JSON input
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!isset($input['order_id']) || !isset($input['status'])) {
        throw new Exception('Order ID and status are required');
    }
    
    $orderId = intval($input['order_id']);
    $newStatus = $input['status'];
    
    // Validate status
    $validStatuses = ['pending', 'confirmed', 'processing', 'delivered', 'cancelled'];
    if (!in_array($newStatus, $validStatuses)) {
        throw new Exception('Invalid status provided');
    }
    
    // Start transaction
    $conn->autocommit(FALSE);
    
    try {
        // Get order and customer details before updating - FIXED COLUMN NAMES
        $orderDetailsSql = "SELECT o.*, u.email as customer_email, u.name as customer_name, u.user_id as customer_user_id,
                           u.tel_no as customer_phone, u.address as customer_address
                           FROM orders o 
                           LEFT JOIN user u ON o.user_id = u.user_id 
                           WHERE o.order_id = ?";
        $orderDetailsStmt = $conn->prepare($orderDetailsSql);
        $orderDetailsStmt->bind_param('i', $orderId);
        $orderDetailsStmt->execute();
        $orderDetailsResult = $orderDetailsStmt->get_result();
        $orderDetails = $orderDetailsResult->fetch_assoc();
        
        if (!$orderDetails) {
            throw new Exception('Order not found');
        }
        
        // Update order status using MySQLi
        $sql = "UPDATE orders SET status = ? WHERE order_id = ?";
        $stmt = $conn->prepare($sql);
        $stmt->bind_param('si', $newStatus, $orderId);
        
        if (!$stmt->execute()) {
            throw new Exception('Failed to update order status');
        }
        
        // If status is being changed to 'delivered', insert/update delivery record
        if ($newStatus === 'delivered') {
            // Check if delivery record already exists
            $checkDeliverySql = "SELECT delivery_id FROM delivery WHERE order_id = ?";
            $checkStmt = $conn->prepare($checkDeliverySql);
            $checkStmt->bind_param('i', $orderId);
            $checkStmt->execute();
            $checkResult = $checkStmt->get_result();
            
            if ($checkResult->num_rows > 0) {
                // Update existing delivery record
                $updateDeliverySql = "UPDATE delivery SET delivery_date = CURDATE(), delivery_status = 'completed' WHERE order_id = ?";
                $updateDeliveryStmt = $conn->prepare($updateDeliverySql);
                $updateDeliveryStmt->bind_param('i', $orderId);
                
                if (!$updateDeliveryStmt->execute()) {
                    throw new Exception('Failed to update delivery record');
                }
            } else {
                // Insert new delivery record
                $insertDeliverySql = "INSERT INTO delivery (order_id, delivery_date, delivery_status) VALUES (?, CURDATE(), 'completed')";
                $insertDeliveryStmt = $conn->prepare($insertDeliverySql);
                $insertDeliveryStmt->bind_param('i', $orderId);
                
                if (!$insertDeliveryStmt->execute()) {
                    throw new Exception('Failed to create delivery record');
                }
            }
            
            // Send email notification to customer for delivered order
            if ($orderDetails['customer_email'] && $orderDetails['customer_name']) {
                try {
                    $customerEmail = $orderDetails['customer_email'];
                    $customerName = $orderDetails['customer_name'];
                    $orderTotal = $orderDetails['total_amount'];
                    $customerAddress = $orderDetails['customer_address'] ?? 'N/A';
                    
                    // Create professional email content
                    $subject = "Order Delivered Successfully - Medigo Order #$orderId";
                    
                    $emailBody = "
                    <html>
                    <head>
                        <style>
                            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
                            .container { max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9; }
                            .header { background-color: #4CAF50; color: white; padding: 30px 20px; text-align: center; border-radius: 8px 8px 0 0; }
                            .header h1 { margin: 0; font-size: 28px; }
                            .content { background-color: white; padding: 30px; border-radius: 0 0 8px 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
                            .success-badge { background-color: #4CAF50; color: white; padding: 15px; border-radius: 6px; text-align: center; margin: 20px 0; font-size: 18px; font-weight: bold; }
                            .order-details { background-color: #f8f9fa; padding: 20px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #4CAF50; }
                            .order-details h3 { margin-top: 0; color: #333; }
                            .detail-row { margin: 10px 0; }
                            .detail-label { font-weight: bold; color: #555; }
                            .footer { text-align: center; margin-top: 30px; padding: 20px; background-color: #f1f1f1; border-radius: 6px; }
                            .footer p { margin: 5px 0; color: #666; }
                            .thank-you { color: #4CAF50; font-size: 20px; font-weight: bold; text-align: center; margin: 20px 0; }
                        </style>
                    </head>
                    <body>
                        <div class='container'>
                            <div class='header'>
                                <h1>🎉 Order Delivered!</h1>
                                <p style='margin: 10px 0 0 0; font-size: 16px;'>Your Medigo order has been successfully delivered</p>
                            </div>
                            <div class='content'>
                                <h2>Dear $customerName,</h2>
                                
                                <div class='success-badge'>
                                    ✅ Your order has been delivered successfully!
                                </div>
                                
                                <p>We're excited to let you know that your order from Medigo has been delivered to your address. We hope you're satisfied with your purchase!</p>
                                
                                <div class='order-details'>
                                    <h3>📦 Order Summary</h3>
                                    <div class='detail-row'>
                                        <span class='detail-label'>Order Number:</span> #$orderId
                                    </div>
                                    <div class='detail-row'>
                                        <span class='detail-label'>Delivery Date:</span> " . date('F j, Y \a\t g:i A') . "
                                    </div>
                                    <div class='detail-row'>
                                        <span class='detail-label'>Order Total:</span> Rs. " . number_format($orderTotal, 2) . "
                                    </div>
                                    <div class='detail-row'>
                                        <span class='detail-label'>Delivery Address:</span> $customerAddress
                                    </div>
                                </div>
                                
                                <div class='thank-you'>
                                    Thank you for choosing Medigo! 🙏
                                </div>
                                
                                <p>If you have any questions about your order or need support, please don't hesitate to contact us. We value your feedback and would love to hear about your experience.</p>
                                
                                <p><strong>We appreciate your business and look forward to serving you again!</strong></p>
                                
                                <div class='footer'>
                                    <p><strong>Medigo Customer Support</strong></p>
                                    <p>📧 Email: support@medigo.com</p>
                                    <p>📞 Phone: +94 11 234 5678</p>
                                    <p>🌐 Website: www.medigo.com</p>
                                    <p style='margin-top: 15px; font-size: 12px; color: #999;'>
                                        This is an automated notification. Please do not reply to this email.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </body>
                    </html>";
                    
                    // Send email
                    if (sendEmail($customerEmail, $subject, $emailBody)) {
                        error_log("Delivery notification email sent successfully to: $customerEmail for order #$orderId");
                    } else {
                        error_log("Failed to send delivery notification email to: $customerEmail for order #$orderId");
                    }
                    
                } catch (Exception $emailError) {
                    // Log email error but don't fail the transaction
                    error_log("Email error for delivered order #$orderId: " . $emailError->getMessage());
                }
            }
        }
        
        // If status is being changed to 'processing', send notification to delivery managers
        if ($newStatus === 'processing') {
            $customerName = $orderDetails['customer_name'] ?? 'Unknown Customer';
            $totalAmount = $orderDetails['total_amount'] ?? '0.00';
            
            // Create notification message for delivery managers
            $deliveryMessage = "New order #$orderId from $customerName is ready for delivery. Order amount: Rs. $totalAmount. Please prepare for pickup.";
            
            // Send notification to all delivery managers
            $deliveryNotificationSql = "INSERT INTO notification (user_id, message, sent_date, is_read) 
                                       SELECT user_id, ?, NOW(), 0 
                                       FROM user 
                                       WHERE role = 'delivery_manager'";
            $deliveryNotificationStmt = $conn->prepare($deliveryNotificationSql);
            $deliveryNotificationStmt->bind_param('s', $deliveryMessage);
            
            if (!$deliveryNotificationStmt->execute()) {
                // Don't fail the entire transaction if notification fails
                error_log("Failed to send notification to delivery managers for order $orderId");
            }
        }
        
        // Send in-app notification to customer about status change
        if ($orderDetails['customer_user_id']) {
            $customerMessage = '';
            switch (strtolower($newStatus)) {
                case 'confirmed':
                    $customerMessage = "Your order #$orderId has been confirmed and is being prepared.";
                    break;
                case 'processing':
                    $customerMessage = "Your order #$orderId is now being processed and will be ready for delivery soon.";
                    break;
                case 'delivered':
                    $customerMessage = "Great news! Your order #$orderId has been delivered successfully. Thank you for choosing Medigo!";
                    break;
                case 'cancelled':
                    $customerMessage = "Your order #$orderId has been cancelled. Please contact support if you have any questions.";
                    break;
                default:
                    $customerMessage = "Your order #$orderId status has been updated to $newStatus.";
            }
            
            // Insert customer notification
            $customerNotificationSql = "INSERT INTO notification (user_id, message, sent_date, is_read) VALUES (?, ?, NOW(), 0)";
            $customerNotificationStmt = $conn->prepare($customerNotificationSql);
            $customerNotificationStmt->bind_param('is', $orderDetails['customer_user_id'], $customerMessage);
            
            if (!$customerNotificationStmt->execute()) {
                // Don't fail the entire transaction if notification fails
                error_log("Failed to send notification to customer for order $orderId");
            }
        }
        
        // Commit transaction
        $conn->commit();
        
        // Prepare response message
        $responseMessage = 'Order status updated successfully';
        if ($newStatus === 'delivered') {
            $responseMessage .= '. Customer has been notified via email and in-app notification';
        }
        if ($newStatus === 'processing') {
            $responseMessage .= '. Delivery managers have been notified';
        }
        
        echo json_encode([
            'success' => true,
            'message' => $responseMessage,
            'customer' => [
                'name' => $orderDetails['customer_name'],
                'email' => $orderDetails['customer_email']
            ],
            'new_status' => $newStatus,
            'order_id' => $orderId
        ]);
        
    } catch (Exception $e) {
        // Rollback transaction on error
        $conn->rollback();
        throw $e;
    }
    
    // Restore autocommit
    $conn->autocommit(TRUE);

} catch (Exception $e) {
    // Restore autocommit on error
    $conn->autocommit(TRUE);
    
    echo json_encode([
        'success' => false,
        'message' => 'Error updating order status: ' . $e->getMessage()
    ]);
}
?>