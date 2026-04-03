<?php

declare(strict_types=1);

require_once __DIR__ . '/../src/Database.php';
require_once __DIR__ . '/../src/Response.php';

use PortfolioBackend\Database;
use PortfolioBackend\Response;

session_name('portfolio_admin_session');
session_set_cookie_params([
    'httponly' => true,
    'samesite' => 'Lax'
]);
session_start();

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$allowedOrigins = ['http://localhost:4201', 'http://127.0.0.1:4201'];
if (in_array($origin, $allowedOrigins, true)) {
    header('Access-Control-Allow-Origin: ' . $origin);
}
header('Vary: Origin');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$database = new Database(__DIR__ . '/../database/database.sqlite');
$pdo = $database->connection();

$method = $_SERVER['REQUEST_METHOD'];
$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$path = preg_replace('#^/+#', '/', $path);

function jsonInput(): array
{
    $payload = json_decode(file_get_contents('php://input') ?: '', true);
    return is_array($payload) ? $payload : [];
}

function currentAdmin(PDO $pdo): ?array
{
    if (!isset($_SESSION['admin_user_id'])) {
        return null;
    }

    $stmt = $pdo->prepare('SELECT id, username FROM admin_users WHERE id = :id LIMIT 1');
    $stmt->execute(['id' => (int) $_SESSION['admin_user_id']]);
    $user = $stmt->fetch();

    return is_array($user) ? $user : null;
}

function requireAdmin(PDO $pdo): array
{
    $user = currentAdmin($pdo);
    if (!$user) {
        Response::json(['message' => 'Unauthorized.'], 401);
    }

    return $user;
}

function portfolioPayload(PDO $pdo): array
{
    $stmt = $pdo->query('SELECT payload FROM portfolio_content WHERE id = 1 LIMIT 1');
    $row = $stmt->fetch();
    if (!$row || !isset($row['payload'])) {
        Response::json(['message' => 'Portfolio content not found.'], 500);
    }

    $payload = json_decode((string) $row['payload'], true);
    if (!is_array($payload)) {
        Response::json(['message' => 'Portfolio content is invalid.'], 500);
    }

    return $payload;
}

function savePortfolio(PDO $pdo, array $portfolio): void
{
    $stmt = $pdo->prepare('UPDATE portfolio_content SET payload = :payload, updated_at = :updatedAt WHERE id = 1');
    $stmt->execute([
        'payload' => json_encode($portfolio, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES),
        'updatedAt' => gmdate('Y-m-d H:i:s')
    ]);
}

function publicUrl(string $relativePath): string
{
    $scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
    $host = $_SERVER['HTTP_HOST'] ?? '127.0.0.1:8000';
    return $scheme . '://' . $host . $relativePath;
}

if ($path === '/api/portfolio' && $method === 'GET') {
    Response::json(portfolioPayload($pdo));
}

if ($path === '/api/contact' && $method === 'POST') {
    $payload = jsonInput();
    $name = trim((string) ($payload['name'] ?? ''));
    $email = trim((string) ($payload['email'] ?? ''));
    $message = trim((string) ($payload['message'] ?? ''));

    if ($name === '' || $email === '' || $message === '') {
        Response::json(['message' => 'Name, email, and message are required.'], 422);
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        Response::json(['message' => 'A valid email address is required.'], 422);
    }

    $stmt = $pdo->prepare(
        'INSERT INTO contact_messages (name, email, message, created_at) VALUES (:name, :email, :message, :createdAt)'
    );
    $stmt->execute([
        'name' => $name,
        'email' => $email,
        'message' => $message,
        'createdAt' => gmdate('Y-m-d H:i:s')
    ]);

    Response::json(['message' => 'Your message has been saved.'], 201);
}

