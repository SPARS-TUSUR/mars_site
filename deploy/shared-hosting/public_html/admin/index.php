<?php
declare(strict_types=1);
require dirname(__DIR__, 4) . '/mars_app/bootstrap.php';
session_start();

function admin_redirect(string $tab, string $type, string $message): never {
    header('Location: /admin/?tab=' . rawurlencode($tab) . '&' . $type . '=' . rawurlencode($message));
    exit;
}
function store_image_upload(array $file): ?array {
    $error = (int) ($file['error'] ?? UPLOAD_ERR_NO_FILE);
    if ($error === UPLOAD_ERR_NO_FILE) return null;
    if ($error !== UPLOAD_ERR_OK) throw new RuntimeException('Не удалось загрузить изображение.');
    if ((int) ($file['size'] ?? 0) > 10 * 1024 * 1024) throw new RuntimeException('Изображение должно быть меньше 10 МБ.');
    $tmp = (string) ($file['tmp_name'] ?? '');
    $info = @getimagesize($tmp);
    $mime = (string) ($info['mime'] ?? '');
    $extensions = ['image/jpeg'=>'jpg','image/png'=>'png','image/webp'=>'webp'];
    if (!isset($extensions[$mime])) throw new RuntimeException('Для изображений разрешены JPG, PNG и WebP.');
    $filename = bin2hex(random_bytes(16)) . '.' . $extensions[$mime];
    $target = storage_path('media/' . $filename);
    if (!move_uploaded_file($tmp, $target)) throw new RuntimeException('Не удалось сохранить изображение.');
    chmod($target, 0600);
    return ['filename'=>$filename,'original_name'=>basename((string)$file['name']),'mime_type'=>$mime,'path'=>$target];
}
function gallery_uploads(array $files): array {
    $uploads = [];
    foreach (($files['name'] ?? []) as $index => $name) {
        $uploads[] = ['name'=>$name,'type'=>$files['type'][$index]??'','tmp_name'=>$files['tmp_name'][$index]??'','error'=>$files['error'][$index]??UPLOAD_ERR_NO_FILE,'size'=>$files['size'][$index]??0];
    }
    return $uploads;
}

if (isset($_GET['logout'])) { session_destroy(); header('Location: /admin/'); exit; }
$error = (string) ($_GET['error'] ?? '');
$message = (string) ($_GET['saved'] ?? '');
if (empty($_SESSION['admin']) && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $statement = db()->prepare('SELECT * FROM users WHERE email=?');
    $statement->execute([mb_strtolower(trim((string) ($_POST['email'] ?? '')))]);
    $user = $statement->fetch();
    if ($user && password_verify((string) ($_POST['password'] ?? ''), $user['password_hash'])) {
        session_regenerate_id(true); $_SESSION['admin'] = $user['id']; header('Location: /admin/'); exit;
    }
    $error = 'Неверная почта или пароль';
}

