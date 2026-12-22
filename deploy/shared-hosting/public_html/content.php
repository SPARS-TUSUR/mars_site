<?php
declare(strict_types=1);
require dirname(__DIR__, 3) . '/mars_app/bootstrap.php';

$slug = trim((string) ($_GET['slug'] ?? ''));
$section = (string) ($_GET['section'] ?? 'materials');
$materialKind = in_array($_GET['kind'] ?? '', ['news','articles','reading'], true) ? $_GET['kind'] : '';
$map = ['materials'=>['publication','video','news'],'projects'=>['project'],'news'=>['news'],'help'=>['help'],'examples'=>['example']];
$titles = ['materials'=>'Материалы','projects'=>'Решения','news'=>'Новости','help'=>'Справка','examples'=>'Пошаговые примеры'];
$item = null; $items = []; $gallery = [];
if ($slug !== '') {
    $statement = db()->prepare('SELECT * FROM content WHERE slug=? AND published=1');
    $statement->execute([$slug]);
    $item = $statement->fetch();
    if (!$item) http_response_code(404);
    else {
        $statement = db()->prepare('SELECT * FROM content_media WHERE content_id=? ORDER BY sort_order,id');
        $statement->execute([$item['id']]);
        $gallery = $statement->fetchAll();
    }
} else {
    $kinds = $map[$section] ?? $map['materials'];
    if ($section === 'materials' && $materialKind !== '') $kinds = $materialKind === 'news' ? ['news'] : ($materialKind === 'reading' ? ['publication'] : ['video']);
    $marks = implode(',', array_fill(0, count($kinds), '?'));
    $statement = db()->prepare("SELECT * FROM content WHERE published=1 AND kind IN ($marks) ORDER BY created_at DESC");
    $statement->execute($kinds);
    $items = $statement->fetchAll();
}

require dirname(__DIR__,3).'/mars_app/seo.php';
$seoPages=json_decode(file_get_contents(dirname(__DIR__,3).'/mars_app/seo-pages.json'),true);
$seoPath=$item?'/materials/'.rawurlencode($item['slug']):'/'.$section;
if($seoPath==='/projects') $seoPages[$seoPath]=['Решения ORPHYS для инженеров и преподавателей','Примеры расчёта установок, проверки автоматики и подготовки операторов.'];
$seoTitle=$item?$item['title'].' — ORPHYS':($seoPages[$seoPath][0]??'Материалы — ORPHYS');
$seoDescription=$item?($item['summary']?:mb_substr($item['body'],0,180)):($seoPages[$seoPath][1]??'Материалы о среде ORPHYS.');
if($slug!==''&&!$item){$seoTitle='Страница не найдена — ORPHYS';header('X-Robots-Tag: noindex');}
$css = '';
$cssCandidates = glob(__DIR__ . '/_next/static/chunks/*.css') ?: [];
usort($cssCandidates, static fn(string $a, string $b): int => filemtime($b) <=> filemtime($a));
foreach ($cssCandidates as $candidate) {
    if (str_contains((string) file_get_contents($candidate), '.content-card')) { $css = $candidate; break; }
}
$metrica = (string) (db()->query("SELECT value FROM settings WHERE key='yandex_metrica_id'")->fetchColumn() ?: '');

