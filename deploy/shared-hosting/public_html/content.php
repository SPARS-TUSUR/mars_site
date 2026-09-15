<?php
declare(strict_types=1);
require dirname(__DIR__, 3) . '/mars_app/bootstrap.php';

$slug = trim((string) ($_GET['slug'] ?? ''));
$section = (string) ($_GET['section'] ?? 'materials');
$map = ['materials'=>['publication','video'],'projects'=>['project'],'news'=>['news'],'help'=>['help'],'examples'=>['example']];
$titles = ['materials'=>'Материалы','projects'=>'Проекты','news'=>'Новости','help'=>'Справка','examples'=>'Пошаговые примеры'];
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
    $marks = implode(',', array_fill(0, count($kinds), '?'));
    $statement = db()->prepare("SELECT * FROM content WHERE published=1 AND kind IN ($marks) ORDER BY created_at DESC");
    $statement->execute($kinds);
    $items = $statement->fetchAll();
}

$css = '';
$cssCandidates = glob(__DIR__ . '/_next/static/chunks/*.css') ?: [];
usort($cssCandidates, static fn(string $a, string $b): int => filemtime($b) <=> filemtime($a));
foreach ($cssCandidates as $candidate) {
    if (str_contains((string) file_get_contents($candidate), '.content-card')) { $css = $candidate; break; }
}
$metrica = (string) (db()->query("SELECT value FROM settings WHERE key='yandex_metrica_id'")->fetchColumn() ?: '');

