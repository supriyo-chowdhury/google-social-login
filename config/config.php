<?php
/**
 * App bootstrap: secure session config, env-based secrets, CSRF state.
 */

require_once __DIR__ . '/env.php';
load_env(__DIR__ . '/../.env');

// --- Secure session configuration (must run before session_start) ---
$isHttps = (
    (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
    || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https')
);

session_set_cookie_params([
    'lifetime' => 0,
    'path'     => '/',
    'domain'   => '',
    'secure'   => $isHttps,      // only send cookie over HTTPS in production
    'httponly' => true,          // not accessible to JS
    'samesite' => 'Lax',         // CSRF mitigation while still allowing the OAuth redirect back
]);

session_name('app_session');

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

require_once __DIR__ . '/db.php';

define('GOOGLE_CLIENT_ID', env('GOOGLE_CLIENT_ID'));
define('GOOGLE_CLIENT_SECRET', env('GOOGLE_CLIENT_SECRET'));
define('GOOGLE_REDIRECT_URI', env('GOOGLE_REDIRECT_URI'));

if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET || !GOOGLE_REDIRECT_URI) {
    error_log('Google OAuth credentials are not configured in .env');
    die('Server configuration error.');
}

/**
 * Generate a fresh single-use CSRF/state token and store it in the session.
 * Call this right before redirecting to Google — not on every page load —
 * so the token can't be replayed across multiple login attempts.
 */
function generate_oauth_state(): string
{
    $state = bin2hex(random_bytes(32));
    $_SESSION['csrf_state'] = $state;
    $_SESSION['csrf_state_time'] = time();
    return $state;
}

/**
 * Validate and consume the OAuth state parameter.
 * Single-use: it's destroyed immediately after the check, and expires after 10 minutes.
 */
function consume_oauth_state(?string $receivedState): bool
{
    $valid = (
        isset($_SESSION['csrf_state'], $_SESSION['csrf_state_time'])
        && $receivedState !== null
        && hash_equals($_SESSION['csrf_state'], $receivedState)
        && (time() - $_SESSION['csrf_state_time']) <= 600
    );

    unset($_SESSION['csrf_state'], $_SESSION['csrf_state_time']);

    return $valid;
}

/** Escape helper for output in HTML context. */
function e(?string $value): string
{
    return htmlspecialchars($value ?? '', ENT_QUOTES, 'UTF-8');
}
