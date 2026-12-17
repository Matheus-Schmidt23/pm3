# Recomprime JPGs acima de 100 KB, sem mudar dimensões, nome nem perfil de cor. Só grava se economizar 15% ou mais
# e se a diferença for imperceptível (PSNR de 38 dB ou mais; tenta qualidade 82 e depois 88). Não rode em sequência sobre as mesmas imagens.
param([string[]]$Pastas = @('assets'), [switch]$Simular)
$ErrorActionPreference = 'Stop'
$proto = Split-Path $PSScriptRoot -Parent
Add-Type -AssemblyName PresentationCore, WindowsBase
Add-Type -TypeDefinition @'
public static class Dif { public static double Psnr(byte[] a, byte[] b){ double s=0; long n=0; for(int i=0;i<a.Length;i++){ if((i&3)==3) continue; double d=a[i]-b[i]; s+=d*d; n++; } return s==0?99:10*System.Math.Log10(255.0*255.0/(s/n)); } }
'@
function Read-Pixels($f) { $c = New-Object Windows.Media.Imaging.FormatConvertedBitmap($f, [Windows.Media.PixelFormats]::Bgr32, $null, 0); $b = New-Object byte[] ($c.PixelWidth * 4 * $c.PixelHeight); $c.CopyPixels($b, $c.PixelWidth * 4, 0); , $b }
function Open-Frame([byte[]]$bytes) { $ms = New-Object IO.MemoryStream(, $bytes); [Windows.Media.Imaging.BitmapFrame]::Create($ms, 'PreservePixelFormat', 'OnLoad') }
$antes = 0; $depois = 0; $q = 0
foreach ($i in (Get-ChildItem ($Pastas | ForEach-Object { Join-Path $proto $_ }) -Recurse -File | Where-Object { $_.Extension -in '.jpg', '.jpeg' -and $_.Length -gt 100KB })) {
  $orig = [IO.File]::ReadAllBytes($i.FullName); $f = Open-Frame $orig
  if ("$($f.Format)" -notin 'Bgr24', 'Bgr32', 'Gray8') { "pulada ($($f.Format)): $($i.Name)"; continue }
  $px = Read-Pixels $f
  foreach ($qual in 82, 88) {
    $e = New-Object Windows.Media.Imaging.JpegBitmapEncoder; $e.QualityLevel = $qual
    $e.Frames.Add([Windows.Media.Imaging.BitmapFrame]::Create($f, $null, $null, $f.ColorContexts))
    $ms = New-Object IO.MemoryStream; $e.Save($ms); $novo = $ms.ToArray()
    if ($novo.Length -gt $orig.Length * 0.85) { break }
    $p = [Dif]::Psnr($px, (Read-Pixels (Open-Frame $novo)))
    if ($p -ge 38) {
      if (-not $Simular) { [IO.File]::WriteAllBytes($i.FullName, $novo) }
      $antes += $orig.Length; $depois += $novo.Length; $q++
      '{0,6:N0} > {1,6:N0} KB  q{2}  {3:N1} dB  {4}' -f ($orig.Length / 1KB), ($novo.Length / 1KB), $qual, $p, $i.Name; break
    }
  }
}
'{0} imagens: {1:N1} MB > {2:N1} MB' -f $q, ($antes / 1MB), ($depois / 1MB)