$exampleDetails = json_decode((string) file_get_contents(__DIR__ . '/examples-details.json'), true) ?: [];
$projectPreviews = [
    'body-trajectory' => ['mode'=>'layers-2','layers'=>[['src'=>'/images/examples/orphys-projectile-logic-v1.webp','alt'=>'Схема полёта тела','label'=>'Логический'],['src'=>'/images/examples/orphys-projectile-visual-v1.webp','alt'=>'Траектория полёта и падения','label'=>'Траектория']]],
    'dc-circuit' => ['mode'=>'single','layers'=>[['src'=>'/images/examples/orphys-rlc-object-v1.webp','alt'=>'RLC-цепь в среде моделирования ORPHYS']]],
    'projectile-motion' => ['mode'=>'layers-3','layers'=>[
        ['src'=>'/images/examples/orphys-avo-logic-v1.webp','alt'=>'Логический уровень модели АВО','label'=>'Логический'],
        ['src'=>'/images/examples/orphys-avo-object-v1.webp','alt'=>'Объектный уровень модели АВО','label'=>'Объектный'],
        ['src'=>'/images/examples/orphys-avo-visual-v1.webp','alt'=>'Визуальный уровень модели АВО во время расчёта','label'=>'Визуальный · live'],
    ]],
    'control-system-characteristics' => ['mode'=>'single','layers'=>[['src'=>'/images/examples/orphys-oscillation-visual-v1.webp','alt'=>'Фазовая траектория колебательной системы в ORPHYS']]],
    'rlc-time-domain' => ['mode'=>'layers-2','layers'=>[
        ['src'=>'/images/examples/orphys-vessel-object-v1.webp','alt'=>'Объектная схема технологической ёмкости','label'=>'Объектная схема'],
        ['src'=>'/images/examples/orphys-vessel-visual-v1.webp','alt'=>'Визуальная панель заполнения технологической ёмкости','label'=>'Визуальный слой · live'],
    ]],
];
function render_project_preview(array $preview, string $slug): void { ?>
<span class="project-preview project-preview--<?=h($preview['mode'])?> project-preview--<?=h($slug)?>" data-preview="<?=h($preview['mode'])?>"><?php foreach($preview['layers'] as $index=>$layer):?><span class="project-preview__layer" style="--layer-index:<?=$index?>"><img src="<?=h($layer['src'])?>" alt="<?=h($layer['alt'])?>" loading="lazy"><?php if(isset($layer['label'])):?><span class="project-preview__label"><?=h($layer['label'])?></span><?php endif?></span><?php endforeach?></span>
<?php }
function render_release_news_cover(string $version): void { ?>
<span class="release-news-cover" data-tone="<?=((int)explode('.', $version)[2])%3?>"><img src="/images/news/mars-release-cover-v1.webp" alt="" width="1536" height="1024" loading="lazy"><span class="release-news-cover__label"><span>ORPHYS</span><strong><?=h($version)?></strong><small>ОБНОВЛЕНИЕ</small></span></span>
<?php }
function render_body(string $body, bool $example = false): void {
    $minorHeadings = ['Что моделируем', 'Как устроена схема', 'Что видно в результате', 'Задача управления', 'Логический уровень', 'Объектный уровень', 'Что показывает фазовая траектория', 'Как читать результат', 'Задача моделирования', 'Состав объектной схемы', 'Что сравнить'];
    foreach (preg_split('/\R{2,}/', trim($body)) ?: [] as $block) {
        $block = trim($block);
        if ($block === '') continue;
        if ($example && str_starts_with($block, '## ') && in_array(substr($block, 3), $minorHeadings, true)) continue;
        if (str_starts_with($block, '### ')) echo '<h3>' . h(substr($block, 4)) . '</h3>';
        elseif (str_starts_with($block, '## ')) echo '<h2>' . h(substr($block, 3)) . '</h2>';
        else echo '<p>' . nl2br(h($block)) . '</p>';
    }
}
?><!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title><?=h($seoTitle)?></title><?php if($slug===''||$item): $seoExtra=['@type'=>'BreadcrumbList','itemListElement'=>[['@type'=>'ListItem','position'=>1,'name'=>'ORPHYS','item'=>'https://orphys.ru/'],['@type'=>'ListItem','position'=>2,'name'=>$item?$item['title']:($titles[$section]??'Материалы'),'item'=>'https://orphys.ru'.$seoPath]]];mars_seo_head($seoTitle,$seoDescription,$seoPath,$seoExtra);endif?><?php if($css):?><link rel="stylesheet" href="/_next/static/chunks/<?=h(basename($css))?>"><?php endif?><link rel="stylesheet" href="/styles/examples-detail.css?v=20260929-2"><link rel="stylesheet" href="/help/vendor/katex-0.16.11/katex.min.css"><script defer src="/help/vendor/katex-0.16.11/katex.min.js"></script><script defer src="/scripts/content-math.js?v=20260929-3"></script><link rel="stylesheet" href="/styles/content-blocks.css?v=20260929-1"><link rel="stylesheet" href="/styles/release-covers-v1.css"><link rel="icon" href="/favicon.ico?v=studio6" sizes="16x16 32x32 48x48 64x64 128x128 256x256" type="image/x-icon"><link rel="icon" href="/favicon.png?v=studio6" sizes="120x120" type="image/png"><link rel="stylesheet" href="/styles/orphys-brand-v1.css"><link rel="stylesheet" href="/styles/studio.css?v=studio6"><script defer src="/scripts/studio.js?v=studio6"></script><link rel="stylesheet" href="/styles/experience.css?v=6"><script defer src="/scripts/experience.js?v=6"></script><script defer src="/scripts/screen.js?v=6"></script></head><body class="orphys-content-page">
<header class="site-header"><div class="shell site-header__inner"><a class="brand" href="/"><img class="brand__logo" src="/images/branding/orphys-silver-v1.svg" width="566" height="116" alt="ORPHYS — Среда инженерного моделирования"></a><nav class="desktop-nav" aria-label="Основная навигация"><a href="/capabilities/">Возможности</a><a href="/examples">Примеры</a><a href="/projects">Решения</a><a href="/materials">Материалы</a><a href="/help/">Справка</a><a href="/contacts/">Контакты</a></nav><a class="button button--small button--outline" href="/download/">Скачать</a></div></header>
<?php if($item): $embed=video_embed_url((string)$item['video_url']);?>
<main class="page detail-page"><article class="shell detail-page__article"<?php if($item['kind']==='example'):?> data-example="true"<?php endif?>><a class="detail-page__back" href="<?=$item['kind']==='example'?'/examples':'/materials'?>">← <?=$item['kind']==='example'?'Все примеры':'Все материалы'?></a><header><p class="eyebrow"><?=h((string)$item['category'])?></p><h1><?=h((string)$item['title'])?></h1><p><?=h((string)$item['summary'])?></p></header>
<?php if((string)$item['cover_filename']!==''):?><figure class="article-cover"><img src="/media/<?=rawurlencode((string)$item['cover_filename'])?>" alt="<?=h((string)($item['cover_alt']?:$item['title']))?>"></figure><?php endif?>
<?php if($embed):?><div class="article-video"><iframe src="<?=h($embed)?>" title="Видео: <?=h((string)$item['title'])?>" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div><?php endif?>
<?php if(is_string($item['blocks_json'] ?? null)): $blockMedia=[]; foreach($gallery as $media) $blockMedia[(int)$media['id']]=$media; ?>
<div class="page-blocks"><?php render_content_blocks(content_document($item,$gallery), $blockMedia); ?></div>
<?php else: ?>
<div class="rich-content"><?php render_body((string)$item['body'], $item['kind']==='example')?></div>
<?php if($item['kind']==='example' && empty($item['example_initialized']) && isset($exampleDetails[$item['slug']])): $example=$exampleDetails[$item['slug']];?>
<div class="example-detail"><div class="example-detail__sections"><?php foreach($example['sections'] as $part):?><section><p><?=h($part['text'])?></p></section><?php endforeach?></div>
<aside class="example-detail__formula"><span>Основа расчёта</span><p><?=h($example['formula'])?></p></aside>
<section class="example-detail__screens"><h2>Схема и вычисление в ORPHYS</h2><p>Нажмите на скриншот, чтобы рассмотреть схему в полном размере.</p><?php foreach($example['images'] as $index=>$image):?><figure><a href="<?=h($image['src'])?>" target="_blank" rel="noopener noreferrer"><img src="<?=h($image['src'])?>" alt="<?=h($image['caption'])?>" width="1600" height="900" loading="<?=$index===0?'eager':'lazy'?>"></a><figcaption><span><?=sprintf('%02d',$index+1)?></span><?=h($image['caption'])?></figcaption></figure><?php endforeach?></section></div>
<?php endif?>

