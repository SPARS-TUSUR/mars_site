<?php
declare(strict_types=1);
require dirname(__DIR__, 4) . '/mars_app/bootstrap.php';
require_admin();
header('Content-Type: text/csv; charset=utf-8');
header('Content-Disposition: attachment; filename="mars-download-requests.csv"');
header('Cache-Control: no-store');
$output = fopen('php://output', 'wb'); fwrite($output, "\xEF\xBB\xBF");
fputcsv($output, ['Дата','Фамилия','Имя','Отчество','Тип','Организация','Должность','Email','Телефон','Комментарий','Версия','Скачано']);
$rows = db()->query('SELECT d.*,r.version FROM download_requests d JOIN releases r ON r.id=d.release_id ORDER BY d.created_at DESC');
foreach ($rows as $row) {
    $safe = fn(mixed $value): string => preg_match('/^[=+\-@]/', (string)$value) ? "'".(string)$value : (string)$value;
    fputcsv($output, array_map($safe, [$row['created_at'],$row['last_name'],$row['first_name'],$row['middle_name'],$row['organization_type'],$row['organization_name'],$row['position'],$row['email'],$row['phone'],$row['comment'],$row['version'],$row['downloaded_at']?'Да':'Нет']));
}
fclose($output);