$projectPreviews = [
    'dc-circuit' => ['mode'=>'single','layers'=>[['src'=>'/images/examples/rlc-object-aero.webp','alt'=>'RLC-цепь в среде моделирования МАРС']]],
    'projectile-motion' => ['mode'=>'layers-3','layers'=>[
        ['src'=>'/images/examples/avo-logical.webp','alt'=>'Логический уровень модели АВО','label'=>'Логический'],
        ['src'=>'/images/examples/avo-object.webp','alt'=>'Объектный уровень модели АВО','label'=>'Объектный'],
        ['src'=>'/images/examples/avo-visual-live.webp','alt'=>'Визуальный уровень модели АВО во время расчёта','label'=>'Визуальный · live'],
    ]],
    'control-system-characteristics' => ['mode'=>'single','layers'=>[['src'=>'/images/examples/sau-phase-live.webp','alt'=>'Фазовая траектория колебательной системы в МАРС']]],
    'rlc-time-domain' => ['mode'=>'layers-2','layers'=>[
        ['src'=>'/images/examples/vessel-object.webp','alt'=>'Объектная схема технологической ёмкости','label'=>'Объектная схема'],
        ['src'=>'/images/examples/vessel-visual-live.webp','alt'=>'Визуальная панель заполнения технологической ёмкости','label'=>'Визуальный слой · live'],
    ]],
];
function render_project_preview(array $preview, string $slug): void { ?>
<span class="project-preview project-preview--<?=h($preview['mode'])?> project-preview--<?=h($slug)?>" data-preview="<?=h($preview['mode'])?>"><?php foreach($preview['layers'] as $index=>$layer):?><span class="project-preview__layer" style="--layer-index:<?=$index?>"><img src="<?=h($layer['src'])?>" alt="<?=h($layer['alt'])?>" loading="lazy"><?php if(isset($layer['label'])):?><span class="project-preview__label"><?=h($layer['label'])?></span><?php endif?></span><?php endforeach?></span>
<?php }
function render_body(string $body): void {
    foreach (preg_split('/\R{2,}/', trim($body)) ?: [] as $block) {
        $block = trim($block);
        if ($block === '') continue;
        if (str_starts_with($block, '### ')) echo '<h3>' . h(substr($block, 4)) . '</h3>';
        elseif (str_starts_with($block, '## ')) echo '<h2>' . h(substr($block, 3)) . '</h2>';
        else echo '<p>' . nl2br(h($block)) . '</p>';
    }
}
?><!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title><?=h((string)($item['title']??($titles[$section]??'Материалы')))?> — СМ МАРС</title><?php if($css):?><link rel="stylesheet" href="/_next/static/chunks/<?=h(basename($css))?>"><?php endif?></head><body>
<header class="site-header"><div class="shell site-header__inner"><a class="brand" href="/"><span class="brand__copy"><strong>СМ МАРС</strong><small>СРЕДА МОДЕЛИРОВАНИЯ</small></span></a><nav class="desktop-nav" aria-label="Основная навигация"><a href="/capabilities">Возможности</a><a href="/projects">Проекты</a><a href="/materials">Материалы</a><a href="/help">Справка</a><a href="/contacts">Контакты</a></nav><a class="button button--small button--outline" href="/download">Скачать</a></div></header>
<?php if($item): $embed=video_embed_url((string)$item['video_url']);?>
<main class="page detail-page"><article class="shell detail-page__article"><a class="detail-page__back" href="/materials">← Все материалы</a><header><p class="eyebrow"><?=h((string)$item['category'])?></p><h1><?=h((string)$item['title'])?></h1><p><?=h((string)$item['summary'])?></p></header>
<?php if((string)$item['cover_filename']!==''):?><figure class="article-cover"><img src="/media/<?=rawurlencode((string)$item['cover_filename'])?>" alt="<?=h((string)($item['cover_alt']?:$item['title']))?>"></figure><?php endif?>
<?php if($embed):?><div class="article-video"><iframe src="<?=h($embed)?>" title="Видео: <?=h((string)$item['title'])?>" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div><?php endif?>
<div class="rich-content"><?php render_body((string)$item['body'])?></div>
<?php if($gallery):?><div class="content-gallery"><?php foreach($gallery as $media):?><figure><img src="/media/<?=rawurlencode((string)$media['filename'])?>" alt="<?=h((string)($media['alt_text']?:$item['title']))?>" loading="lazy"><?php if($media['alt_text']):?><figcaption><?=h((string)$media['alt_text'])?></figcaption><?php endif?></figure><?php endforeach?></div><?php endif?>
</article></main>
<?php else:?>
<main class="page content-page"><div class="shell"><header class="content-page__header"><p class="eyebrow">СМ МАРС</p><h1><?=h($titles[$section]??'Материалы')?></h1><p>Материалы автоматически публикуются из административной панели.</p></header>
<?php if(!$items):?><div class="content-empty"><h2>Материалы готовятся</h2></div><?php else:?><div class="content-grid"><?php foreach($items as $row): $preview=$projectPreviews[(string)$row['slug']]??null;?><article class="content-card" data-variant="<?=h((string)$row['variant'])?>"<?php if($preview):?> data-preview="<?=h($preview['mode'])?>"<?php endif?>><a href="/materials/<?=rawurlencode((string)$row['slug'])?>" class="content-card__cover" tabindex="-1" aria-hidden="true"><?php if($preview): render_project_preview($preview,(string)$row['slug']); elseif((string)$row['cover_filename']!==''):?><img src="/media/<?=rawurlencode((string)$row['cover_filename'])?>" alt="" loading="lazy"><?php else:?><span class="content-card__fallback"><i></i>МАРС</span><?php endif?></a><div class="content-card__body"><div class="content-card__meta"><span><?=h((string)($row['category']?:$row['kind']))?></span></div><h2><a href="/materials/<?=rawurlencode((string)$row['slug'])?>"><?=h((string)$row['title'])?></a></h2><p><?=h((string)$row['summary'])?></p><a class="content-card__link" href="/materials/<?=rawurlencode((string)$row['slug'])?>">Открыть →</a></div></article><?php endforeach?></div><?php endif?></div></main>
<?php endif?>
<?php if($metrica!==''):?><script>
(()=>{const id=<?=json_encode((int)$metrica)?>,key='mars.analytics-consent.v1',params=new URLSearchParams(location.search),consent=localStorage.getItem(key),statusCheck=params.get('_ym_status-check');function load(){if(window.ym)return;window.ym=function(){(window.ym.a=window.ym.a||[]).push(arguments)};window.ym.l=Date.now();const s=document.createElement('script');s.async=true;s.src='https://mc.yandex.ru/metrika/tag.js';document.head.appendChild(s);ym(id,'init',{clickmap:true,trackLinks:true,accurateTrackBounce:true})}if(consent==='accepted'||params.get('_ym_debug')==='1'||params.get('_ym_debug')==='2'||/^\d+$/.test(statusCheck||''))load();window.addEventListener('mars:consent-change',load)})();
</script><?php endif?>
</body></html>
