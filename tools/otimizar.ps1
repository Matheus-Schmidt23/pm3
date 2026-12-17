# SEO, GEO e desempenho: passo final, depois de editar páginas ou rodar os geradores. Pode rodar quantas vezes quiser.
#   1. grava no HTML o que o JavaScript monta (cabeçalho, rodapé, catálogos, instrutores, depoimentos), usando o Chrome sem janela;
#   2. completa Open Graph, Twitter Card, fontes locais, pré-carga da imagem principal e tracking.js;
#   3. alinha o JSON-LD com o que está visível na página (organização única, FAQ, instrutores, listas de cursos);
#   4. liga as respostas das dúvidas às páginas citadas.
# Rodar na pasta prototipo:  powershell -ExecutionPolicy Bypass -File tools\otimizar.ps1
param([int]$Porta = 5199, [string]$Chrome = '')
$ErrorActionPreference = 'Stop'
$proto = Split-Path $PSScriptRoot -Parent
$utf8 = New-Object System.Text.UTF8Encoding($false)
. (Join-Path $PSScriptRoot 'pre-render.ps1')
Add-Type -AssemblyName PresentationCore, WindowsBase
$SITE = 'https://pm3.com.br'
$NL = "`r`n"
$FORA = 'index.html', 'login.html', 'galeria.html', 'decisoes.html'   # páginas internas do protótipo

