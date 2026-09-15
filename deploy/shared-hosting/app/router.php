<?php
declare(strict_types=1);

$root = dirname(__DIR__) . '/domains/se-mars.ru/public_html';
$path = rawurldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?: '/');
$file = realpath($root . $path);
if ($file && str_starts_with($file, realpath($root)) && is_file($file)) {
    $mime = mime_content_type($file) ?: 'application/octet-stream';
    $overrides = ['css'=>'text/css; charset=utf-8','js'=>'application/javascript; charset=utf-8','svg'=>'image/svg+xml'];
    header('Content-Type: ' . ($overrides[strtolower(pathinfo($file, PATHINFO_EXTENSION))] ?? $mime));
    readfile($file);
    return true;
}
if ($path === '/api/download-access') { $_GET['action'] = 'access'; require $root . '/api.php'; return true; }
if (preg_match('#^/api/download/([^/]+)$#', $path, $match)) { $_GET['action'] = 'download'; $_GET['token'] = $match[1]; require $root . '/api.php'; return true; }
if ($path === '/api/globals/site-settings') { $_GET['action'] = 'settings'; require $root . '/api.php'; return true; }
if (preg_match('#^/media/([^/]+)$#', $path, $match)) { $_GET['file'] = $match[1]; require $root . '/media.php'; return true; }
if (preg_match('#^/(materials|projects|news|help|examples)/?$#', $path, $match)) { $_GET['section'] = $match[1]; require $root . '/content.php'; return true; }
if (preg_match('#^/materials/([^/]+)/?$#', $path, $match)) { $_GET['slug'] = $match[1]; require $root . '/content.php'; return true; }
if ($path === '/admin' || $path === '/admin/') { require $root . '/admin/index.php'; return true; }
$legacy = ['/publications.html'=>'/materials','/projects.html'=>'/projects','/news.html'=>'/news','/instructions.html'=>'/help','/examples.html'=>'/examples','/vozmoznosti.html'=>'/capabilities','/contacts.html'=>'/contacts','/forum.html'=>'/materials'];
if (isset($legacy[$path])) { header('Location: ' . $legacy[$path], true, 308); return true; }
$static = rtrim($root . $path, '/') . '/index.html';
if (is_file($static)) { readfile($static); return true; }
http_response_code(404); echo 'Not found'; return true;
