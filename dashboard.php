<?php
require __DIR__ . '/config/config.php';

if (!isset($_SESSION['user_id'])) {
    header('Location: index.php');
    exit;
}

// Optional: expire idle sessions after 30 minutes of inactivity.
const IDLE_TIMEOUT_SECONDS = 1800;
if (
    isset($_SESSION['last_activity'])
    && (time() - $_SESSION['last_activity']) > IDLE_TIMEOUT_SECONDS
) {
    $_SESSION = [];
    session_destroy();
    header('Location: index.php?expired=1');
    exit;
}
$_SESSION['last_activity'] = time();

$stmt = $mysqli->prepare('SELECT * FROM users WHERE id = ? LIMIT 1');
$stmt->bind_param('i', $_SESSION['user_id']);
$stmt->execute();
$user = $stmt->get_result()->fetch_assoc();

if (!$user) {
    // User row was deleted but session survived — log them out cleanly.
    $_SESSION = [];
    session_destroy();
    header('Location: index.php');
    exit;
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Dashboard</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css">
</head>
<body>
<div class="container mt-5">
    <div class="card shadow">
        <div class="card-body text-center">
            <img
                src="<?= e($user['picture']) ?>"
                width="100"
                height="100"
                class="rounded-circle"
                alt="Profile picture"
                referrerpolicy="no-referrer"
                onerror="this.src='https://via.placeholder.com/100?text=No+Image'"
            >
            <h3 class="mt-3"><?= e($user['name']) ?></h3>
            <p><?= e($user['email']) ?></p>
            <p class="text-muted small">
                Last login: <?= e($user['last_login'] ?? 'First login') ?>
            </p>
            <a href="auth/logout.php" class="btn btn-danger">Logout</a>
        </div>
    </div>
</div>
</body>
</html>
