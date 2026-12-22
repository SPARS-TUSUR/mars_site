<?php
declare(strict_types=1);

// The document contains only typed blocks; HTML and arbitrary media URLs are never accepted.
function validate_content_blocks(string $json, array $media, array $uploads = []): array {
    if (strlen($json) > 1000000) throw new RuntimeException('Содержимое страницы слишком большое.');
    try { $blocks = json_decode($json, true, 16, JSON_THROW_ON_ERROR); }
    catch (JsonException $e) { throw new RuntimeException('Не удалось прочитать структуру страницы.'); }
    if (!is_array($blocks) || !array_is_list($blocks)) throw new RuntimeException('Некорректная структура страницы.');
    $count = 0;
    $read = function(array $list, int $depth) use (&$read, &$count, $media, $uploads): array {
        if (!array_is_list($list)) throw new RuntimeException('Некорректный список блоков.');
        $result = [];
        foreach ($list as $block) {
            if (++$count > 200 || !is_array($block)) throw new RuntimeException('На странице допускается до 200 блоков.');
            $type = $block['type'] ?? '';
            if (!in_array($type, ['heading','text','formula','image','columns'], true)) throw new RuntimeException('Неизвестный тип блока.');
            $clean = ['type'=>$type];
            if ($type === 'columns') {
                if ($depth > 0 || !isset($block['columns']) || !is_array($block['columns']) || count($block['columns']) !== 2) throw new RuntimeException('Контейнер должен содержать две колонки без вложенных контейнеров.');
                if (!is_array($block['columns'][0] ?? null) || !is_array($block['columns'][1] ?? null)) throw new RuntimeException('Некорректные колонки.');
                $clean['columns'] = [$read($block['columns'][0], 1), $read($block['columns'][1], 1)];
                $clean['ratio'] = in_array($block['ratio'] ?? '', ['equal','wide-left','wide-right'], true) ? $block['ratio'] : 'equal';
            } elseif ($type === 'image') {
                $key = $block['uploadKey'] ?? '';
                $id = isset($uploads[$key]) ? $uploads[$key] : (int)($block['mediaId'] ?? 0);
                if (!$id || !isset($media[$id])) throw new RuntimeException('Загрузите изображение или удалите пустой блок изображения.');
                $clean['mediaId'] = $id;
                $clean['caption'] = mb_substr(trim((string)($block['caption'] ?? '')), 0, 1000);
                $clean['alt'] = mb_substr(trim((string)($block['alt'] ?? $clean['caption'])), 0, 1000);
            } else {
                if (!is_string($block['text'] ?? null) || strlen($block['text']) > 100000) throw new RuntimeException('Проверьте текст блока.');
                $clean['text'] = trim($block['text']);
                if ($type === 'heading') $clean['level'] = in_array((int)($block['level'] ?? 2), [2,3,4], true) ? (int)$block['level'] : 2;
            }
            $result[] = $clean;
        }
        return $result;
    };
    return $read($blocks, 0);
}

function content_formula_tex(string $text): string {
    $formulas = [
        'Uист = R·i + L·di/dt + Uc;  i = C·dUc/dt' => '\\begin{aligned}U_{\\text{ист}} &= R\\,i + L\\,\\frac{\\mathrm{d}i}{\\mathrm{d}t} + U_C \\\\ i &= C\\,\\frac{\\mathrm{d}U_C}{\\mathrm{d}t}\\end{aligned}',
        'e(t) = r(t) − y(t);  u(t) = Kp·e(t) + Ki·∫e(t)dt + Kd·de/dt' => '\\begin{aligned}e(t) &= r(t)-y(t) \\\\ u(t) &= K_p\\,e(t)+K_i\\!\\int e(t)\\,\\mathrm{d}t+K_d\\,\\frac{\\mathrm{d}e}{\\mathrm{d}t}\\end{aligned}',
        'Фазовый график: X = x(t),  Y = v(t)' => 'X=x(t),\\qquad Y=v(t)',
        'dm/dt = ṁвх − ṁвых;  для постоянных ρ и A: dh/dt = (ṁвх − ṁвых)/(ρ·A)' => '\\begin{aligned}\\frac{\\mathrm{d}m}{\\mathrm{d}t} &= \\dot m_{\\text{вх}}-\\dot m_{\\text{вых}} \\\\ \\frac{\\mathrm{d}h}{\\mathrm{d}t} &= \\frac{\\dot m_{\\text{вх}}-\\dot m_{\\text{вых}}}{\\rho\\,A}\\quad(\\rho,A=\\mathrm{const})\\end{aligned}',
    ];
    return $formulas[$text] ?? $text;
}

