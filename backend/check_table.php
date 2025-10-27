<?php
require_once 'config/db.php';

$result = $conn->query('SHOW COLUMNS FROM notification');
echo "Notification table structure:\n";
while($row = $result->fetch_assoc()) {
    echo "Field: " . $row['Field'] . " | Type: " . $row['Type'] . " | Null: " . $row['Null'] . " | Key: " . $row['Key'] . " | Default: " . $row['Default'] . " | Extra: " . $row['Extra'] . "\n";
}
$conn->close();
?>
