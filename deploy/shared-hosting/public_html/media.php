<?php
declare(strict_types=1);
require dirname(__DIR__, 3) . '/mars_app/bootstrap.php';
$filename = basename((string) ($_GET['file'] ?? ''));
if (!preg_match('/^[a-f0-9]{32}\.(?:jpg|jpeg|png|webp)$/', $filename)) { http_response_code(404); exit; }
$file = storage_path('media/' . $filename);
if (!is_file($file)) { http_response_code(404); exit; }
$statement = db()->prepare('SELECT 1 FROM content_media WHERE filename=? UNION SELECT 1 FROM content WHERE cover_filename=? LIMIT 1');
$statement->execute([$filename, $filename]);
if (!$statement->fetchColumn()) { http_response_code(404); exit; }
$mime = mime_content_type($file) ?: 'application/octet-stream';
header('Content-Type: ' . $mime); header('X-Content-Type-Options: nosniff'); header('Cache-Control: public, max-age=31536000, immutable');
header('Content-Length: ' . filesize($file)); readfile($file);