if (!empty($_SESSION['admin']) && $_SERVER['REQUEST_METHOD'] === 'POST') {
    check_csrf();
    $action = (string) ($_POST['action'] ?? '');
    $storedFiles = [];
    try {
        if ($action === 'settings') {
            $raw = trim((string) ($_POST['metrica'] ?? ''));
            if ($raw !== '' && !preg_match('/^\d{5,12}$/', $raw)) throw new RuntimeException('Введите только числовой номер счётчика.');
            $statement = db()->prepare("INSERT INTO settings(key,value) VALUES('yandex_metrica_id',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value");
            $statement->execute([$raw]);
            admin_redirect('analytics', 'saved', 'Настройки Метрики сохранены.');
        }
        if ($action === 'content') {
            $title = trim((string) ($_POST['title'] ?? ''));
            $slug = trim((string) ($_POST['slug'] ?? ''));
            $slug = trim((string) preg_replace('/[^a-z0-9-]+/', '-', strtolower($slug)), '-');
            $kind = (string) ($_POST['kind'] ?? 'publication');
            $variant = (string) ($_POST['variant'] ?? 'standard');
            $videoUrl = trim((string) ($_POST['video_url'] ?? ''));
            if ($title === '' || $slug === '') throw new RuntimeException('Заполните название и адрес материала.');
            if (!in_array($kind, ['publication','news','project','help','example','video'], true)) throw new RuntimeException('Неизвестный раздел.');
            if (!in_array($variant, ['standard','wide','featured'], true)) throw new RuntimeException('Неизвестный вид карточки.');
            if ($videoUrl !== '' && video_embed_url($videoUrl) === null) throw new RuntimeException('Укажите ссылку RuTube, VK Video или YouTube, которую можно встроить.');
            $cover = store_image_upload($_FILES['cover'] ?? []);
            if ($cover) $storedFiles[] = $cover['path'];
            $gallery = [];
            foreach (gallery_uploads($_FILES['gallery'] ?? []) as $upload) {
                $saved = store_image_upload($upload);
                if ($saved) { $gallery[] = $saved; $storedFiles[] = $saved['path']; }
            }
            $alts = preg_split('/\R/', trim((string) ($_POST['gallery_alt'] ?? ''))) ?: [];
            $now = gmdate('c');
            db()->beginTransaction();
            $statement = db()->prepare('INSERT INTO content(title,slug,kind,category,summary,body,variant,published,created_at,updated_at,cover_filename,cover_alt,video_url) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)');
            $statement->execute([$title,$slug,$kind,trim((string)($_POST['category']??'')),trim((string)($_POST['summary']??'')),trim((string)($_POST['body']??'')),$variant,isset($_POST['published'])?1:0,$now,$now,$cover['filename']??'',trim((string)($_POST['cover_alt']??'')),$videoUrl]);
            $contentId = (int) db()->lastInsertId();
            $mediaStatement = db()->prepare('INSERT INTO content_media(content_id,filename,original_name,mime_type,alt_text,sort_order,created_at) VALUES(?,?,?,?,?,?,?)');
            foreach ($gallery as $index => $media) $mediaStatement->execute([$contentId,$media['filename'],$media['original_name'],$media['mime_type'],trim((string)($alts[$index]??'')),$index,$now]);
            db()->commit();
            admin_redirect('content', 'saved', 'Материал добавлен и готов к просмотру на сайте.');
        }
        if ($action === 'release') {
            if (!isset($_FILES['distribution']) || $_FILES['distribution']['error'] !== UPLOAD_ERR_OK) throw new RuntimeException('Не удалось загрузить файл.');
            $original = basename((string) $_FILES['distribution']['name']);
            $ext = strtolower(pathinfo($original, PATHINFO_EXTENSION));
            if (!in_array($ext, ['exe','zip','msi'], true)) throw new RuntimeException('Разрешены EXE, MSI и ZIP.');
            $stored = bin2hex(random_bytes(16)) . '.' . $ext;
            $target = storage_path('releases/' . $stored);
            if (!move_uploaded_file($_FILES['distribution']['tmp_name'], $target)) throw new RuntimeException('Не удалось сохранить файл.');
            chmod($target, 0600); $storedFiles[] = $target;
            db()->beginTransaction(); db()->exec('UPDATE releases SET active=0');
            $statement = db()->prepare('INSERT INTO releases(version,filename,original_name,mime_type,filesize,checksum,release_date,changelog,active,created_at) VALUES(?,?,?,?,?,?,?,?,1,?)');
            $statement->execute([trim((string)($_POST['version']??'')),$stored,$original,mime_content_type($target)?:'application/octet-stream',filesize($target),hash_file('sha256',$target),gmdate('c'),trim((string)($_POST['changelog']??'')),gmdate('c')]);
            db()->commit();
            admin_redirect('releases', 'saved', 'Новая версия опубликована.');
        }
    } catch (Throwable $exception) {
        if (db()->inTransaction()) db()->rollBack();
        foreach ($storedFiles as $path) if (is_file($path)) @unlink($path);
        $tab = in_array($action, ['content','release','settings'], true) ? ['content'=>'content','release'=>'releases','settings'=>'analytics'][$action] : 'overview';
        admin_redirect($tab, 'error', $exception->getMessage());
    }
}

