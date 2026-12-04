<?php
// epropulsionmotor.com — canlı fiyat/stok köprüsü
// magaza.atalarmakina.com Google Merchant XML'inden ePropulsion ürünlerini okur,
// 30 dakika önbellekler ve JSON döndürür: {"updated":"...","items":{"557":["149.301,57 TL","",1],...}}
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: public, max-age=600');
$feed  = 'https://magaza.atalarmakina.com/xml-cikti/google_merchant2';
$cache = sys_get_temp_dir() . '/epm_fiyatlar.json';
$ttl   = 1800;

if (is_file($cache) && time() - filemtime($cache) < $ttl) { readfile($cache); exit; }

function trl($v) { return number_format((float)$v, 2, ',', '.') . ' TL'; }

$ctx = stream_context_create(['http' => ['timeout' => 15, 'user_agent' => 'epropulsionmotor.com fiyat']]);
$xml = @file_get_contents($feed, false, $ctx);
if ($xml === false) { if (is_file($cache)) { readfile($cache); } else { http_response_code(502); echo '{"items":{}}'; } exit; }

$doc = @simplexml_load_string($xml);
if (!$doc) { if (is_file($cache)) readfile($cache); else echo '{"items":{}}'; exit; }

$items = [];
$nodes = $doc->xpath('//item | //*[local-name()="entry"]');
foreach ($nodes as $n) {
  $g = $n->children('http://base.google.com/ns/1.0');
  $brand = (string)$g->brand; $title = (string)$g->title;
  if (stripos($brand . ' ' . $title, 'propulsion') === false) continue;
  $id = (string)$g->id;
  $p  = trim(str_replace('TRY', '', (string)$g->price));
  $s  = trim(str_replace('TRY', '', (string)$g->sale_price));
  $st = preg_match('/^in[ _]stock$/i', (string)$g->availability) ? 1 : 0;
  // Üstü çizili eski fiyat gösterilmez (lib/site.ts SHOW_OLD_PRICE ile aynı kural); geçersiz indirimli fiyat yok sayılır
  $cur = ((float)$s > 0 && ((float)$p <= 0 || (float)$s < (float)$p)) ? $s : $p;
  if ((float)$cur <= 0) continue;
  $items[$id] = [trl($cur), '', $st];
}
$out = json_encode(['updated' => date('c'), 'items' => $items], JSON_UNESCAPED_UNICODE);
@file_put_contents($cache, $out);
echo $out;
