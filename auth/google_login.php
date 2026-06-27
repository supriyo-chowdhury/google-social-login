<?php
require __DIR__ . '/../config/config.php';

// Generate a fresh, single-use state token for this login attempt.
$state = generate_oauth_state();

$params = [
    'client_id'     => GOOGLE_CLIENT_ID,
    'redirect_uri'  => GOOGLE_REDIRECT_URI,
    'response_type' => 'code',
    'scope'         => 'openid email profile',
    'access_type'   => 'online',
    'prompt'        => 'select_account',
    'state'         => $state,
];

$url = 'https://accounts.google.com/o/oauth2/v2/auth?' . http_build_query($params);

header("Location: $url");
exit;
