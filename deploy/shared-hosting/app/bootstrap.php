<?php
declare(strict_types=1);

$configFile = __DIR__ . '/config.php';
if (!is_file($configFile)) { http_response_code(503); exit('Site configuration is missing.'); }
$config = require $configFile;

function app_config(string $key): mixed { global $config; return $config[$key] ?? null; }
function storage_path(string $suffix = ''): string { return rtrim((string) app_config('storage_dir'), '/') . ($suffix ? '/' . ltrim($suffix, '/') : ''); }
function db(): PDO {
    static $pdo;
    if ($pdo instanceof PDO) return $pdo;
    $pdo = new PDO('sqlite:' . storage_path('site.sqlite'), null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
    $pdo->exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000');
    return $pdo;
}
function boot_database(): void {
    if (!is_dir(storage_path())) mkdir(storage_path(), 0700, true);
    if (!is_dir(storage_path('releases'))) mkdir(storage_path('releases'), 0700, true);
    if (!is_dir(storage_path('media'))) mkdir(storage_path('media'), 0700, true);
    if (!is_dir(storage_path('sessions'))) mkdir(storage_path('sessions'), 0700, true);
    if (session_status() === PHP_SESSION_NONE) {
        ini_set('session.save_path', storage_path('sessions'));
        ini_set('session.use_strict_mode', '1');
        ini_set('session.cookie_httponly', '1');
        ini_set('session.cookie_samesite', 'Lax');
    }
    db()->exec((string) file_get_contents(__DIR__ . '/schema.sql'));
    $contentColumns = array_column(db()->query('PRAGMA table_info(content)')->fetchAll(), 'name');
    if (!in_array('cover_filename', $contentColumns, true)) db()->exec("ALTER TABLE content ADD COLUMN cover_filename TEXT NOT NULL DEFAULT ''");
    if (!in_array('cover_alt', $contentColumns, true)) db()->exec("ALTER TABLE content ADD COLUMN cover_alt TEXT NOT NULL DEFAULT ''");
    if (!in_array('video_url', $contentColumns, true)) db()->exec("ALTER TABLE content ADD COLUMN video_url TEXT NOT NULL DEFAULT ''");
    if ((int) db()->query('SELECT COUNT(*) FROM users')->fetchColumn() === 0) {
        $statement = db()->prepare('INSERT INTO users(email,password_hash,created_at) VALUES(?,?,?)');
        $statement->execute([app_config('admin_email'), app_config('admin_password_hash'), gmdate('c')]);
    }
    $seedFile = __DIR__ . '/content.json';
    if ((int) db()->query('SELECT COUNT(*) FROM content')->fetchColumn() === 0 && is_file($seedFile)) {
        $items = json_decode((string) file_get_contents($seedFile), true) ?: [];
        $statement = db()->prepare('INSERT INTO content(title,slug,kind,category,summary,body,variant,published,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?)');
        foreach ($items as $item) $statement->execute([$item['title'], $item['slug'], $item['kind'], $item['category'] ?? '', $item['summary'], implode("\n\n", $item['paragraphs'] ?? []), $item['variant'] ?? 'standard', 1, gmdate('c'), gmdate('c')]);
    }
    $installer = __DIR__ . '/mars-setup.exe';
    if ((int) db()->query('SELECT COUNT(*) FROM releases')->fetchColumn() === 0 && is_file($installer)) {
        $stored = 'mars-setup-' . bin2hex(random_bytes(8)) . '.exe';
        copy($installer, storage_path('releases/' . $stored)); chmod(storage_path('releases/' . $stored), 0600);
        $statement = db()->prepare('INSERT INTO releases(version,filename,original_name,mime_type,filesize,checksum,release_date,changelog,active,created_at) VALUES(?,?,?,?,?,?,?,?,1,?)');
        $statement->execute(['2026.09', $stored, 'mars-setup.exe', 'application/octet-stream', filesize($installer), hash_file('sha256', $installer), '2026-09-14T00:00:00Z', 'Перенесённая актуальная версия дистрибутива.', gmdate('c')]);
    }
}
function json_response(array $data, int $status = 200): never { http_response_code($status); header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store'); echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); exit; }
function base64url_encode(string $value): string { return rtrim(strtr(base64_encode($value), '+/', '-_'), '='); }
function base64url_decode(string $value): string|false { return base64_decode(strtr($value, '-_', '+/'), true); }
function csrf_token(): string { if (session_status() !== PHP_SESSION_ACTIVE) session_start(); return $_SESSION['csrf'] ??= bin2hex(random_bytes(24)); }
function require_admin(): void { if (session_status() !== PHP_SESSION_ACTIVE) session_start(); if (empty($_SESSION['admin'])) { header('Location: /admin/'); exit; } }
function check_csrf(): void { if (!hash_equals($_SESSION['csrf'] ?? '', (string) ($_POST['csrf'] ?? ''))) { http_response_code(403); exit('Некорректный CSRF-токен'); } }
function h(string $value): string { return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
function video_embed_url(string $value): ?string {
    $value = trim($value);
    if ($value === '' || !filter_var($value, FILTER_VALIDATE_URL)) return null;
    $parts = parse_url($value); $host = strtolower((string) ($parts['host'] ?? '')); $path = (string) ($parts['path'] ?? '');
    if (in_array($host, ['youtube.com','www.youtube.com','m.youtube.com','youtu.be','www.youtu.be','youtube-nocookie.com','www.youtube-nocookie.com'], true)) {
        $id = '';
        if (str_contains($host, 'youtu.be')) $id = trim($path, '/');
        elseif (preg_match('#/(?:embed|shorts)/([A-Za-z0-9_-]{6,})#', $path, $match)) $id = $match[1];
        else { parse_str((string) ($parts['query'] ?? ''), $query); $id = (string) ($query['v'] ?? ''); }
        return preg_match('/^[A-Za-z0-9_-]{6,}$/', $id) ? 'https://www.youtube-nocookie.com/embed/' . $id : null;
    }
    if (in_array($host, ['rutube.ru','www.rutube.ru'], true) && preg_match('#/(?:video|play/embed)/([A-Za-z0-9_-]+)#', $path, $match)) return 'https://rutube.ru/play/embed/' . $match[1];
    if (in_array($host, ['vk.com','www.vk.com','vkvideo.ru','www.vkvideo.ru'], true) && str_ends_with($path, '/video_ext.php')) return $value;
    return null;
}

boot_database();