<?php if($gallery):?><div class="content-gallery <?=$item['kind']==='example'?'content-gallery--example':''?>"><?php foreach($gallery as $media):?><figure><a href="<?=h(content_media_url($media))?>" target="_blank" rel="noopener noreferrer"><img src="<?=h(content_media_url($media))?>" alt="<?=h((string)($media['alt_text']?:$item['title']))?>" loading="lazy"></a><?php if($media['alt_text']):?><figcaption><?=h((string)$media['alt_text'])?></figcaption><?php endif?></figure><?php endforeach?></div><?php endif?>
<?php endif?>
</article></main>
<?php elseif($slug!==''):?><main class="page content-page"><div class="shell"><h1>Страница не найдена</h1><p>Материал не существует или больше не опубликован.</p><a href="/materials">Все материалы</a></div></main><?php else:?>
<main class="page content-page"><div class="shell"><header class="content-page__header"><p class="eyebrow">ORPHYS</p><h1><?=h($titles[$section]??'Материалы')?></h1><p><?=h($seoDescription)?></p></header>
<?php if($section==='materials'):?><nav class="content-filters" aria-label="Категории материалов"><?php foreach([''=>'Все материалы','news'=>'Новости','reading'=>'Статьи','articles'=>'Видео'] as $key=>$label):?><a class="button" href="/materials<?=$key!==''?'?kind='.$key:''?>" <?=$materialKind===$key?'aria-current="page"':''?> style="<?=$materialKind===$key?'border-color:#22d3ee;color:#22d3ee;':''?>"><?=h($label)?></a><?php endforeach?></nav><?php endif?>
<?php
$videos = $section === 'materials' && !in_array($materialKind, ['news','reading'], true) && empty($_GET['category']);
$studies = [];
if ($videos || $section === 'examples') {
    $manifest = __DIR__ . ($videos ? '/gas/demos.json' : '/gas/studies.json');
    if (is_file($manifest)) $studies = json_decode((string)file_get_contents($manifest), true) ?: [];
}
if ($studies): ?>
<section class="gas-studies" aria-label="<?=$videos?'Демонстрации ORPHYS':'Расчётные модели'?>">
<?php foreach ($studies as $position => $study): $file = ($videos ? '/images/home/' : '/gas/') . rawurlencode($study['id']); ?>
  <?php $live = !$videos && $study['id'] === 'air'; ?>
  <article class="study<?=$live?' study-live':''?>">
    <video controls playsinline preload="metadata" aria-label="<?=h($study['title'])?>" poster="<?=$file?><?=$videos||$live?'.webp':'-scheme.webp'?>" src="<?=$file?>.mp4"></video>
    <div class="study-copy">
      <p class="eyebrow"><?=$videos?h($study['category']):($live?'Управление АВО':'Подготовка газа')?> · <?=h($study['duration'])?></p>
      <h2><?=h($study['title'])?></h2>
      <p><?=h($study[$videos?'result':'description'])?></p>
      <?php if (!$videos): ?>
        <?php if ($study['rows']): ?><details><summary>Сравнение с Aspen HYSYS V15</summary>
          <table><thead><tr><th>Показатель</th><th>ORPHYS</th><th>HYSYS</th></tr></thead>
            <tbody><?php foreach ($study['rows'] as [$label,$value,$ref]): ?>
              <tr><th scope="row"><?=h($label)?></th><td><?=h($value)?></td><td><?=h($ref)?></td></tr>
            <?php endforeach ?></tbody>
          </table>
          <p>Стационарный расчёт по уравнению Пенга — Робинсона. Значения округлены для указанного режима.</p>
        </details><?php endif ?>
        <a href="<?=$file?>.mars-lab.json" download>Скачать схему ORPHYS ↓</a>
      <?php endif ?>
    </div>
  </article>