if (-not $Chrome) { $Chrome = @("$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1 }

function JsEsc([string]$s) { $s.Replace('\', '\\').Replace('"', '\"') }
function Texto([string]$h) { ([Net.WebUtility]::HtmlDecode(($h -replace '<br\s*/?>', ' ' -replace '<[^>]+>', '')) -replace '\s+', ' ').Trim() }
function Attr([string]$s) { [Net.WebUtility]::HtmlDecode($s).Replace('&', '&amp;').Replace('"', '&quot;').Replace('<', '&lt;') }
function Dim([string]$rel) {
  $p = Join-Path $proto ($rel -replace '\?.*$', '')
  if (-not (Test-Path $p)) { return $null }
  try { $st = [IO.File]::OpenRead($p); $f = [Windows.Media.Imaging.BitmapFrame]::Create($st, 'DelayCreation', 'None'); $r = @($f.PixelWidth, $f.PixelHeight); $st.Close(); return $r } catch { if ($st) { $st.Close() }; return $null }
}

# ---------- 1 · captura ----------
$LISTA = [ordered]@{
  'contato.html'     = '@header', '@footer'
  'cursos.html'      = 'f-tipo', 'f-area', 'cnt', 'cgrid'
  'sprints.html'     = 'fx-chips', 'fx-grid'
  'formacoes.html'   = 'fx-chips', 'fx-grid'
  'instrutores.html' = 'faces', 'chips', 'f-form', 'ins-grid', 'cos', 'fcount'
  'depoimentos.html' = 'chips', 'dq-grid', 'q-card', 'fcount'
  'faq.html'         = 'ftopics', 'groups'
}
# a captura parte das páginas sem os blocos gravados
$html = @{}
Get-ChildItem $proto -Filter *.html | Where-Object { $_.Name -notlike '_*' -and $FORA -notcontains $_.Name } | ForEach-Object {
  $html[$_.Name] = Remove-PreRender ([IO.File]::ReadAllText($_.FullName, $utf8))
}
foreach ($f in $LISTA.Keys) { [IO.File]::WriteAllText((Join-Path $proto $f), $html[$f], $utf8) }
$srv = Start-Process powershell -ArgumentList "-NoProfile -ExecutionPolicy Bypass -File `"$proto\serve.ps1`" -Port $Porta" -PassThru -WindowStyle Hidden
try {
  Start-Sleep 2
  $q = ($LISTA.Keys | ForEach-Object { "$($_):$($LISTA[$_] -join ',')" }) -join ';'
  $perfil = Join-Path $env:TEMP "pm3-chrome-$PID"; $tmp = Join-Path $env:TEMP "pm3-captura-$PID.txt"
  $a = "--headless=new --disable-gpu --no-first-run --user-data-dir=`"$perfil`" --virtual-time-budget=30000 --dump-dom `"http://localhost:$Porta/tools/captura.html?lista=$q`""
  Start-Process $Chrome -ArgumentList $a -RedirectStandardOutput $tmp -NoNewWindow -Wait
  $dom = [IO.File]::ReadAllText($tmp)
} finally { Stop-Process -Id $srv.Id -Force -ErrorAction SilentlyContinue }
$m = [regex]::Match($dom, '<pre id="saida">([^<]+)</pre>')
if (-not $m.Success) { throw 'captura vazia: confira o Chrome e o servidor local' }
$cap = $utf8.GetString([Convert]::FromBase64String($m.Groups[1].Value)) | ConvertFrom-Json
Remove-Item $tmp -ErrorAction SilentlyContinue

$header = $cap.'contato.html'.'@header'; $footer = $cap.'contato.html'.'@footer'
$mapa = @{}   # arquivo → URL final
foreach ($f in $html.Keys) { $c = [regex]::Match($html[$f], 'rel="canonical" href="([^"]+)"'); if ($c.Success) { $mapa[$f] = $c.Groups[1].Value } }
$catJs = [IO.File]::ReadAllText((Join-Path $proto 'assets\js\catalogo.js'), $utf8)
$FORM = @{}; [regex]::Matches($catJs, "nome: '([^']+)'[^\r\n]*?url: '(formacao-[^']+)'") | ForEach-Object { $FORM[$_.Groups[1].Value] = $_.Groups[2].Value }
$RAP = @{}; [regex]::Matches($catJs, "S\('([^']+)'[^\r\n]*?'(sprint-[^']+\.html)'") | ForEach-Object { $RAP[$_.Groups[1].Value] = $_.Groups[2].Value }

$ORG = '{"@type":"EducationalOrganization","@id":"' + $SITE + '/#organization","name":"PM3","url":"' + $SITE + '/"}'
$ORGFULL = '{"@type":"EducationalOrganization","@id":"' + $SITE + '/#organization","name":"PM3","url":"' + $SITE + '/","logo":{"@type":"ImageObject","url":"' + $SITE + '/assets/logo/pm3-logo-roxo.svg"},' + $NL +
  '  "description":"Escola de produtos digitais e IA.","parentOrganization":{"@type":"Organization","name":"Grupo Alun","url":"https://alun.com.br/"},' + $NL +
  '  "sameAs":["https://www.linkedin.com/school/cursos-pm3/","https://www.instagram.com/cursospm3/","https://www.youtube.com/c/CursosPM3"]'

# imagem de compartilhamento e da primeira dobra das páginas que não têm a imagem no próprio HTML
$CAPA = @{
  'home.html' = 'assets/img/foto-equipe.jpg'; 'membership.html' = 'assets/img/hero-asp-memb.jpg'; 'pos-tech.html' = 'assets/img/pos-hero-fibra.jpg'
  'panorama.html' = 'assets/img/panorama/capa-2026.jpg'; 'sprints.html' = 'assets/img/hero-asp-spr.jpg'
}
$HERO = @{ 'membership.html' = 'assets/img/hero-asp-memb.jpg'; 'pos-tech.html' = 'assets/img/pos-hero-fibra.jpg' }

$n = 0
foreach ($f in ($html.Keys | Sort-Object)) {
  $t = $html[$f]; $url = $mapa[$f]
  $pag = [regex]::Match($t, '<body[^>]*data-page="([^"]*)"').Groups[1].Value

  # ---------- cabeçalho e rodapé ----------
  $h = $header
  if ($pag -in 'membership', 'comunidade', 'para-empresas', 'blog') { $h = ([regex]"<li><a href=`"$pag\.html`"").Replace($h, "<li><a href=`"$pag.html`" aria-current=`"page`"", 1) }
  $t = ([regex]'(<body[^>]*>)').Replace($t, { param($x) $x.Value + '<!--pre:header-->' + $h + '<!--/pre:header-->' }, 1)
  $i = $t.IndexOf('</main>'); $j = $t.IndexOf('<script', $i)
  $t = $t.Insert($j, '<!--pre:footer-->' + $footer + '<!--/pre:footer-->' + $NL)

  # ---------- listas montadas em JavaScript ----------
  if ($LISTA.Contains($f)) {
    foreach ($id in $LISTA[$f]) {
      if ($id[0] -eq '@') { continue }
      $inner = $cap.$f.$id
      $re = [regex]('(<(\w+)\b[^>]*\bid="' + [regex]::Escape($id) + '"[^>]*>)(</\2>)')
      if (-not $re.IsMatch($t)) { throw "${f}: #$id não encontrado ou não está vazio" }
      $t = $re.Replace($t, { param($x) $x.Groups[1].Value + "<!--pre:$id-->" + $inner + "<!--/pre:$id-->" + $x.Groups[3].Value }, 1)
    }
  }

  # ---------- links nas respostas ----------
  $t = [regex]::Replace($t, '(<details[^>]*><summary>)(.*?)(<i aria-hidden="true"></i></summary><p>)(.*?)(</p></details>)', {
    param($x) $perg = Texto $x.Groups[2].Value; $r = $x.Groups[4].Value
    if ($r -notmatch '<a ') {
      $ff = $f
      foreach ($k in ($FORM.Keys | Sort-Object Length -Descending)) { if ($FORM[$k] -ne $ff -and $r.Contains("A Formação $k ")) { $r = $r.Replace("A Formação $k ", "A <a href=`"$($FORM[$k])`">Formação $k</a> "); break } }
      foreach ($k in ($RAP.Keys | Sort-Object Length -Descending)) { if ($RAP[$k] -ne $ff -and $perg.Contains("curso rápido $k")) { $r = ([regex]'O curso rápido').Replace($r, "O <a href=`"$($RAP[$k])`">curso rápido</a>", 1); break } }
      if ($ff -ne 'membership.html') {
        if ($r.Contains('incluso no Membership PM3')) { $r = $r.Replace('incluso no Membership PM3', 'incluso no <a href="membership.html">Membership PM3</a>') }
        elseif ($r.Contains('. O Membership custa')) { $r = $r.Replace('. O Membership custa', '. O <a href="membership.html">Membership</a> custa') }
      }
    }
    $x.Groups[1].Value + $x.Groups[2].Value + $x.Groups[3].Value + $r + $x.Groups[5].Value
  }, 'Singleline')

  # ---------- imagem principal ----------
  $sec = [regex]::Match($t.Substring($t.IndexOf('<main')), '.*?</section>', 'Singleline').Value
  $bg = [regex]::Match($sec, "background-image:url\('?([^')]+)").Groups[1].Value
  if ($f -in 'home.html', 'comunidade.html') { $bg = $(if ($f -eq 'comunidade.html') { $bg } else { '' }) }
  $hero = $(if ($HERO[$f]) { $HERO[$f] } else { $bg })
  $img = $(if ($CAPA[$f]) { $CAPA[$f] } elseif ($bg) { $bg -replace '\?.*$', '' } else { 'assets/img/foto-equipe.jpg' })
  # a capa de 1600 px vira a de 800 no compartilhamento (mais leve para WhatsApp e LinkedIn)
  $img800 = $img -replace '-1600\.jpg$', '-800.jpg'; if (Test-Path (Join-Path $proto $img800)) { $img = $img800 }

  # ---------- JSON-LD ----------
  $ldm = [regex]::Match($t, '<script type="application/ld\+json"[^>]*>(.*?)</script>', 'Singleline')
  if ($ldm.Success) {
    $ld = $ldm.Groups[1].Value
    $ld = $ld.Replace($SITE + '/#org"', $SITE + '/#organization"')
    $ld = [regex]::Replace($ld, '\{"@type":"EducationalOrganization","name":"PM3"(,"(sameAs|url)":"https://pm3\.com\.br/")*\}', { $ORG })
    $ld = [regex]::Replace($ld, '\{"@type":"EducationalOrganization","@id":"https://pm3\.com\.br/#organization","name":"PM3","url":"https://pm3\.com\.br/","logo":"[^"]*",.*?(?=,\s*"award")', { $ORGFULL }, 'Singleline')
    $ld = [regex]::Replace($ld, '(?<=B2B Awards[^\]]*\]),\s*"sameAs":\[[^\]]*\]', '')
    # a busca do site atual (/busca/) não existe; o campo também deixou de ser usado pelo Google
    $ld = [regex]::Replace($ld, ',\s*"potentialAction":\{"@type":"SearchAction".*?"query-input":"[^"]*"\}', '')
    $ld = $ld.Replace('{"@type":"WebSite","url"', '{"@type":"WebSite","@id":"' + $SITE + '/#website","inLanguage":"pt-BR","url"')
    $ld = [regex]::Replace($ld, '"numberOfCredits":\d+,\s*', '')
    if ($f -like 'sprint-*' -or $f -like 'formacao-*') {
      # regra de comunicação: sem carga horária em formações e cursos rápidos
      $ld = [regex]::Replace($ld, ',?\s*"timeRequired":"[^"]*"', ''); $ld = [regex]::Replace($ld, ',\s*"courseWorkload":"[^"]*"', '')
    }
    if ($f -match '^(sprint|formacao|pos)-' -and $f -ne 'pos-tech.html') {
      # refaz sempre: a página pode ter sido gerada a partir de outra
      $ld = [regex]::Replace($ld, '"@id":"[^"]*#curso","url":"[^"]*","image":"[^"]*",', '')
      $ld = [regex]::Replace($ld, ',\s*"instructor":\[[^\]]*\]', '')
      $ld = ([regex]'\{"@type":"Course",').Replace($ld, '{"@type":"Course","@id":"' + $url + '#curso","url":"' + $url + '","image":"' + "$SITE/$img" + '",', 1)
      $ps = [regex]::Matches($t, '<figure class="prof">.*?<figcaption><b>(.*?)</b><span>(.*?)</span>', 'Singleline') | ForEach-Object {
        '{"@type":"Person","name":"' + (JsEsc (Texto $_.Groups[1].Value)) + '","jobTitle":"' + (JsEsc (Texto $_.Groups[2].Value)) + '"}' }
      if ($ps) { $ld = ([regex]'("hasCourseInstance":\{"@type":"CourseInstance")').Replace($ld, '$1,' + $NL + '   "instructor":[' + ((@($ps) -join ',').Replace('$', '$$')) + ']', 1) }
    }
    # FAQPage sempre igual às dúvidas visíveis
    $vis = [regex]::Matches($t, '<details[^>]*><summary>(.*?)<i aria-hidden="true"></i></summary><p>(.*?)</p></details>', 'Singleline')
    if ($ld -match '"FAQPage"' -and $vis.Count) {
      $qs = $vis | ForEach-Object { '  {"@type":"Question","name":"' + (JsEsc (Texto $_.Groups[1].Value)) + '","acceptedAnswer":{"@type":"Answer","text":"' + (JsEsc (Texto $_.Groups[2].Value)) + '"}}' }
      $novo = '{"@type":"FAQPage","mainEntity":[' + $NL + ($qs -join ",$NL") + ']}'
      $ld = [regex]::Replace($ld, '\{"@type":"FAQPage","mainEntity":\[.*?\}\}\s*\]\s*\}', { $novo }, 'Singleline')
    }
    # listas: todos os cursos visíveis, com a URL final
    if ($f -in 'cursos.html', 'sprints.html', 'formacoes.html') {
      $gr = $(if ($f -eq 'cursos.html') { $cap.$f.cgrid } else { $cap.$f.'fx-grid' })
      $k = 0; $its = foreach ($c in [regex]::Matches($gr, '<a\b[^>]*class="f-card[^>]*href="([^"]+)"[^>]*>.*?<h3>(.*?)</h3>', 'Singleline')) {
        $u = $c.Groups[1].Value; if ($mapa[$u]) { $u = $mapa[$u] }; if ($u -notlike 'http*') { continue }
        $k++; '  {"@type":"ListItem","position":' + $k + ',"url":"' + $u + '","name":"' + (JsEsc (Texto $c.Groups[2].Value)) + '"}' }
      $no = '{"@type":"ItemList","name":"' + $(if ($f -eq 'formacoes.html') { 'Formações PM3' } elseif ($f -eq 'sprints.html') { 'Cursos rápidos PM3' } else { 'Catálogo de cursos PM3' }) + '","numberOfItems":' + $k + ',"itemListElement":[' + $NL + ($its -join ",$NL") + ']}'
      $ld = [regex]::Replace($ld, ',\s*\{"@type":"ItemList".*?\]\s*\}(?=\s*\])', '', 'Singleline')
      $ld = [regex]::Replace($ld, '\s*\]\s*\}\s*$', { ",$NL " + $no + "$NL]}$NL" })
    }
    if ($f -eq 'instrutores.html') {
      $k = 0; $its = foreach ($c in [regex]::Matches($cap.$f.'ins-grid', '<article\b[^>]*class="ins".*?</article>', 'Singleline')) {
        $a = $c.Value; $k++
        $p = '{"@type":"Person","name":"' + (JsEsc (Texto ([regex]::Match($a, '<b>(.*?)</b>').Groups[1].Value))) + '"'
        $role = Texto ([regex]::Match($a, 'class="role">(.*?)</span>').Groups[1].Value); if ($role) { $p += ',"jobTitle":"' + (JsEsc $role) + '"' }
        $co = Texto ([regex]::Match($a, 'class="co">(.*?)</span>').Groups[1].Value); if ($co) { $p += ',"worksFor":{"@type":"Organization","name":"' + (JsEsc $co) + '"}' }
        $li = [regex]::Match($a, 'class="li" href="([^"]+)"').Groups[1].Value; if ($li) { $p += ',"sameAs":"' + (JsEsc ([Net.WebUtility]::HtmlDecode($li))) + '"' }
        '  {"@type":"ListItem","position":' + $k + ',"item":' + $p + '}}' }
      $ld = [regex]::Replace($ld, ',\s*\{"@type":"ItemList".*?\]\s*\}(?=\s*\])', '', 'Singleline')
      $ld = [regex]::Replace($ld, '\s*\]\s*\}\s*$', { ",$NL " + '{"@type":"ItemList","name":"Instrutores da PM3","numberOfItems":' + $k + ',"itemListElement":[' + $NL + ($its -join ",$NL") + "]}$NL]}$NL" })
    }
    $g = $ldm.Groups[1]; $t = $t.Remove($ldm.Index, $ldm.Length).Insert($ldm.Index, $ldm.Value.Replace($g.Value, $ld))
    try { $null = $ld | ConvertFrom-Json } catch { throw "${f}: JSON-LD inválido: $($_.Exception.Message)" }
  }

  # ---------- <head> ----------
  $t = [regex]::Replace($t, '<link rel="preconnect" href="https://fonts\.[^>]*>\s*', '')
  $t = [regex]::Replace($t, '<link href="https://fonts\.googleapis\.com[^>]*>\s*', '')
  $tit = [regex]::Match($t, '<title>(.*?)</title>').Groups[1].Value; $des = [regex]::Match($t, '<meta name="description" content="([^"]*)"').Groups[1].Value
  if ($url) { $t = [regex]::Replace($t, '<meta property="og:image" content="[^"]*">\s*', '') }
  $s = @()
  if ($url) {
    if ($t -notmatch 'property="og:title"') { $s += "<meta property=`"og:title`" content=`"$(Attr $tit)`">" }
    if ($t -notmatch 'property="og:description"') { $s += "<meta property=`"og:description`" content=`"$(Attr $des)`">" }
    $s += '<meta property="og:type" content="website">', '<meta property="og:site_name" content="PM3">', '<meta property="og:locale" content="pt_BR">', "<meta property=`"og:url`" content=`"$url`">", "<meta property=`"og:image`" content=`"$SITE/$img`">"
    $d = Dim $img; if ($d) { $s += "<meta property=`"og:image:width`" content=`"$($d[0])`">", "<meta property=`"og:image:height`" content=`"$($d[1])`">" } else { Write-Warning "${f}: og:image sem arquivo ($img)" }
    $s += '<meta name="twitter:card" content="summary_large_image">'
  }
  if ($hero) { if (Test-Path (Join-Path $proto ($hero -replace '\?.*$', ''))) { $s += "<link rel=`"preload`" as=`"image`" href=`"$hero`" fetchpriority=`"high`">" } else { Write-Warning "${f}: hero não existe ($hero)" } }
  $s += '<link rel="preload" as="font" type="font/woff2" href="assets/fonts/inter-tight-latin-5924.woff2" crossorigin>', '<link rel="preload" as="font" type="font/woff2" href="assets/fonts/rubik-latin-5238.woff2" crossorigin>', '<link rel="stylesheet" href="assets/css/fontes.css?v=1">'
  if ($f -like 'pos-*') { $s += '<link rel="stylesheet" href="assets/css/fontes-pos.css?v=1">' }
  if ($f -eq 'faq.html') { $s += '<link rel="stylesheet" href="assets/css/fontes-faq.css?v=1">'
    $qs = [regex]::Matches($cap.$f.groups, '<h3>(.*?)</h3>.*?<div class="fq-ans">(.*?)</div></details>', 'Singleline') | ForEach-Object { '  {"@type":"Question","name":"' + (JsEsc (Texto $_.Groups[1].Value)) + '","acceptedAnswer":{"@type":"Answer","text":"' + (JsEsc (Texto ($_.Groups[2].Value -replace '<[^>]+>', ' '))) + '"}}' }
    $fq = '{"@context":"https://schema.org","@type":"FAQPage","@id":"' + $url + '#faq","mainEntity":[' + $NL + ($qs -join ",$NL") + ']}'; $null = $fq | ConvertFrom-Json
    $s += '<script type="application/ld+json">' + $fq + '</script>'
  }
  $s += '<noscript><style>.reveal{opacity:1;transform:none}</style></noscript>', '<script src="assets/js/tracking.js?v=1" defer></script>'
  $i = $t.IndexOf('<link rel="stylesheet"')
  $t = $t.Insert($i, '<!--seo-->' + $NL + ($s -join $NL) + $NL + '<!--/seo-->' + $NL)

  [IO.File]::WriteAllText((Join-Path $proto $f), [regex]::Replace($t, '\r?\n', $NL), $utf8); $n++
}
"páginas otimizadas: $n"