function legacy_content_blocks(array $item, array $media): array {
    $blocks = [];
    $minor = ['Что моделируем','Как устроена схема','Что видно в результате','Задача управления','Логический уровень','Объектный уровень','Что показывает фазовая траектория','Как читать результат','Задача моделирования','Состав объектной схемы','Что сравнить'];
    $formula = false;
    foreach (preg_split('/\R{2,}/', trim((string)($item['body'] ?? ''))) ?: [] as $part) {
        $part = trim($part);
        if ($part === '') continue;
        if (preg_match('/^(#{2,4})\s+(.+)$/u', $part, $match)) {
            $formula = $match[2] === 'Основа расчёта';
            if (($item['kind'] ?? '') === 'example' && in_array($match[2], $minor, true)) continue;
            $blocks[] = ['type'=>'heading','text'=>$match[2],'level'=>strlen($match[1])];
        } else {
            $blocks[] = ['type'=>$formula ? 'formula' : 'text','text'=>$formula ? content_formula_tex($part) : $part];
            $formula = false;
        }
    }
    foreach ($media as $image) $blocks[] = ['type'=>'image','mediaId'=>(int)$image['id'],'caption'=>(string)$image['alt_text'],'alt'=>(string)$image['alt_text']];
    return $blocks;
}

function content_document(array $item, array $media): array {
    if (is_string($item['blocks_json'] ?? null)) {
        $blocks = json_decode($item['blocks_json'], true);
        if (is_array($blocks) && array_is_list($blocks)) return $blocks;
    }
    return legacy_content_blocks($item, $media);
}

function block_inline_text(string $text): string {
    $text = h($text);
    $text = preg_replace_callback('/\[([^\]\n]+)\]\(([^\s)]+)\)/u', static function(array $m): string {
        $url = html_entity_decode($m[2], ENT_QUOTES, 'UTF-8');
        if (!preg_match('#^(https?://|/(?!/))#i', $url)) return $m[1];
        $download = preg_match('~^/(?:examples/models/[\w.-]+|gas/[\w.-]+\.mars-lab)\.json(?:[?#].*)?$~iD', $url)
            ? ' download' : '';
        return '<a href="' . h($url) . '"' . $download . ' rel="noopener noreferrer">' . $m[1] . '</a>';
    }, $text) ?? $text;
    $text = preg_replace('/\*\*([^*\n]+)\*\*/u', '<strong>$1</strong>', $text) ?? $text;
    $text = preg_replace('/(?<!\*)\*([^*\n]+)\*(?!\*)/u', '<em>$1</em>', $text) ?? $text;
    return nl2br($text);
}

function render_content_blocks(array $blocks, array $media): void {
    foreach ($blocks as $block) {
        switch ($block['type'] ?? '') {
            case 'heading':
                $level = in_array((int)($block['level'] ?? 2), [2,3,4], true) ? (int)$block['level'] : 2;
                echo '<h'.$level.'>'.h((string)$block['text']).'</h'.$level.'>';
                break;
            case 'text':
                foreach (preg_split('/\R{2,}/', trim((string)$block['text'])) ?: [] as $p) if ($p !== '') echo '<p>'.block_inline_text($p).'</p>';
                break;
            case 'formula':
                echo '<div class="math-formula" data-tex="'.h((string)$block['text']).'">'.h((string)$block['text']).'</div>';
                break;
            case 'image':
                $image = $media[(int)($block['mediaId'] ?? 0)] ?? null;
                if (!$image) break;
                $url = h(content_media_url($image));
                echo '<figure class="page-blocks__image"><a href="'.$url.'" target="_blank" rel="noopener noreferrer"><img src="'.$url.'" alt="'.h((string)($block['alt'] ?? $block['caption'] ?? '')).'" loading="lazy"></a>';
                if (($block['caption'] ?? '') !== '') echo '<figcaption>'.h((string)$block['caption']).'</figcaption>';
                echo '</figure>';
                break;
            case 'columns':
                $ratio = in_array($block['ratio'] ?? '', ['equal','wide-left','wide-right'], true) ? $block['ratio'] : 'equal';
                echo '<div class="page-blocks__columns" data-ratio="'.$ratio.'">';
                foreach ($block['columns'] as $column) { echo '<div class="page-blocks__column">'; render_content_blocks($column, $media); echo '</div>'; }
                echo '</div>';
                break;
        }
    }
}
