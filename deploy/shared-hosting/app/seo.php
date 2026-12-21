<?php
declare(strict_types=1);
function mars_seo_head(string $title,string $description,string $path,array $extra=[]):void {
    $url='https://orphys.ru'.$path;$description=mb_substr(trim(preg_replace('/\s+/u',' ',strip_tags($description))),0,190);
    echo '<meta name="description" content="'.h($description).'"><link rel="canonical" href="'.h($url).'">';
    echo '<meta property="og:locale" content="ru_RU"><meta property="og:site_name" content="ORPHYS"><meta property="og:type" content="website"><meta property="og:title" content="'.h($title).'"><meta property="og:description" content="'.h($description).'"><meta property="og:url" content="'.h($url).'">';
    $page=['@type'=>'WebPage','@id'=>$url.'#webpage','url'=>$url,'name'=>$title,'description'=>$description,'inLanguage'=>'ru-RU','isPartOf'=>['@id'=>'https://orphys.ru/#website']];
    $graph=[['@type'=>'WebSite','@id'=>'https://orphys.ru/#website','url'=>'https://orphys.ru/','name'=>'ORPHYS','inLanguage'=>'ru-RU'],$page];
    if($extra)$graph[]=$extra;
    echo '<script type="application/ld+json">'.json_encode(['@context'=>'https://schema.org','@graph'=>$graph],JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES|JSON_HEX_TAG|JSON_HEX_AMP).'</script>';
}
