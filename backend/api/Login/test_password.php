<?php
$hash = '$2y$10$wnf'; // full hash from DB
$plain = 'syps20020817';

if (password_verify($plain, $hash)) {
    echo "Password matches!";
} else {
    echo "Password does NOT match!";
}
?>
