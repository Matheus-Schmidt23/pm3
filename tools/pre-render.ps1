# Blocos gravados por tools/otimizar.ps1. Os geradores chamam Remove-PreRender ao ler a página-modelo,
# para trabalhar sobre o HTML sem esses blocos; depois de gerar, rode tools/otimizar.ps1.
function Remove-PreRender([string]$t) {
  $t = [regex]::Replace($t, "<!--(seo|pre:footer)-->.*?<!--/\1-->(\r?\n)?", "", "Singleline")
  [regex]::Replace($t, "<!--(pre:[\w-]+)-->.*?<!--/\1-->", "", "Singleline")
}
