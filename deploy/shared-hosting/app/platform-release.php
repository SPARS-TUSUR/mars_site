<?php
declare(strict_types=1);

function stream_platform_release(PDO $database, int $requestId, string $platform, array $release): never {
    if ($platform === 'linux') {
        $release['original_name'] = 'orphys-1.4.59-7.edu.x86_64.rpm';
        $release['filesize'] = 825049291;
    }
    $asset = $platform === 'linux' ? $release['original_name'] : 'Orphys-Setup-1.4.59.exe';
    $length = (int)$release['filesize'];
    $upstreamStatus = 0;
    $upstreamHeaders = [];
    $started = false;
    $claimedAt = null;
    $sent = 0;
    $head = ($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'HEAD';
    $curl = curl_init('https://github.com/fakeRrak/mars-release/releases/download/v1.4.59/' . $asset);
    if ($curl === false) json_response(['error' => 'Установщик временно недоступен'], 502);

    $valid = static function () use (&$upstreamStatus, &$upstreamHeaders, $length): bool {
        return $upstreamStatus === 200 && ($upstreamHeaders['content-length'] ?? '') === (string)$length;
    };
    $sendHeaders = static function () use ($release, $length): void {
        http_response_code(200);
        header('Content-Type: application/octet-stream');
        header('Content-Length: ' . $length);
        header('Content-Disposition: attachment; filename*=UTF-8\'\'' . rawurlencode($release['original_name']));
        header('Accept-Ranges: none');
        header('Cache-Control: private, no-store');
        header('X-Content-Type-Options: nosniff');
        header('X-Accel-Buffering: no');
    };

    ignore_user_abort(true);
    curl_setopt_array($curl, [
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_MAXREDIRS => 3,
        CURLOPT_PROTOCOLS => CURLPROTO_HTTPS,
        CURLOPT_REDIR_PROTOCOLS => CURLPROTO_HTTPS,
        CURLOPT_CONNECTTIMEOUT => 15,
        CURLOPT_TIMEOUT => 900,
        CURLOPT_NOBODY => $head,
        CURLOPT_HTTPHEADER => ['Accept-Encoding: identity'],
        CURLOPT_HEADERFUNCTION => static function ($handle, string $line) use (&$upstreamStatus, &$upstreamHeaders): int {
            if (preg_match('/^HTTP\/\S+ (\d{3})/', $line, $match)) {
                $upstreamStatus = (int)$match[1];
                $upstreamHeaders = [];
            } elseif (str_contains($line, ':')) {
                [$name, $value] = explode(':', $line, 2);
                $upstreamHeaders[strtolower(trim($name))] = trim($value);
            }
            return strlen($line);
        },
        CURLOPT_WRITEFUNCTION => static function ($handle, string $chunk) use (
            &$started, &$claimedAt, &$sent, $database, $requestId, $length, $valid, $sendHeaders
        ): int {
            if (!$started) {
                if (!$valid()) return 0;
                $now = gmdate('c');
                $claim = $database->prepare('UPDATE download_requests SET downloaded_at=? WHERE id=? AND downloaded_at IS NULL');
                $claim->execute([$now, $requestId]);
                if ($claim->rowCount() !== 1) return 0;
                $claimedAt = $now;
                $sendHeaders();
                $started = true;
            }
            $bytes = strlen($chunk);
            if ($sent + $bytes > $length) return 0;
            echo $chunk;
            flush();
            $sent += $bytes;
            return connection_aborted() ? 0 : $bytes;
        },
    ]);
    $success = curl_exec($curl);

    if ($head && $success && $valid()) {
        $sendHeaders();
        exit;
    }
    if ($started && $success && $sent === $length) exit;
    if ($claimedAt !== null) {
        $retry = $database->prepare('UPDATE download_requests SET downloaded_at=NULL WHERE id=? AND downloaded_at=?');
        $retry->execute([$requestId, $claimedAt]);
        exit;
    }
    if ($valid() && !$head) {
        $check = $database->prepare('SELECT downloaded_at FROM download_requests WHERE id=?');
        $check->execute([$requestId]);
        if ($check->fetchColumn()) json_response(['error' => 'Ссылка уже использована'], 410);
    }
    json_response(['error' => 'Установщик временно недоступен'], 502);
}
