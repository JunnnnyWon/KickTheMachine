Add-Type -AssemblyName System.Drawing

$path = (Resolve-Path 'public/assets/images/player/player-atlas-clean.png').Path
$source = [System.Drawing.Bitmap]::FromFile($path)
$result = New-Object System.Drawing.Bitmap(768, 768, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$graphics = [System.Drawing.Graphics]::FromImage($result)
$graphics.Clear([System.Drawing.Color]::Transparent)
$graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
$graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::Half
$graphics.CompositingMode = [System.Drawing.Drawing2D.CompositingMode]::SourceCopy

for ($i = 0; $i -lt 48; $i++) {
  $sx = ($i % 8) * 96
  $sy = [Math]::Floor($i / 8) * 128
  $bottom = -1
  for ($y = 0; $y -lt 128; $y++) {
    for ($x = 0; $x -lt 96; $x++) {
      if ($source.GetPixel($sx + $x, $sy + $y).A -gt 0) { $bottom = $y }
    }
  }
  if ($bottom -lt 0) { continue }
  $offset = 112 - $bottom
  $frame = $source.Clone([Drawing.Rectangle]::new($sx, $sy, 96, 128), $source.PixelFormat)
  $normalized = New-Object System.Drawing.Bitmap(96, 128, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $frameGraphics = [System.Drawing.Graphics]::FromImage($normalized)
  $frameGraphics.Clear([System.Drawing.Color]::Transparent)
  $frameGraphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
  $frameGraphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::Half
  $frameGraphics.DrawImage($frame, 0, $offset, 96, 128)
  $frameGraphics.Dispose()
  $graphics.DrawImage($normalized, $sx, $sy, 96, 128)
  $frame.Dispose()
  $normalized.Dispose()
}

$graphics.Dispose()
$source.Dispose()
$result.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
$result.Dispose()
Get-Item -LiteralPath $path | Select-Object FullName, Length
