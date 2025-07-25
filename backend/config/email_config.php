<?php

require_once __DIR__ . '/../PHPMailer-6.9.1/src/PHPMailer.php';
require_once __DIR__ . '/../PHPMailer-6.9.1/src/SMTP.php';
require_once __DIR__ . '/../PHPMailer-6.9.1/src/Exception.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\SMTP;
use PHPMailer\PHPMailer\Exception;

define('SMTP_HOST', 'smtp.gmail.com');
define('SMTP_PORT', 587);
define('SMTP_USERNAME', 'yasithaprabodhana2002@gmail.com');
define('SMTP_PASSWORD', 'fyzg jpjk zjfx rpgb'); 
define('SMTP_SECURE', PHPMailer::ENCRYPTION_STARTTLS);

define('COMPANY_EMAIL', 'yasithaprabodhana2002@gmail.com');
define('COMPANY_NAME', 'MEDIgo Healthcare Management');
define('SYSTEM_NAME', 'MEDIgo Admin Portal');

class EmailTemplates {
    
    public static function getAccountCreationTemplate($recipientName, $email, $password, $role) {
        $roleDisplayName = self::getRoleDisplayName($role);
        
        $subject = "Your MEDIgo " . $roleDisplayName . " Account Has Been Created";
        
        $htmlBody = "
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #1976d2 0%, #143a5c 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                .credentials { background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #1976d2; margin: 20px 0; }
                .footer { text-align: center; color: #666; margin-top: 30px; font-size: 12px; }
                .btn { display: inline-block; background: #1976d2; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; margin: 15px 0; }
                .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 15px 0; }
            </style>
        </head>
        <body>
            <div class='container'>
                <div class='header'>
                    <h1>🏥 MEDIgo Healthcare</h1>
                    <h2>Admin Account Created Successfully</h2>
                </div>
                
                <div class='content'>
                    <h3>Hello {$recipientName},</h3>
                    
                    <p>Welcome to the MEDIgo Healthcare Management System! Your <strong>{$roleDisplayName}</strong> account has been successfully created by a Super Administrator.</p>
                    
                    <div class='credentials'>
                        <h4>🔐 Your Login Credentials:</h4>
                        <p><strong>Username/Email:</strong> {$email}</p>
                        <p><strong>Password:</strong> <code style='background: #f1f1f1; padding: 4px 8px; border-radius: 3px;'>{$password}</code></p>
                        <p><strong>Role:</strong> {$roleDisplayName}</p>
                    </div>
                    
                    <div class='warning'>
                        <h4>⚠️ Important Security Notice:</h4>
                        <ul>
                            <li>Please change your password immediately after your first login</li>
                            <li>Keep your credentials secure and don't share them with others</li>
                            <li>Your username is your email address</li>
                        </ul>
                    </div>
                    
                    <p>You can now access the MEDIgo Admin Portal using these credentials.</p>
                    
                    <h4>Your Role Permissions:</h4>
                    " . self::getRolePermissions($role) . "
                    
                    <p>If you have any questions or need assistance, please contact the Super Administrator or IT support.</p>
                    
                    <p>Best regards,<br>
                    <strong>MEDIgo Healthcare Management Team</strong></p>
                </div>
                
                <div class='footer'>
                    <p>This is an automated message from MEDIgo Healthcare Management System.</p>
                    <p>Please do not reply to this email.</p>
                </div>
            </div>
        </body>
        </html>";
        
        return [
            'subject' => $subject,
            'html' => $htmlBody,
            'text' => self::getTextVersion($recipientName, $email, $password, $roleDisplayName)
        ];
    }
    
    private static function getRoleDisplayName($role) {
        $roleMap = [
            'order_manager' => 'Order Manager',
            'inventory_manager' => 'Inventory Manager',
            'delivery_manager' => 'Delivery Manager'
        ];
        
        return $roleMap[$role] ?? ucfirst(str_replace('_', ' ', $role));
    }
    
    private static function getRolePermissions($role) {
        $permissions = [
            'order_manager' => "
                <ul>
                    <li>✅ View and manage customer orders</li>
                    <li>✅ Update order status</li>
                    <li>✅ Process order cancellations</li>
                    <li>✅ Generate order reports</li>
                </ul>",
            'inventory_manager' => "
                <ul>
                    <li>✅ Manage product inventory</li>
                    <li>✅ Add and edit products</li>
                    <li>✅ Track stock levels</li>
                    <li>✅ Generate inventory reports</li>
                </ul>",
            'delivery_manager' => "
                <ul>
                    <li>✅ Manage delivery schedules</li>
                    <li>✅ Assign delivery personnel</li>
                    <li>✅ Track delivery status</li>
                    <li>✅ Generate delivery reports</li>
                </ul>"
        ];
        
        return $permissions[$role] ?? "<p>Standard admin permissions apply.</p>";
    }
    
    private static function getTextVersion($name, $email, $password, $role) {
        return "
MEDIgo Healthcare Management System
Admin Account Created

Hello {$name},

Your {$role} account has been successfully created.

Login Credentials:
Username/Email: {$email}
Password: {$password}
Role: {$role}

IMPORTANT: Please change your password after your first login.

Best regards,
MEDIgo Healthcare Management Team
        ";
    }
}

function sendAccountCredentials($recipientEmail, $recipientName, $username, $password, $role) {
    try {
        $template = EmailTemplates::getAccountCreationTemplate($recipientName, $username, $password, $role);
        
        $mail = new PHPMailer(true);
        
        $mail->isSMTP();
        $mail->Host       = SMTP_HOST;
        $mail->SMTPAuth   = true;
        $mail->Username   = SMTP_USERNAME;
        $mail->Password   = SMTP_PASSWORD;
        $mail->SMTPSecure = SMTP_SECURE;
        $mail->Port       = SMTP_PORT;
        
        $mail->setFrom(COMPANY_EMAIL, COMPANY_NAME);
        $mail->addAddress($recipientEmail, $recipientName);
        $mail->addReplyTo(COMPANY_EMAIL, COMPANY_NAME);
        
        $mail->isHTML(true);
        $mail->Subject = $template['subject'];
        $mail->Body    = $template['html'];
        $mail->AltBody = $template['text'];
        
        $result = $mail->send();
        
        if ($result) {
            error_log("✅ Email sent successfully to: $recipientEmail");
            
            logEmailCredentials($recipientEmail, $recipientName, $username, $password, $role);
            
            return true;
        } else {
            error_log("❌ Failed to send email to: $recipientEmail");
            return false;
        }
        
    } catch (Exception $e) {
        error_log("❌ Email sending failed: " . $e->getMessage());
        error_log("Error details: " . $mail->ErrorInfo);
        
        logEmailCredentials($recipientEmail, $recipientName, $username, $password, $role);
        
        return false;
    }
}

function logEmailCredentials($recipientEmail, $recipientName, $username, $password, $role) {
    $logFile = __DIR__ . '/../logs/email_credentials.log';
    
    $logDir = dirname($logFile);
    if (!file_exists($logDir)) {
        mkdir($logDir, 0755, true);
    }
    
    $timestamp = date('Y-m-d H:i:s');
    $logEntry = "\n=== EMAIL CREDENTIALS LOG ===\n";
    $logEntry .= "Timestamp: $timestamp\n";
    $logEntry .= "Recipient: $recipientName ($recipientEmail)\n";
    $logEntry .= "Username: $username\n";
    $logEntry .= "Password: $password\n";
    $logEntry .= "Role: $role\n";
    $logEntry .= "Status: Email Attempted\n";
    $logEntry .= "================================\n";
    
    file_put_contents($logFile, $logEntry, FILE_APPEND | LOCK_EX);
    
    return $logFile;
}

function isValidCompanyEmail($email) {
    $allowedDomains = [
        'medigo.com',
        'medigo.healthcare',
        'gmail.com' 
    ];
    
    $emailDomain = substr(strrchr($email, "@"), 1);
    return in_array($emailDomain, $allowedDomains);
}

?>