if ($path === '/api/admin/login' && $method === 'POST') {
    $payload = jsonInput();
    $username = trim((string) ($payload['username'] ?? ''));
    $password = (string) ($payload['password'] ?? '');

    if ($username === '' || $password === '') {
        Response::json(['message' => 'Username and password are required.'], 422);
    }

    $stmt = $pdo->prepare('SELECT id, username, password_hash FROM admin_users WHERE username = :username LIMIT 1');
    $stmt->execute(['username' => $username]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, (string) $user['password_hash'])) {
        Response::json(['message' => 'Invalid username or password.'], 401);
    }

    session_regenerate_id(true);
    $_SESSION['admin_user_id'] = (int) $user['id'];

    Response::json([
        'message' => 'Login successful.',
        'user' => ['id' => (int) $user['id'], 'username' => $user['username']]
    ]);
}

if ($path === '/api/admin/logout' && $method === 'POST') {
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $params['path'] ?? '/', $params['domain'] ?? '', $params['secure'] ?? false, $params['httponly'] ?? true);
    }
    session_destroy();
    Response::json(['message' => 'Logged out successfully.']);
}

if ($path === '/api/admin/session' && $method === 'GET') {
    $user = currentAdmin($pdo);
    Response::json([
        'authenticated' => $user !== null,
        'user' => $user
    ]);
}

if ($path === '/api/admin/portfolio' && $method === 'GET') {
    requireAdmin($pdo);
    Response::json(portfolioPayload($pdo));
}

if ($path === '/api/admin/portfolio' && $method === 'PUT') {
    requireAdmin($pdo);
    $payload = jsonInput();

    if (!isset($payload['hero'], $payload['about'], $payload['services'], $payload['skills'], $payload['languages'], $payload['projects'], $payload['contact'])) {
        Response::json(['message' => 'Portfolio payload is incomplete.'], 422);
    }

    savePortfolio($pdo, $payload);
    Response::json(['message' => 'Portfolio updated successfully.']);
}

if ($path === '/api/admin/messages' && $method === 'GET') {
    requireAdmin($pdo);
    $stmt = $pdo->query('SELECT id, name, email, message, created_at FROM contact_messages ORDER BY id DESC');
    Response::json($stmt->fetchAll());
}

if (preg_match('#^/api/admin/messages/(\d+)$#', $path, $matches) === 1 && $method === 'DELETE') {
    requireAdmin($pdo);
    $stmt = $pdo->prepare('DELETE FROM contact_messages WHERE id = :id');
    $stmt->execute(['id' => (int) $matches[1]]);
    Response::json(['message' => 'Message deleted successfully.']);
}

if ($path === '/api/admin/upload' && $method === 'POST') {
    requireAdmin($pdo);

    if (!isset($_FILES['file']) || !is_array($_FILES['file'])) {
        Response::json(['message' => 'No file was uploaded.'], 422);
    }

    $file = $_FILES['file'];
    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        Response::json(['message' => 'File upload failed.'], 422);
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mimeType = $finfo->file((string) $file['tmp_name']);
    $allowedTypes = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp'
    ];

    if (!isset($allowedTypes[$mimeType])) {
        Response::json(['message' => 'Only JPG, PNG, and WEBP images are allowed.'], 422);
    }

    $uploadDirectory = __DIR__ . '/uploads';
    if (!is_dir($uploadDirectory)) {
        mkdir($uploadDirectory, 0777, true);
    }

    $filename = sprintf('%s.%s', bin2hex(random_bytes(10)), $allowedTypes[$mimeType]);
    $destination = $uploadDirectory . '/' . $filename;

    if (!move_uploaded_file((string) $file['tmp_name'], $destination)) {
        Response::json(['message' => 'Unable to store uploaded image.'], 500);
    }

    Response::json([
        'message' => 'Upload successful.',
        'path' => '/uploads/' . $filename,
        'url' => publicUrl('/uploads/' . $filename)
    ], 201);
}

Response::json([
    'message' => 'Route not found.',
    'availableRoutes' => [
        'GET /api/portfolio',
        'POST /api/contact',
        'POST /api/admin/login',
        'POST /api/admin/logout',
        'GET /api/admin/session',
        'GET /api/admin/portfolio',
        'PUT /api/admin/portfolio',
        'GET /api/admin/messages',
        'DELETE /api/admin/messages/{id}',
        'POST /api/admin/upload'
    ]
], 404);