$logged = !empty($_SESSION['admin']);
$token = csrf_token();
$allowedTabs = ['overview','content','releases','requests','analytics'];
$tab = in_array((string)($_GET['tab']??''), $allowedTabs, true) ? (string)$_GET['tab'] : 'overview';
$metrica = $logged ? (string)(db()->query("SELECT value FROM settings WHERE key='yandex_metrica_id'")->fetchColumn() ?: '') : '';
$releases = $logged ? db()->query('SELECT * FROM releases ORDER BY created_at DESC')->fetchAll() : [];
$content = $logged ? db()->query('SELECT * FROM content ORDER BY created_at DESC')->fetchAll() : [];
$requests = $logged ? db()->query('SELECT d.*,r.version FROM download_requests d JOIN releases r ON r.id=d.release_id ORDER BY d.created_at DESC LIMIT 200')->fetchAll() : [];
$activeRelease = array_values(array_filter($releases, static fn(array $row): bool => (bool)$row['active']))[0] ?? null;
$labels = ['overview'=>'Обзор','content'=>'Материалы','releases'=>'Дистрибутив','requests'=>'Анкеты','analytics'=>'Метрика'];
?><!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Управление — СМ МАРС</title><style>
:root{color-scheme:dark;--bg:#061019;--panel:#0b1d28;--panel2:#0e2633;--line:#1e3d4c;--cyan:#22d3ee;--cyan2:#0891b2;--text:#edf8ff;--muted:#91a9b8;--good:#47e6ac;--bad:#ff8a9a}*{box-sizing:border-box}body{margin:0;background:radial-gradient(circle at 20% 0,#0c2634 0,transparent 35%),var(--bg);color:var(--text);font:15px Inter,system-ui,sans-serif;min-height:100vh}a{color:var(--cyan)}button,input,select,textarea{font:inherit}.login{width:min(430px,calc(100% - 32px));margin:12vh auto;padding:34px;border:1px solid var(--line);border-radius:24px;background:rgba(11,29,40,.94);box-shadow:0 30px 80px #0008}.login h1{font-size:38px;margin:0}.login p{color:var(--muted)}.app{display:grid;grid-template-columns:260px 1fr;min-height:100vh}.sidebar{position:sticky;top:0;height:100vh;padding:28px 20px;border-right:1px solid var(--line);background:#07141dd9;backdrop-filter:blur(18px)}.brand{display:flex;align-items:center;gap:12px;color:var(--text);text-decoration:none;margin:0 10px 36px}.brand__mark{display:grid;place-items:center;width:44px;height:44px;border:1px solid var(--cyan2);border-radius:14px;color:var(--cyan);font-weight:900}.brand strong{display:block;font-size:18px}.brand small{display:block;color:var(--muted);font-size:10px;letter-spacing:.08em}.nav{display:grid;gap:7px}.nav a{display:flex;justify-content:space-between;padding:13px 14px;border:1px solid transparent;border-radius:12px;color:var(--muted);text-decoration:none}.nav a:hover,.nav a.active{color:var(--text);background:var(--panel2);border-color:var(--line)}.nav span{color:#55717f}.sidebar__bottom{position:absolute;left:30px;right:30px;bottom:28px;display:flex;justify-content:space-between}.main{padding:44px clamp(24px,5vw,72px) 90px;min-width:0}.top{display:flex;justify-content:space-between;align-items:end;gap:20px;margin-bottom:30px}.top p,.muted{color:var(--muted)}h1{font-size:clamp(34px,5vw,60px);line-height:1;margin:5px 0 0}h2{font-size:24px;margin:0 0 20px}h3{font-size:17px;margin:0}.eyebrow{color:var(--cyan);font-size:11px;font-weight:800;letter-spacing:.14em;text-transform:uppercase}.panel{padding:26px;margin-bottom:18px;border:1px solid var(--line);border-radius:22px;background:linear-gradient(145deg,rgba(14,38,51,.9),rgba(8,24,34,.92));box-shadow:0 16px 50px #0003}.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:18px}.stat{padding:22px;border:1px solid var(--line);border-radius:18px;background:var(--panel)}.stat strong{display:block;font-size:32px;margin-top:8px}.quick{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}.quick a{display:block;padding:22px;border:1px solid var(--line);border-radius:17px;background:var(--panel2);text-decoration:none;color:var(--text)}.quick span{display:block;color:var(--muted);margin-top:7px}.form{display:grid;gap:17px}.grid{display:grid;grid-template-columns:1fr 1fr;gap:17px}.field{display:grid;gap:8px;color:var(--muted);font-size:12px;font-weight:650}.hint{font-weight:400;color:#668493;line-height:1.5}input,select,textarea{width:100%;padding:14px;border:1px solid var(--line);border-radius:11px;background:#06141d;color:var(--text);outline:0}input:focus,select:focus,textarea:focus{border-color:var(--cyan2);box-shadow:0 0 0 3px #0891b222}textarea{min-height:120px;resize:vertical}.body-field textarea{min-height:250px}.check{display:flex;align-items:center;gap:10px;color:var(--muted)}.check input{width:18px;height:18px}.button{display:inline-flex;justify-content:center;align-items:center;width:max-content;padding:14px 19px;border:0;border-radius:11px;background:linear-gradient(135deg,var(--cyan),#38bdf8);color:#03131b;font-weight:800;cursor:pointer;text-decoration:none}.button--quiet{background:var(--panel2);border:1px solid var(--line);color:var(--text)}.notice{padding:14px 16px;margin-bottom:18px;border:1px solid #256852;border-radius:12px;background:#0c302b;color:#aaf5d4}.notice.error{border-color:#7b3542;background:#351722;color:#ffd0d6}.table{overflow:auto;margin-top:20px}table{width:100%;border-collapse:collapse;min-width:760px}th,td{padding:12px;border-bottom:1px solid var(--line);text-align:left;font-size:12px}th{color:var(--muted)}.badge{display:inline-flex;padding:5px 9px;border:1px solid #246d58;border-radius:99px;color:var(--good);background:#0d3028}.badge--off{border-color:var(--line);color:var(--muted);background:transparent}.status{display:flex;align-items:center;gap:12px;padding:18px;border:1px solid var(--line);border-radius:15px;background:#06141d}.status i{width:11px;height:11px;border-radius:50%;background:var(--good);box-shadow:0 0 16px var(--good)}.status.off i{background:#607684;box-shadow:none}.steps{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin:20px 0}.step{padding:18px;border:1px solid var(--line);border-radius:15px}.step b{display:grid;place-items:center;width:27px;height:27px;border-radius:9px;background:#103647;color:var(--cyan);margin-bottom:12px}.step p{color:var(--muted);line-height:1.5;margin:0}.file-card{padding:20px;border:1px solid var(--line);border-radius:16px;background:#06141d}.file-card strong{font-size:20px}.file-card p{color:var(--muted);margin-bottom:0}@media(max-width:900px){.app{display:block}.sidebar{position:relative;height:auto;border-right:0;border-bottom:1px solid var(--line);padding:18px}.brand{margin-bottom:18px}.nav{display:flex;overflow:auto}.nav a{white-space:nowrap}.sidebar__bottom{position:static;margin-top:15px}.main{padding-top:30px}.stats,.steps{grid-template-columns:1fr}.quick,.grid{grid-template-columns:1fr}}@media(max-width:560px){.panel{padding:19px}.top{align-items:start;flex-direction:column}.main{padding-inline:16px}}
</style></head><body>
<?php if(!$logged):?><section class="login"><p class="eyebrow">Администрирование</p><h1>СМ МАРС</h1><p>Войдите, чтобы обновлять сайт и просматривать анкеты.</p><?php if($error):?><p class="notice error"><?=h($error)?></p><?php endif?><form method="post" class="form"><label class="field">Электронная почта<input type="email" name="email" required autocomplete="username"></label><label class="field">Пароль<input type="password" name="password" required autocomplete="current-password"></label><button class="button">Войти</button></form></section>
<?php else:?><div class="app"><aside class="sidebar"><a class="brand" href="/admin/"><span class="brand__mark">M</span><span><strong>СМ МАРС</strong><small>УПРАВЛЕНИЕ САЙТОМ</small></span></a><nav class="nav"><?php foreach($labels as $key=>$label):?><a data-admin-tab href="/admin/?tab=<?=$key?>" class="<?=$tab===$key?'active':''?>"><?=h($label)?><span>→</span></a><?php endforeach?></nav><div class="sidebar__bottom"><a href="/" target="_blank">Открыть сайт</a><a href="?logout=1">Выйти</a></div></aside><main class="main"><header class="top"><div><p class="eyebrow">Панель администратора</p><h1><?=h($labels[$tab])?></h1></div><?php if($tab==='content'):?><a class="button button--quiet" href="/materials" target="_blank">Посмотреть материалы ↗</a><?php endif?></header><?php if($message):?><div class="notice"><?=h($message)?></div><?php endif?><?php if($error):?><div class="notice error"><?=h($error)?></div><?php endif?>

<?php if($tab==='overview'):?><div class="stats"><div class="stat"><span class="muted">Материалы</span><strong><?=count($content)?></strong></div><div class="stat"><span class="muted">Анкеты</span><strong><?=count($requests)?></strong></div><div class="stat"><span class="muted">Текущая версия</span><strong><?=h((string)($activeRelease['version']??'—'))?></strong></div></div><section class="panel"><h2>Что хотите обновить?</h2><div class="quick"><a href="?tab=content"><h3>Добавить материал</h3><span>Текст, обложка, галерея или видео</span></a><a href="?tab=releases"><h3>Загрузить новую версию</h3><span>Опубликовать EXE, MSI или ZIP</span></a><a href="?tab=requests"><h3>Посмотреть анкеты</h3><span>Заявки перед скачиванием и CSV</span></a><a href="?tab=analytics"><h3>Подключить Метрику</h3><span>Вставить номер счётчика Яндекса</span></a></div></section><?php endif?>

<?php if($tab==='content'):?><section class="panel"><h2>Новый материал</h2><p class="muted">Заполните карточку, добавьте медиа и опубликуйте. На сайте всё разместится автоматически.</p><form method="post" enctype="multipart/form-data" class="form" id="content-form"><input type="hidden" name="csrf" value="<?=h($token)?>"><input type="hidden" name="action" value="content"><div class="grid"><label class="field">Название<input name="title" required data-title></label><label class="field">Адрес страницы<input name="slug" required placeholder="new-material" pattern="[a-z0-9-]+" data-slug><span class="hint">Латинские буквы, цифры и дефисы. Заполнится автоматически.</span></label><label class="field">Раздел<select name="kind"><option value="publication">Материал</option><option value="news">Новость</option><option value="project">Проект</option><option value="help">Справка</option><option value="example">Пример</option><option value="video">Видео</option></select></label><label class="field">Размер карточки<select name="variant"><option value="standard">Обычная</option><option value="wide">Широкая</option><option value="featured">Крупная</option></select></label></div><label class="field">Категория<input name="category" placeholder="Например: обучение"></label><label class="field">Краткое описание<textarea name="summary" required placeholder="Два-три предложения для карточки материала"></textarea></label><label class="field body-field">Основной текст<textarea name="body" placeholder="Текст материала. Начните строку с ## для крупного подзаголовка."></textarea><span class="hint">Пустая строка создаёт новый абзац. «## Заголовок» и «### Подзаголовок» оформляются автоматически.</span></label><div class="grid"><label class="field">Обложка<input type="file" name="cover" accept="image/jpeg,image/png,image/webp"><span class="hint">JPG, PNG или WebP до 10 МБ.</span></label><label class="field">Описание обложки<input name="cover_alt" placeholder="Что изображено на картинке"></label></div><label class="field">Галерея<input type="file" name="gallery[]" accept="image/jpeg,image/png,image/webp" multiple><span class="hint">Можно выбрать несколько файлов сразу. Они соберутся в адаптивную сетку.</span></label><label class="field">Подписи к галерее<textarea name="gallery_alt" placeholder="Одна подпись на строку — в порядке выбранных изображений"></textarea></label><label class="field">Ссылка на видео<input type="url" name="video_url" placeholder="https://rutube.ru/video/..."><span class="hint">Поддерживаются RuTube, VK Video и YouTube. Посетитель смотрит видео прямо на странице.</span></label><label class="check"><input type="checkbox" name="published" checked> Опубликовать сразу</label><button class="button">Добавить материал</button></form></section><section class="panel"><h2>Опубликованные материалы</h2><div class="table"><table><tr><th>Название</th><th>Раздел</th><th>Адрес</th><th>Медиа</th><th>Статус</th></tr><?php foreach($content as $row):?><tr><td><a href="/materials/<?=rawurlencode((string)$row['slug'])?>" target="_blank"><?=h((string)$row['title'])?></a></td><td><?=h((string)$row['kind'])?></td><td><?=h((string)$row['slug'])?></td><td><?=((string)$row['cover_filename']!==''?'Обложка ':'')?><?=((string)$row['video_url']!==''?'Видео':'')?></td><td><span class="badge <?=$row['published']?'':'badge--off'?>"><?=$row['published']?'Опубликован':'Черновик'?></span></td></tr><?php endforeach?></table></div></section><?php endif?>

<?php if($tab==='releases'):?><section class="panel"><h2>Новая версия дистрибутива</h2><p class="muted">После загрузки файл сразу станет актуальной версией для новых анкет.</p><form method="post" enctype="multipart/form-data" class="form"><input type="hidden" name="csrf" value="<?=h($token)?>"><input type="hidden" name="action" value="release"><div class="grid"><label class="field">Версия<input name="version" required placeholder="2026.09"></label><label class="field">Файл EXE, MSI или ZIP<input type="file" name="distribution" required accept=".exe,.msi,.zip"></label></div><label class="field">Что изменилось<textarea name="changelog"></textarea></label><button class="button">Загрузить и сделать активной</button></form></section><section class="panel"><h2>История версий</h2><?php if(!$releases):?><p class="muted">Версий пока нет.</p><?php else:?><div class="table"><table><tr><th>Версия</th><th>Файл</th><th>Размер</th><th>Статус</th></tr><?php foreach($releases as $row):?><tr><td><?=h((string)$row['version'])?></td><td><?=h((string)$row['original_name'])?></td><td><?=number_format($row['filesize']/1048576,1,',',' ')?> МБ</td><td><span class="badge <?=$row['active']?'':'badge--off'?>"><?=$row['active']?'Активна':'Архив'?></span></td></tr><?php endforeach?></table></div><?php endif?></section><?php endif?>

<?php if($tab==='requests'):?><section class="panel"><div class="top"><div><h2>Заявки на скачивание</h2><p class="muted">Данные сохраняются в защищённой базе на сервере.</p></div><a class="button button--quiet" href="/admin/export.php">Скачать CSV</a></div><div class="table"><table><tr><th>Дата</th><th>Имя</th><th>Тип</th><th>Организация</th><th>Email</th><th>Версия</th><th>Скачано</th></tr><?php foreach($requests as $row):?><tr><td><?=h((string)$row['created_at'])?></td><td><?=h($row['last_name'].' '.$row['first_name'])?></td><td><?=h((string)$row['organization_type'])?></td><td><?=h((string)$row['organization_name'])?></td><td><a href="mailto:<?=h((string)$row['email'])?>"><?=h((string)$row['email'])?></a></td><td><?=h((string)$row['version'])?></td><td><?=$row['downloaded_at']?'Да':'Нет'?></td></tr><?php endforeach?></table></div></section><?php endif?>

<?php if($tab==='analytics'):?><section class="panel"><h2>Яндекс Метрика</h2><div class="status <?=$metrica===''?'off':''?>"><i></i><div><strong><?=$metrica!==''?'Счётчик подключён':'Счётчик пока не указан'?></strong><div class="muted"><?=$metrica!==''?'Номер '.h($metrica).' загружается после согласия посетителя.':'Создайте счётчик в Яндексе и вставьте его номер ниже.'?></div></div></div><div class="steps"><div class="step"><b>1</b><p>Откройте <a href="https://metrika.yandex.ru/list" target="_blank" rel="noopener">Яндекс Метрику</a> и создайте счётчик для se-mars.ru.</p></div><div class="step"><b>2</b><p>Скопируйте числовой номер счётчика без HTML-кода.</p></div><div class="step"><b>3</b><p>Вставьте номер и сохраните. Отчёты появятся в кабинете Яндекса.</p></div></div><form method="post" class="form"><input type="hidden" name="csrf" value="<?=h($token)?>"><input type="hidden" name="action" value="settings"><label class="field">Номер счётчика<input name="metrica" value="<?=h($metrica)?>" inputmode="numeric" placeholder="12345678"></label><button class="button">Сохранить подключение</button></form><p class="muted">Счётчик невидим для посетителей. На сайте Метрика запускается только после согласия на аналитику.</p></section><?php endif?>
<?php if($tab==='analytics' && $metrica!==''):?><section class="panel"><h2>Статистика посещений</h2><p class="muted">Подробные данные, источники переходов и действия посетителей доступны только владельцам счётчика в кабинете Яндекса.</p><a class="button" href="https://metrika.yandex.ru/dashboard?id=<?=rawurlencode($metrica)?>" target="_blank" rel="noopener">Открыть статистику ↗</a></section><?php endif?>
</main></div><script>
(()=>{const title=document.querySelector('[data-title]'),slug=document.querySelector('[data-slug]');if(!title||!slug)return;let manual=false;slug.addEventListener('input',()=>manual=slug.value.length>0);title.addEventListener('input',()=>{if(manual)return;const map={'а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','ё':'e','ж':'zh','з':'z','и':'i','й':'y','к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f','х':'h','ц':'c','ч':'ch','ш':'sh','щ':'sch','ъ':'','ы':'y','ь':'','э':'e','ю':'yu','я':'ya'};slug.value=title.value.toLowerCase().split('').map(c=>map[c]??c).join('').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')})})();
</script><?php endif?></body></html>
