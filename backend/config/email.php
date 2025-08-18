<?php

require_once __DIR__ . '/../PHPMailer-6.9.1/src/PHPMailer.php';
require_once __DIR__ . '/../PHPMailer-6.9.1/src/SMTP.php';
require_once __DIR__ . '/../PHPMailer-6.9.1/src/Exception.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\SMTP;
use PHPMailer\PHPMailer\Exception;

function sendEmail($to, $subject, $message) {
    $mail = new PHPMailer(true);

    try {
        // Enable verbose debug output
        $mail->SMTPDebug = SMTP::DEBUG_SERVER;
        $mail->Debugoutput = function($str, $level) {
            error_log("PHPMailer Debug Level $level: $str");
        };

        // Server settings
        $mail->isSMTP();
        $mail->Host       = 'smtp.gmail.com';
        $mail->SMTPAuth   = true;
        $mail->Username   = 'yasithaprabodhana2002@gmail.com';
        $mail->Password   = 'fyzg jpjk zjfx rpgb';
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
        $mail->Port       = 587;

        // Additional settings for better reliability
        $mail->SMTPOptions = array(
            'ssl' => array(
                'verify_peer' => false,
                'verify_peer_name' => false,
                'allow_self_signed' => true
            )
        );

        error_log("Email config: Connecting to " . $mail->Host . ":" . $mail->Port);

        // Recipients
        $mail->setFrom('yasithaprabodhana2002@gmail.com', 'Medigo Healthcare');
        $mail->addAddress($to);
        $mail->addReplyTo('yasithaprabodhana2002@gmail.com', 'Medigo Healthcare');

        error_log("Email recipients set: From=yasithaprabodhana2002@gmail.com, To=$to");

        // Content
        $mail->isHTML(true);
        $mail->Subject = $subject;
        $mail->Body    = $message;

        error_log("Email content set: Subject=$subject");

        $result = $mail->send();
        error_log("Email sent successfully to: $to");
        return $result;
        
    } catch (Exception $e) {
        error_log("Email sending failed: " . $e->getMessage());
        error_log("PHPMailer Error: " . $mail->ErrorInfo);
        error_log("Exception details: " . $e->getTraceAsString());
        return false;
    }
}
?>