# Monta em producao/ (a pasta que vai para o ar) o site pronto para publicar no domínio final. O protótipo continua com noindex e sem medição.
#   - cada página na URL canônica (pasta/index.html), com links e assets/ em caminho absoluto;
#   - troca noindex por index, remove notas internas (data-nota e comentários) e liga o GTM;
#   - gera sitemap-site.xml, robots.txt e llms.txt.
# Rode tools\otimizar.ps1 antes.  Uso: powershell -ExecutionPolicy Bypass -File tools\gerar-producao.ps1
param([string]$Gtm = 'GTM-WW5K4VP', [string]$Saida = 'producao')
$ErrorActionPreference = 'Stop'
$proto = Split-Path $PSScriptRoot -Parent; $dist = Join-Path $proto $Saida
$utf8 = New-Object System.Text.UTF8Encoding($false); $SITE = 'https://pm3.com.br'
# continuam no WordPress: os links apontam para lá, a página do protótipo não vai no pacote
$WP = 'blog.html', 'faq.html'
$FORA = 'index.html', 'login.html', 'galeria.html', 'decisoes.html'

$url = @{}; $pag = @{}
foreach ($i in (Get-ChildItem $proto -Filter *.html | Where-Object { $_.Name -notlike '_*' -and $FORA -notcontains $_.Name })) {
  $t = [IO.File]::ReadAllText($i.FullName, $utf8)
  if ($t -notmatch '<!--seo-->') { throw "$($i.Name): rode tools\otimizar.ps1 antes" }
  $c = [regex]::Match($t, 'rel="canonical" href="https://pm3\.com\.br([^"]+)"')
  if ($c.Success) { $url[$i.Name] = $c.Groups[1].Value } elseif ($i.Name -ne '404.html') { throw "$($i.Name): sem canonical" }
  $pag[$i.Name] = $t
}
$reLink = [regex]'(["''`])([\w-]+\.html)(?=[#?"''`])'
$trocaLink = { param($m) $a = $m.Groups[2].Value; if ($url.ContainsKey($a)) { $m.Groups[1].Value + $url[$a] } else { $m.Value } }
function Absoluto([string]$t) { [regex]::Replace($reLink.Replace($t, $trocaLink), '(["''`(])assets/', '$1/assets/') }

if (Test-Path $dist) { Remove-Item $dist -Recurse -Force -Confirm:$false }
New-Item -ItemType Directory $dist | Out-Null
Copy-Item (Join-Path $proto 'assets') $dist -Recurse
foreach ($j in (Get-ChildItem (Join-Path $dist 'assets\js') -Filter *.js)) {
  $t = Absoluto ([IO.File]::ReadAllText($j.FullName, $utf8))
  $t = [regex]::Replace($t, "(?m)^\s*\w+\.setAttribute\('data-nota'.*\r?\n", ''); $t = [regex]::Replace($t, ' data-nota="[^"]*"', '')
  if ($j.Name -eq 'tracking.js') { if ($t -notmatch "gtm: ''") { throw 'tracking.js: campo gtm não encontrado' }; $t = $t.Replace("gtm: ''", "gtm: '$Gtm'") }
  [IO.File]::WriteAllText($j.FullName, $t, $utf8)
}
$mapa = @(); $n = 0
foreach ($f in ($pag.Keys | Sort-Object)) {
  if ($WP -contains $f) { continue }
  $t = [regex]::Replace($pag[$f], '<!--.*?-->\r?\n?', '', 'Singleline')
  $t = Absoluto ([regex]::Replace($t, '\sdata-nota="[^"]*"', ''))
  if ($f -eq '404.html') { $dest = '404.html' } else {
    $t = [regex]::Replace($t, '<meta name="robots" content="[^"]*">', '<meta name="robots" content="index, follow, max-image-preview:large">')
    $dest = $url[$f].Trim('/') + '/index.html'
    $mapa += [pscustomobject]@{ arq = $f; url = $url[$f]
      nome = [Net.WebUtility]::HtmlDecode(([regex]::Match($t, '<title>(.*?)</title>').Groups[1].Value -replace '\s*\|\s*PM3$', ''))
      desc = [Net.WebUtility]::HtmlDecode([regex]::Match($t, '<meta name="description" content="([^"]*)"').Groups[1].Value) }
  }
  $p = Join-Path $dist $dest.TrimStart('/').Replace('/', '\')
  New-Item -ItemType Directory -Force (Split-Path $p -Parent) | Out-Null
  [IO.File]::WriteAllText($p, $t, $utf8); $n++
}
$mapa = $mapa | Sort-Object { $_.url.Split('/').Count }, url
$sm = "<?xml version=`"1.0`" encoding=`"UTF-8`"?>`n<urlset xmlns=`"http://www.sitemaps.org/schemas/sitemap/0.9`">`n" + (($mapa | ForEach-Object { "  <url><loc>$SITE$($_.url)</loc></url>" }) -join "`n") + "`n</urlset>`n"
[IO.File]::WriteAllText((Join-Path $dist 'sitemap-site.xml'), $sm, $utf8)
[IO.File]::WriteAllText((Join-Path $dist 'robots.txt'), @"
# Buscadores e robôs de IA (GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, PerplexityBot, Google-Extended etc.) liberados pela regra geral.
User-agent: *
Disallow: /wp-admin/
Allow: /wp-admin/admin-ajax.php

Sitemap: $SITE/sitemap-site.xml
Sitemap: $SITE/sitemap_index.xml
"@.Replace("`r`n", "`n") + "`n", $utf8)
function Secao($tit, $itens) { "## $tit`n`n" + (($itens | ForEach-Object { "- [$($_.nome)]($SITE$($_.url)): $($_.desc)" }) -join "`n") + "`n" }
$leg = $mapa | Where-Object { $_.arq -in 'termos-de-uso.html', 'politica-de-privacidade.html' }
$for = $mapa | Where-Object { $_.arq -like 'formacao-*' }; $rap = $mapa | Where-Object { $_.arq -like 'sprint-*' }; $pos = $mapa | Where-Object { $_.arq -like 'pos-*' }
$out = $mapa | Where-Object { $_ -notin @($leg + $for + $rap + $pos) }
$home1 = $mapa | Where-Object { $_.arq -eq 'home.html' }
$ll = "# PM3`n`n> $($home1.desc)`n`n" + (@((Secao 'Principal' $out), (Secao 'Formações' $for), (Secao 'Cursos rápidos' $rap), (Secao 'Pós Tech' $pos), (Secao 'Optional' $leg)) -join "`n")
[IO.File]::WriteAllText((Join-Path $dist 'llms.txt'), $ll, $utf8)
"producao: $n páginas, $($mapa.Count) URLs no sitemap, GTM $(if ($Gtm) { $Gtm } else { 'desligado' })"
