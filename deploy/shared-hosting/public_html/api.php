<?php
declare(strict_types=1);
require dirname(__DIR__, 3) . '/mars_app/bootstrap.php';

$action = (string) ($_GET['action'] ?? '');
if ($action === 'settings') {
    $value = db()->query("SELECT value FROM settings WHERE key='yandex_metrica_id'")->fetchColumn();
    json_response(['yandexMetricaId' => $value ?: '']);
}
if ($action === 'access') {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['error' => 'Метод не поддерживается'], 405);
    $data = json_decode((string) file_get_contents('php://input'), true);
    if (!is_array($data) || !empty($data['website'])) json_response(['error' => 'Некорректный запрос'], 400);
    // Keep the selection even when the profile supplies the personal fields.
    $platform = $data['platform'] ?? 'windows';
    if (!in_array($platform, ['windows', 'linux'], true)) json_response(['error' => 'Выберите платформу'], 422);
    if (is_file(dirname(__DIR__, 3) . '/mars_app/support.php')) {
        require_once dirname(__DIR__, 3) . '/mars_app/support.php';
        support_session();
        if (!empty($_SESSION['support_user']) && (int) ($_SESSION['support_last_seen'] ?? 0) >= time() - 604800) {
            $user = support_user();
            $names = preg_split('/\s+/u', trim((string) $user['name']), 3);
            $data = [
                'lastName' => $names[0] ?: 'Пользователь',
                'firstName' => $names[1] ?? 'ORPHYS',
                'middleName' => $names[2] ?? '',
                'organizationType' => trim((string) $user['organization']) !== '' ? 'company' : 'individual',
                'organizationName' => $user['organization'],
                'email' => $user['email'],
                'consent' => true,
            ];
        }
        session_write_close();
    }
    foreach (['lastName', 'firstName', 'organizationType', 'email'] as $field) if (trim((string) ($data[$field] ?? '')) === '') json_response(['error' => 'Заполните обязательные поля'], 422);
    $type = (string) $data['organizationType'];
    if (!in_array($type, ['company', 'education', 'individual'], true)) json_response(['error' => 'Выберите тип организации'], 422);
    if ($type !== 'individual' && trim((string) ($data['organizationName'] ?? '')) === '') json_response(['error' => 'Укажите название организации'], 422);
    if (($data['consent'] ?? false) !== true) json_response(['error' => 'Нужно согласие на обработку данных'], 422);
    $email = mb_strtolower(trim((string) $data['email']));
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) json_response(['error' => 'Проверьте адрес электронной почты'], 422);
    $ipHash = hash_hmac('sha256', (string) ($_SERVER['REMOTE_ADDR'] ?? 'unknown'), (string) app_config('download_secret'));
    $rate = db()->prepare('SELECT COUNT(*) FROM download_requests WHERE ip_hash=? AND created_at>?');
    $rate->execute([$ipHash, gmdate('c', time() - 3600)]);
    if ((int) $rate->fetchColumn() >= 10) json_response(['error' => 'Слишком много запросов. Попробуйте позднее.'], 429);
    $release = db()->query('SELECT * FROM releases WHERE active=1 ORDER BY release_date DESC LIMIT 1')->fetch();
    if (!$release) json_response(['error' => 'Дистрибутив временно недоступен'], 503);
    if ($platform === 'linux' && $release['version'] !== '1.4.59') {
        json_response(['error' => 'Для этой версии сборка Linux пока недоступна'], 503);
    }
    $clean = fn(string $key, int $max): string => mb_substr(trim((string) ($data[$key] ?? '')), 0, $max);
    $statement = db()->prepare('INSERT INTO download_requests(last_name,first_name,middle_name,organization_type,organization_name,position,email,phone,comment,consent_at,release_id,ip_hash,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)');
    $now = gmdate('c');
    $statement->execute([$clean('lastName',100),$clean('firstName',100),$clean('middleName',100),$type,$clean('organizationName',180),$clean('position',140),$email,$clean('phone',40),$clean('comment',1200),$now,$release['id'],$ipHash,$now]);
    $payload = base64url_encode(json_encode(['platform' => $platform, 'requestId' => (int) db()->lastInsertId(), 'releaseId' => (int) $release['id'], 'expiresAt' => (time() + 600) * 1000], JSON_UNESCAPED_SLASHES));
    $signature = base64url_encode(hash_hmac('sha256', $payload, (string) app_config('download_secret'), true));
    json_response(['downloadUrl' => '/api/download/' . $payload . '.' . $signature]);
}
if ($action === 'download') {
    $parts = explode('.', (string) ($_GET['token'] ?? ''));
    if (count($parts) !== 2) json_response(['error' => 'Недействительная ссылка'], 403);
    [$payload, $signature] = $parts;
    $expected = base64url_encode(hash_hmac('sha256', $payload, (string) app_config('download_secret'), true));
    if (!hash_equals($expected, $signature)) json_response(['error' => 'Недействительная ссылка'], 403);
    $grant = json_decode((string) base64url_decode($payload), true);
    if (!is_array($grant) || (int) ($grant['expiresAt'] ?? 0) < (int) (microtime(true) * 1000)) json_response(['error' => 'Ссылка истекла'], 403);
    $statement = db()->prepare('SELECT r.*,d.downloaded_at FROM releases r JOIN download_requests d ON d.release_id=r.id WHERE r.id=? AND d.id=? AND r.active=1');
    $statement->execute([(int) $grant['releaseId'], (int) $grant['requestId']]);
    $release = $statement->fetch();
    if (!$release) json_response(['error' => 'Файл недоступен'], 404);
    if ($release['downloaded_at']) json_response(['error' => 'Ссылка уже использована'], 410);
    // Older links were issued for Windows before the platform field existed.
    $platform = $grant['platform'] ?? 'windows';
    if ($platform === 'linux' || $release['filename'] === 'github-orphys-1.4.59.exe') {
        if ($release['version'] !== '1.4.59') json_response(['error' => 'Сборка недоступна'], 404);
        require_once dirname(__DIR__, 3) . '/mars_app/platform-release.php';
        stream_platform_release(db(), (int) $grant['requestId'], $platform, $release);
    }
    $file = storage_path('releases/' . basename($release['filename']));
    if (!is_file($file)) json_response(['error' => 'Файл не найден'], 404);
    db()->prepare('UPDATE download_requests SET downloaded_at=? WHERE id=? AND downloaded_at IS NULL')->execute([gmdate('c'), (int) $grant['requestId']]);
    $size = filesize($file); $start = 0; $end = $size - 1; $status = 200;
    if (isset($_SERVER['HTTP_RANGE']) && preg_match('/bytes=(\d*)-(\d*)/', $_SERVER['HTTP_RANGE'], $match)) {
        $start = $match[1] !== '' ? (int) $match[1] : 0; $end = $match[2] !== '' ? (int) $match[2] : $end;
        if ($start > $end || $end >= $size) { header("Content-Range: bytes */$size"); http_response_code(416); exit; }
        $status = 206;
    }
    http_response_code($status);
    header('Content-Type: ' . $release['mime_type']); header('X-Content-Type-Options: nosniff'); header('Accept-Ranges: bytes'); header('Cache-Control: private, no-store');
    header('Content-Length: ' . ($end - $start + 1)); if ($status === 206) header("Content-Range: bytes $start-$end/$size");
    header("Content-Disposition: attachment; filename*=UTF-8''" . rawurlencode($release['original_name']));
    $handle = fopen($file, 'rb'); fseek($handle, $start); $remaining = $end - $start + 1;
    while ($remaining > 0 && !feof($handle)) { $chunk = fread($handle, min(1048576, $remaining)); echo $chunk; flush(); $remaining -= strlen($chunk); }
    fclose($handle); exit;
}
json_response(['error' => 'Не найдено'], 404);
