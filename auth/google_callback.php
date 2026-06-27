<?php
require __DIR__ . '/../config/config.php';

function fail(string $userMessage, string $logMessage = ''): never
{
    if ($logMessage !== '') {
        error_log('[google_callback] ' . $logMessage);
    }
    $_SESSION['login_error'] = $userMessage;
    header('Location: ../index.php');
    exit;
}

// --- Validate state (CSRF protection), single-use + time-limited ---
$receivedState = $_GET['state'] ?? null;
if (!consume_oauth_state($receivedState)) {
    fail('Login session expired or invalid. Please try again.', 'Invalid or expired state parameter.');
}

// --- Handle Google-side errors (user denied access, etc.) ---
if (isset($_GET['error'])) {
    fail('Login was cancelled or failed.', 'OAuth error: ' . $_GET['error']);
}

if (!isset($_GET['code'])) {
    fail('Login failed. Please try again.', 'Missing authorization code.');
}

$code = $_GET['code'];

/**
 * Small helper around curl with timeouts and error checking,
 * since the original code silently trusted curl_exec().
 */
function http_post(string $url, array $fields): ?array
{
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_POST           => true,
        CURLOPT_POSTFIELDS     => http_build_query($fields),
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 5,
        CURLOPT_TIMEOUT        => 10,
        CURLOPT_SSL_VERIFYPEER => true,
    ]);
    $response = curl_exec($ch);
    $errno    = curl_errno($ch);
    $error    = curl_error($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($errno !== 0) {
        error_log("[google_callback] cURL error ($url): $error");
        return null;
    }
    if ($httpCode < 200 || $httpCode >= 300) {
        error_log("[google_callback] Non-2xx response ($url): HTTP $httpCode — $response");
        return null;
    }

    $decoded = json_decode($response, true);
    return is_array($decoded) ? $decoded : null;
}

function http_get(string $url, array $headers): ?array
{
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_HTTPHEADER     => $headers,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 5,
        CURLOPT_TIMEOUT        => 10,
        CURLOPT_SSL_VERIFYPEER => true,
    ]);
    $response = curl_exec($ch);
    $errno    = curl_errno($ch);
    $error    = curl_error($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($errno !== 0) {
        error_log("[google_callback] cURL error ($url): $error");
        return null;
    }
    if ($httpCode < 200 || $httpCode >= 300) {
        error_log("[google_callback] Non-2xx response ($url): HTTP $httpCode — $response");
        return null;
    }

    $decoded = json_decode($response, true);
    return is_array($decoded) ? $decoded : null;
}

// --- Exchange authorization code for access token ---
$token = http_post('https://oauth2.googleapis.com/token', [
    'code'          => $code,
    'client_id'     => GOOGLE_CLIENT_ID,
    'client_secret' => GOOGLE_CLIENT_SECRET,
    'redirect_uri'  => GOOGLE_REDIRECT_URI,
    'grant_type'    => 'authorization_code',
]);

if (empty($token['access_token'])) {
    fail('Login failed. Please try again.', 'Token exchange failed: ' . json_encode($token));
}

$accessToken = $token['access_token'];

// --- Fetch user info ---
$user = http_get('https://www.googleapis.com/oauth2/v2/userinfo', [
    'Authorization: Bearer ' . $accessToken,
]);

if (empty($user['email']) || empty($user['id'])) {
    fail('Could not retrieve account details from Google.', 'Userinfo response missing fields: ' . json_encode($user));
}

if (isset($user['verified_email']) && $user['verified_email'] === false) {
    fail('Please verify your email with Google before logging in.', 'Unverified email attempted login: ' . $user['email']);
}

$googleId = $user['id'];
$name     = $user['name'] ?? '';
$email    = $user['email'];
$picture  = $user['picture'] ?? null;

// --- Upsert user ---
try {
    $stmt = $mysqli->prepare('SELECT id, google_id FROM users WHERE email = ? LIMIT 1');
    $stmt->bind_param('s', $email);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($row = $result->fetch_assoc()) {
        $userId = $row['id'];

        // If this email exists but was previously linked to a *different* Google account,
        // log it — this can indicate an account-takeover attempt or a legitimate re-link.
        if (!empty($row['google_id']) && $row['google_id'] !== $googleId) {
            error_log("[google_callback] Email $email re-linked from google_id {$row['google_id']} to $googleId");
        }

        $update = $mysqli->prepare(
            'UPDATE users SET google_id = ?, name = ?, picture = ?, last_login = NOW() WHERE id = ?'
        );
        $update->bind_param('sssi', $googleId, $name, $picture, $userId);
        $update->execute();
    } else {
        $insert = $mysqli->prepare(
            'INSERT INTO users (google_id, name, email, picture, email_verified, last_login)
             VALUES (?, ?, ?, ?, 1, NOW())'
        );
        $insert->bind_param('ssss', $googleId, $name, $email, $picture);
        $insert->execute();
        $userId = $insert->insert_id;
    }
} catch (mysqli_sql_exception $e) {
    fail('Login failed due to a server error.', 'DB error during upsert: ' . $e->getMessage());
}

// --- Establish session ---
session_regenerate_id(true);
$_SESSION['user_id'] = $userId;
$_SESSION['login_time'] = time();

header('Location: ../dashboard.php');
exit;
