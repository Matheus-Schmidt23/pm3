$sp = $PSScriptRoot
$proto = Split-Path $PSScriptRoot -Parent
. (Join-Path $PSScriptRoot 'pre-render.ps1')
$utf8 = New-Object Text.UTF8Encoding $false
$lines = [IO.File]::ReadAllLines("$sp\termos-de-uso-original.txt", $utf8) | % { ($_ -replace '^`n', '').Trim() } | ? { $_ -ne '' -and $_ -notmatch '^<div' }
function Esc([string]$s) { $s.Replace([string][char]160,' ').Replace('&','&amp;').Replace('<','&lt;').Replace('>','&gt;') }
function Inline([string]$s) {
  $s = Esc $s
  $s = $s.Replace('[email protected]', '<a href="mailto:contato@pm3.com.br">contato@pm3.com.br</a>')
  $s = [regex]::Replace($s, '(https?://[^\s<]+?)(\.?)(\s|$)', { param($m) $u = $m.Groups[1].Value.TrimEnd('/') + '/'; '<a href="' + $u + '" target="_blank" rel="noopener">' + $m.Groups[1].Value + '</a>' + $m.Groups[2].Value + $m.Groups[3].Value })
  $s = $s.Replace('href="https://pm3.com.br/politica-de-privacidade/" target="_blank" rel="noopener"', 'href="politica-de-privacidade.html"')
  return $s
}
$out = New-Object Text.StringBuilder
$toc = New-Object Text.StringBuilder
$list = $null
function Close-List { if ($script:list) { [void]$script:out.AppendLine("        </$($script:list)>"); $script:list = $null } }
$first = $true
foreach ($l in $lines) {
  if ($first) { $first = $false; continue }  # título vira o H1 da página
  if ($l -match '^## (\d+)\. (.+)$') {
    Close-List
    $n = $Matches[1]; $t = $Matches[2].Trim(); $id = "t$n"
    [void]$out.AppendLine("        <h2 id=`"$id`"><span>$n.</span> $(Esc $t)</h2>")
    [void]$toc.AppendLine("          <li><a href=`"#$id`">$n. $(Esc $t)</a></li>")
    continue
  }
  if ($l -match '^## (.+)$') { Close-List; [void]$out.AppendLine("        <h3>$(Esc $Matches[1].Trim())</h3>"); continue }
  if ($l -match '^Raz.o Social: SOMOS 3') {
    Close-List
    [void]$out.AppendLine('        <dl class="lg-empresa">')
    [void]$out.AppendLine('          <div><dt>Razão social</dt><dd>AOVS Sistemas de Informática S.A.</dd></div>')
    [void]$out.AppendLine('          <div><dt>Nome fantasia</dt><dd>Grupo Alura</dd></div>')
    [void]$out.AppendLine('          <div><dt>CNPJ</dt><dd>05.555.382/0001-33</dd></div>')
    [void]$out.AppendLine('          <div><dt>Endereço</dt><dd>Rua Vergueiro, nº 3185, cj. 133, Vila Mariana, São Paulo/SP, CEP 04101-300</dd></div>')
    [void]$out.AppendLine('        </dl>')
    continue
  }
  if ($l -match '^- (.+)$') {
    if ($list -ne 'ul') { Close-List; [void]$out.AppendLine('        <ul>'); $list = 'ul' }
    [void]$out.AppendLine("          <li>$(Inline $Matches[1])</li>"); continue
  }
  if ($l -match '^[a-c]\. (.+)$') {
    if ($list -ne 'ol') { Close-List; [void]$out.AppendLine('        <ol type="a">'); $list = 'ol' }
    [void]$out.AppendLine("          <li>$(Inline $Matches[1])</li>"); continue
  }
  Close-List
  if ($l -match '^Ultima atualiza') { [void]$out.AppendLine("        <p class=`"lg-data`">$(Esc $l)</p>"); continue }
  if ($l -cmatch '^[A-ZÁÉÍÓÚÂÊÔÃÕÇ ]{12,}$') { [void]$out.AppendLine("        <p class=`"lg-rot`">$(Esc $l)</p>"); continue }
  [void]$out.AppendLine("        <p>$(Inline $l)</p>")
}
Close-List

$html = @"
<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Termos e Condições de Uso | PM3</title>
<meta name="description" content="Termos e condições de uso da PM3: regras de uso da plataforma, conta de aluno, cursos, propriedade intelectual, preço, cancelamento e contato.">
<meta name="robots" content="noindex, nofollow">
<link rel="canonical" href="https://pm3.com.br/termos-de-uso/">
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
 {"@type":"WebPage","name":"Termos e Condições de Uso","url":"https://pm3.com.br/termos-de-uso/","about":{"@id":"https://pm3.com.br/#organization"}},
 {"@type":"BreadcrumbList","itemListElement":[
  {"@type":"ListItem","position":1,"name":"Home","item":"https://pm3.com.br/"},
  {"@type":"ListItem","position":2,"name":"Termos de uso","item":"https://pm3.com.br/termos-de-uso/"}]}
]}
</script>
</head>
<body data-page="termos">

<main class="inst">

<!-- 1 · HERO -->
<section class="i-hero on-dark" aria-labelledby="h1">
  <div class="i-hero-in grain">
    <div class="aurora" aria-hidden="true"><i></i><i></i><i></i></div>
    <div data-nota="Texto idêntico aos termos atuais (pm3.com.br/termos-de-uso, atualização de 16/05/2024). Única mudança: os dados da empresa no item 1, agora AOVS Sistemas de Informática S.A. (Grupo Alura), conforme orientação recebida em 30/11/2026. Validar com o jurídico antes de publicar.">
      <ol class="crumbs" aria-label="Você está em"><li><a href="home.html">Home</a></li><li aria-current="page">Termos de uso</li></ol>
      <h1 class="display" id="h1">Termos e<br><span class="l2">condições de uso</span></h1>
      <p class="lead">As regras de uso da plataforma PM3, o que você precisa saber antes de começar e os nossos canais de contato.</p>
    </div>
  </div>
</section>

<!-- 2 · TEXTO -->
<section class="section black on-dark lg-sec" aria-label="Termos e condições de uso">
  <div class="wrap lg-grid">
    <nav class="lg-toc" aria-label="Seções dos termos">
      <p>Nesta página</p>
      <ol>
$($toc.ToString().TrimEnd())
      </ol>
    </nav>
    <article class="lg-doc">
$($out.ToString().TrimEnd())
    </article>
  </div>
</section>

</main>

<script src="assets/js/institucional.js?v=6"></script>
<script src="assets/js/layout.js?v=72"></script>
</body>
</html>
"@
[IO.File]::WriteAllText("$proto\termos-de-uso.html", $html, $utf8)
"ok $(($html -split "`n").Count) linhas"
"agora rode tools\otimizar.ps1: grava cabeçalho, rodapé, metadados e dados estruturados nas páginas"
