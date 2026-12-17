# PM3 · Política de privacidade: texto igual ao do site atual (tools/politica-privacidade-original.txt),
# trocando só os dados da empresa (SOMOS 3 INTERNET S.A. → AOVS Sistemas de Informática S.A., Grupo Alura).
$sp = $PSScriptRoot
$proto = Split-Path $PSScriptRoot -Parent
. (Join-Path $PSScriptRoot 'pre-render.ps1')
$utf8 = New-Object Text.UTF8Encoding $false
$EMP = 'AOVS Sistemas de Informática S.A.'
$lines = [IO.File]::ReadAllLines("$sp\politica-privacidade-original.txt", $utf8) | % { $_.Trim() } | ? { $_ -ne '' -and $_ -notmatch '^<div' }
function Esc([string]$s) { $s.Replace([string][char]160, ' ').Replace('&', '&amp;').Replace('<', '&lt;').Replace('>', '&gt;') }
function Dados([string]$s) {
  $s = $s.Replace('[SOMOS 3 INTERNET SA]', "[$EMP (Grupo Alura)]")
  $s = $s.Replace('SOMOS 3 INTERNET SA', $EMP)
  $s = $s.Replace('A SOMOS 3 não', "A $EMP não")
  return $s
}
function Inline([string]$s) {
  $s = Esc (Dados $s)
  $s = $s.Replace('[email protected]', '<a href="mailto:privacidade@pm3.com.br">privacidade@pm3.com.br</a>')
  return $s
}
$out = New-Object Text.StringBuilder
$list = $false
foreach ($l in $lines) {
  if ($l -match '^## Pol.tica de Privacidade$') { continue }   # vira o H1
  if ($l -match '^## (.+)$') { if ($list) { [void]$out.AppendLine('        </ol>'); $list = $false }; [void]$out.AppendLine("        <h2>$(Esc $Matches[1])</h2>"); continue }
  if ($l -match '^(\d+)\. (.+)$') {
    if (-not $list) { [void]$out.AppendLine('        <ol class="lg-num">'); $list = $true }
    [void]$out.AppendLine("          <li value=`"$($Matches[1])`">$(Inline $Matches[2])"); continue
  }
  if ($list -and $l -match '^A licen') { [void]$out.AppendLine("          <br>$(Inline $l)"); continue }
  if ($list) { [void]$out.AppendLine('        </ol>'); $list = $false }
  if ($l -match '^Atualizado em') { [void]$out.AppendLine("        <p class=`"lg-data`">$(Esc $l)</p>"); continue }
  if ($l -cmatch '^[A-ZÁÉÍÓÚÂÊÔÃÕÇ ,]{20,}\.$') { [void]$out.AppendLine("        <p class=`"lg-rot`">$(Esc $l)</p>"); continue }
  [void]$out.AppendLine("        <p>$(Inline $l)</p>")
  if ($l -match '^O seu acesso e uso deste site') {
    [void]$out.AppendLine('        <dl class="lg-empresa">')
    [void]$out.AppendLine("          <div><dt>Razão social</dt><dd>$EMP</dd></div>")
    [void]$out.AppendLine('          <div><dt>Nome fantasia</dt><dd>Grupo Alura</dd></div>')
    [void]$out.AppendLine('          <div><dt>CNPJ</dt><dd>05.555.382/0001-33</dd></div>')
    [void]$out.AppendLine('          <div><dt>Endereço</dt><dd>Rua Vergueiro, nº 3185, cj. 133, Vila Mariana, São Paulo/SP, CEP 04101-300</dd></div>')
    [void]$out.AppendLine('        </dl>')
  }
}
if ($list) { [void]$out.AppendLine('        </ol>') }
# li sem fechamento explícito: fecha antes do próximo li ou do fim da lista
$body = [regex]::Replace($out.ToString(), '(<li value="\d+">[\s\S]*?)(?=\r?\n\s*(<li |</ol>))', '$1</li>')

$html = @"
<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Política de Privacidade | PM3</title>
<meta name="description" content="Política de privacidade da PM3: uso do site e dos cursos, dados de acesso, cookies e canal de contato para questões de privacidade.">
<meta name="robots" content="noindex, nofollow">
<link rel="canonical" href="https://pm3.com.br/politica-de-privacidade/">
<link rel="icon" type="image/svg+xml" href="assets/logo/pm3-simbolo-roxo.svg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800&family=Rubik:wght@400;500&family=Playfair+Display:ital,wght@1,500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/css/tokens.css?v=2">
<link rel="stylesheet" href="assets/css/base.css?v=36">
<link rel="stylesheet" href="assets/css/components.css?v=9">
<link rel="stylesheet" href="assets/css/institucional.css?v=8">
<link rel="stylesheet" href="assets/css/legal.css?v=3">
<script type="application/ld+json">
{"@context":"https://schema.org","@graph":[
 {"@type":"WebPage","name":"Política de Privacidade","url":"https://pm3.com.br/politica-de-privacidade/","about":{"@id":"https://pm3.com.br/#organization"}},
 {"@type":"BreadcrumbList","itemListElement":[
  {"@type":"ListItem","position":1,"name":"Home","item":"https://pm3.com.br/"},
  {"@type":"ListItem","position":2,"name":"Política de privacidade","item":"https://pm3.com.br/politica-de-privacidade/"}]}
]}
</script>
</head>
<body data-page="privacidade">

<main class="inst">

<!-- 1 · HERO -->
<section class="i-hero on-dark" aria-labelledby="h1">
  <div class="i-hero-in grain">
    <div class="aurora" aria-hidden="true"><i></i><i></i><i></i></div>
    <div data-nota="Texto idêntico à política atual (pm3.com.br/politica-de-privacidade, atualizada em 14/08/2024). Mudança: SOMOS 3 INTERNET S.A. trocada por AOVS Sistemas de Informática S.A. (Grupo Alura), com o quadro de dados da empresa, conforme orientação recebida em 30/11/2026. Validar com o jurídico (inclusive o encarregado de dados) antes de publicar.">
      <ol class="crumbs" aria-label="Você está em"><li><a href="home.html">Home</a></li><li aria-current="page">Política de privacidade</li></ol>
      <h1 class="display" id="h1">Política de<br><span class="l2">privacidade</span></h1>
      <p class="lead">Como funcionam o uso do site e dos cursos da PM3, o acesso à sua conta, os cookies e o canal para questões de privacidade.</p>
    </div>
  </div>
</section>

<!-- 2 · TEXTO -->
<section class="section black on-dark lg-sec" aria-label="Política de privacidade">
  <div class="wrap lg-grid lg-solo">
    <article class="lg-doc">
$($body.TrimEnd())
    </article>
  </div>
</section>

</main>

<script src="assets/js/institucional.js?v=4"></script>
<script src="assets/js/layout.js?v=72"></script>
</body>
</html>
"@
[IO.File]::WriteAllText("$proto\politica-de-privacidade.html", $html, $utf8)
"ok"
"agora rode tools\otimizar.ps1: grava cabeçalho, rodapé, metadados e dados estruturados nas páginas"