<?php endforeach ?>
</section>
<?php endif ?>
<?php $notes = $section === 'materials' && in_array($materialKind, ['', 'reading'], true) && empty($_GET['category']); ?>
<?php if ($notes): ?>
<section class="ox-notes" aria-label="Инженерные разборы">
<p class="eyebrow">Инженерные разборы</p>
<details><summary>Как оценить отклонение температуры после поворота жалюзи</summary>
<p>На графике АВО видны два участка. Сначала аппарат выходит на рабочий режим. Затем угол открытия жалюзи меняется с 90° до 20°. Если взять максимум за всю запись, в оценку попадёт начальное охлаждение.</p>
<p>Отсчитайте пик от момента поворота. При уставке 40 °C температура достигает примерно 46,5 °C. Отклонение составляет 6,5 °C. Затем сравните время возврата к уставке и изменение команды вентилятора. Эти две кривые показывают, как регулятор компенсирует возмущение.</p>
<a href="/materials/projectile-motion">Разобрать контур АВО →</a></details>
<details><summary>Что проверять при сравнении расчётов сепаратора</summary>
<p>В примере охлаждения на вход подаётся 460,45 кмоль/ч. На выходе ORPHYS показывает 367,60 кмоль/ч газа и 92,85 кмоль/ч конденсата. Их сумма совпадает с расходом на входе.</p>
<p>У Aspen HYSYS сумма та же, но разделение другое. Расход газа выше на 0,22 кмоль/ч, а конденсата ниже на столько же. Поэтому после проверки баланса стоит отдельно сопоставить расходы фаз и отвод тепла при одинаковых исходных условиях.</p>
<a href="/examples#cold">Посмотреть таблицу сравнения →</a></details>
</section>
<?php endif ?>
<?php if (!$items && !$studies && !$notes): ?><div class="content-empty"><h2>Материалы готовятся</h2></div><?php elseif ($items): ?><div class="content-grid"><?php foreach($items as $row): $preview=$projectPreviews[(string)$row['slug']]??null;?><article class="content-card" data-variant="<?=h((string)$row['variant'])?>"<?php if($preview):?> data-preview="<?=h($preview['mode'])?>"<?php endif?>><a href="/materials/<?=rawurlencode((string)$row['slug'])?>" class="content-card__cover" tabindex="-1" aria-hidden="true"><?php if((string)$row['cover_filename']==='' && $preview): render_project_preview($preview,(string)$row['slug']); elseif((string)$row['cover_filename']!==''):?><img src="/media/<?=rawurlencode((string)$row['cover_filename'])?>" alt="" loading="lazy"><?php elseif($row['kind']==='news' && preg_match('/^mars-release-(\d+)-(\d+)-(\d+)$/', (string)$row['slug'], $releaseParts)): render_release_news_cover(implode('.', array_slice($releaseParts,1))); else:?><span class="content-card__fallback"><i></i>ORPHYS</span><?php endif?></a><div class="content-card__body"><div class="content-card__meta"><?php if ($section==='materials' && !empty($row['created_at']) && ($date=strtotime($row['created_at']))): ?><time datetime="<?=date('Y-m-d',$date)?>"><?=date('d.m.Y',$date)?></time><?php endif ?><span><?=h((string)($row['category']?:$row['kind']))?></span></div><h2><a href="/materials/<?=rawurlencode((string)$row['slug'])?>"><?=h((string)$row['title'])?></a></h2><p><?=h((string)$row['summary'])?></p><a class="content-card__link" href="/materials/<?=rawurlencode((string)$row['slug'])?>">Открыть →</a></div></article><?php endforeach?></div><?php endif?></div></main>
<?php endif?>
<footer class="shell ox-footer">
<div><a href="/"><img src="/images/branding/orphys-silver-v1.svg" alt="ORPHYS"></a>Инженерное моделирование</div>
<div><a href="/capabilities/">Возможности</a><a href="/projects">Решения</a><a href="/verification/">Проверка расчётов</a><a href="/#implementation">Внедрение и лицензии</a><a href="/download/">Скачать</a></div>
<div><a href="/examples">Примеры</a><a href="/materials">Материалы</a><a href="/help/">Справка</a></div>
<div><a href="/contacts/">Контакты</a><a href="mailto:support@orphys.ru">support@orphys.ru</a><a href="/privacy/">Политика конфиденциальности</a></div>
</footer>
<?php if($metrica!==''):?><script>
(()=>{const id=<?=json_encode((int)$metrica)?>,key='mars.analytics-consent.v1',params=new URLSearchParams(location.search),consent=localStorage.getItem(key),statusCheck=params.get('_ym_status-check');function load(){if(window.ym)return;window.ym=function(){(window.ym.a=window.ym.a||[]).push(arguments)};window.ym.l=Date.now();const s=document.createElement('script');s.async=true;s.src='https://mc.yandex.ru/metrika/tag.js';document.head.appendChild(s);ym(id,'init',{clickmap:true,trackLinks:true,accurateTrackBounce:true})}if(consent==='accepted'||params.get('_ym_debug')==='1'||params.get('_ym_debug')==='2'||/^\d+$/.test(statusCheck||''))load();window.addEventListener('mars:consent-change',load)})();
</script><?php endif?>
<script defer src="/scripts/support-widget.js?v=studio6"></script><script defer src="/scripts/static-navigation.js?v=studio6"></script></body></html>
