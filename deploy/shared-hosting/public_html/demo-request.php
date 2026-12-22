<?php
declare(strict_types=1);
require dirname(__DIR__, 3) . '/mars_app/bootstrap.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') json_response(['error'=>'Требуется POST'], 405);
if (!str_starts_with($_SERVER['CONTENT_TYPE'] ?? '', 'application/json')
    || !in_array($_SERVER['HTTP_ORIGIN'] ?? '', ['https://orphys.ru','https://www.orphys.ru'], true)) {
    json_response(['error'=>'Отправьте запрос со страницы ORPHYS.'], 403);
}
$data = json_decode(file_get_contents('php://input', false, null, 0, 16385), true);
if (!is_array($data) || ($data['consent'] ?? null) !== true || !empty($data['website'])) {
    json_response(['error'=>'Проверьте форму и согласие на обработку данных.'], 422);
}
foreach (['name'=>100, 'email'=>254, 'company'=>140, 'task'=>2000] as $key=>$max) {
    $value = $data[$key] ?? '';
    if (!is_string($value) || mb_strlen($value) > $max || ($key !== 'company' && trim($value) === '')) {
        json_response(['error'=>'Укажите имя, почту и задачу.'], 422);
    }
    $fields[$key] = trim($value);
}
if (!filter_var($fields['email'], FILTER_VALIDATE_EMAIL)) json_response(['error'=>'Проверьте адрес почты.'], 422);

try {
    require_once dirname(__DIR__, 3) . '/mars_app/support.php';
    support_limit('demo', $_SERVER['REMOTE_ADDR'] ?? '', 5, 3600);
    $body = "Имя: {$fields['name']}\nПочта: {$fields['email']}\nОрганизация: {$fields['company']}\n\nЗадача:\n{$fields['task']}";
    support_enqueue('support@orphys.ru', 'Запрос демонстрации ORPHYS', $body);
} catch (Throwable $e) {
    json_response(['error'=>'Заявку не удалось принять. Напишите на support@orphys.ru.'], 503);
}
json_response(['accepted'=>true], 202);
