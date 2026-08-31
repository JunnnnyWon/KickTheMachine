Add-Type -AssemblyName System.Drawing
$sourcePath = (Resolve-Path 'public/assets/images/player/player-atlas-clean.png').Path
$source = [System.Drawing.Bitmap]::FromFile($sourcePath)
$result = New-Object System.Drawing.Bitmap(768, 768, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$graphics = [System.Drawing.Graphics]::FromImage($result)
$graphics.Clear([System.Drawing.Color]::Transparent)
$graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
$graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::Half
$frames = @('player-idle-', 'player-charge-', 'player-kick-', 'player-run-', 'player-jump-', 'player-stumble-', 'player-win-', 'player-caught-')
$counts = @(4, 6, 6, 8, 3, 5, 6, 6)
$frameIndex = 0
for ($row = 0; $row -lt $frames.Count; $row++) {
  for ($column = 0; $column -lt $counts[$row]; $column++) {
    $sx = $frameIndex % 8 * 96
    $sy = [Math]::Floor($frameIndex / 8) * 128
    # Keep the head at its native size, then compress the complete lower
    # body into one connected region. The lower-body source includes a small
    # part of the neck and legs so the destination pieces overlap cleanly.
    $graphics.DrawImage($source, [Drawing.Rectangle]::new($sx + 26, $sy + 42, 44, 30), [Drawing.Rectangle]::new($sx + 26, $sy + 12, 44, 30), [Drawing.GraphicsUnit]::Pixel)
    # Start below the source head (y=40) so the lower pass cannot draw a
    # second head. The destination begins under the compressed head and
    # overlaps its bottom edge by 8px to keep the neck connected.
    $graphics.DrawImage($source, [Drawing.Rectangle]::new($sx + 24, $sy + 64, 48, 64), [Drawing.Rectangle]::new($sx + 24, $sy + 40, 48, 64), [Drawing.GraphicsUnit]::Pixel)

    # Normalize the foot line. Source animation frames do not all contain an
    # opaque pixel on the same final row, so align each composed frame to the
    # common ground line before exporting the atlas.
    $bottom = -1
    for ($py = 0; $py -lt 128; $py++) {
      for ($px = 0; $px -lt 96; $px++) {
        if ($result.GetPixel($sx + $px, $sy + $py).A -gt 0) { $bottom = $py }
      }
    }
    if ($bottom -ge 0 -and $bottom -lt 127) {
      $frame = $result.Clone([Drawing.Rectangle]::new($sx, $sy, 96, 128), $result.PixelFormat)
      $graphics.CompositingMode = [System.Drawing.Drawing2D.CompositingMode]::SourceCopy
      $graphics.FillRectangle([Drawing.Brushes]::Transparent, $sx, $sy, 96, 128)
      $graphics.CompositingMode = [System.Drawing.Drawing2D.CompositingMode]::SourceOver
      $graphics.DrawImage($frame, $sx, $sy + (127 - $bottom), 96, 128)
      $frame.Dispose()
    }
    $frameIndex++
  }
}
$output = Join-Path (Split-Path $sourcePath) 'player-crouch-atlas.png'
$result.Save($output, [System.Drawing.Imaging.ImageFormat]::Png)
$source.Dispose()
$result.Dispose()
Copy-Item -LiteralPath 'public/assets/images/player/player-atlas.json' -Destination 'public/assets/images/player/player-crouch-atlas.json' -Force
Get-Item -LiteralPath $output | Select-Object FullName, Length
