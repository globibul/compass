<?php
// Relais vers l'API Anthropic pour la version en ligne de Boussole.
// La clé est lue dans config.php (écrit sur le serveur au déploiement, jamais dans Git)
// et n'est jamais renvoyée au navigateur.
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function fail(int $status, string $message): void {
    http_response_code($status);
    echo json_encode(['type' => 'error', 'error' => ['type' => 'proxy_error', 'message' => $message]], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail(405, 'Méthode non autorisée.');

$configFile = __DIR__ . '/config.php';
$config = is_file($configFile) ? require $configFile : [];
$apiKey = (string)($config['anthropic_api_key'] ?? '');
if ($apiKey === '') fail(503, "La clé Anthropic n'est pas configurée sur le serveur.");

// Mot de passe d'accès facultatif (secret GitHub BOUSSOLE_PASSWORD).
$password = (string)($config['password'] ?? '');
if ($password !== '' && !hash_equals($password, (string)($_SERVER['HTTP_X_BOUSSOLE_PASSWORD'] ?? ''))) {
    fail(401, "Mot de passe d'accès incorrect ou manquant.");
}

// Limite simple : nombre d'appels par adresse IP et par heure.
$limit = (int)($config['max_calls_per_hour'] ?? 60);
$ip = $_SERVER['REMOTE_ADDR'] ?? 'inconnue';
$bucket = sys_get_temp_dir() . '/boussole-' . hash('sha256', $ip . date('YmdH')) . '.cnt';
$count = is_file($bucket) ? (int)file_get_contents($bucket) : 0;
if ($count >= $limit) fail(429, "Trop d'appels cette heure-ci. Réessaie plus tard.");
@file_put_contents($bucket, (string)($count + 1), LOCK_EX);

// Requête du navigateur : seuls le modèle, max_tokens et les messages sont transmis.
$raw = file_get_contents('php://input', false, null, 0, 12 * 1024 * 1024);
$in = json_decode((string)$raw, true);
if (!is_array($in) || !isset($in['messages']) || !is_array($in['messages'])) fail(400, 'Requête invalide.');

$allowedModels = ['claude-sonnet-5-5', 'claude-opus-5-5', 'claude-haiku-4-5-20251001'];
$model = in_array($in['model'] ?? '', $allowedModels, true) ? $in['model'] : 'claude-sonnet-5-5';
$maxTokens = max(1, min((int)($in['max_tokens'] ?? 2000), 8000));

$payload = json_encode(['model' => $model, 'max_tokens' => $maxTokens, 'messages' => $in['messages']]);

$ch = curl_init('https://api.anthropic.com/v1/messages');
curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 300,
    CURLOPT_HTTPHEADER => [
        'content-type: application/json',
        'x-api-key: ' . $apiKey,
        'anthropic-version: 2023-06-01',
    ],
    CURLOPT_POSTFIELDS => $payload,
]);
$response = curl_exec($ch);
if ($response === false) fail(502, "Le serveur n'a pas pu joindre l'API Anthropic.");
$status = (int)curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
curl_close($ch);

// Une clé refusée par Anthropic est un problème de configuration du site, pas du visiteur.
if ($status === 401 || $status === 403) fail(502, 'La clé Anthropic du serveur est refusée.');
http_response_code($status);
echo $response;
