<?php
require __DIR__ . '/config/config.php';

if (isset($_SESSION['user_id'])) {
    header('Location: dashboard.php');
    exit;
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Login</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css">
</head>
<body>
<div class="container">
    <div class="row vh-100 justify-content-center align-items-center">
        <div class="col-md-4">
            <div class="card shadow">
                <div class="card-body text-center">
                    <h3 class="mb-4">Login</h3>

                    <?php if (!empty($_SESSION['login_error'])): ?>
                        <div class="alert alert-danger">
                            <?= e($_SESSION['login_error']) ?>
                        </div>
                        <?php unset($_SESSION['login_error']); ?>
                    <?php endif; ?>

                    <a href="auth/google_login.php" class="btn btn-danger w-100">
                        Login With Google
                    </a>
                </div>
            </div>
        </div>
    </div>
</div>
</body>
</html>
