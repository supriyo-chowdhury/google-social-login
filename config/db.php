<?php
/**
 * Database connection (mysqli).
 * Credentials are pulled from environment variables — see .env.example.
 */

require_once __DIR__ . '/env.php';
load_env(__DIR__ . '/../.env');

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

try {
    $mysqli = new mysqli(
        env('DB_HOST', 'localhost'),
        env('DB_USER'),
        env('DB_PASSWORD'),
        env('DB_NAME')
    );
    $mysqli->set_charset('utf8mb4');
} catch (mysqli_sql_exception $e) {
    error_log('DB connection failed: ' . $e->getMessage());
    die('Database error. Please try again later.');
}
