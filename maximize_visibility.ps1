Add-Type -AssemblyName System.Drawing

function Create-Icon($path, $size) {
    $bmp = New-Object System.Drawing.Bitmap($size, $size)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    
    # Use a more vibrant "Vivid Blue" for better visibility
    # Blue: R37, G99, B235 (#2563eb)
    $vividBlue = [System.Drawing.Color]::FromArgb(37, 99, 235)
    $g.Clear($vividBlue)
    
    # Use a bolder font and make it larger to fill the space
    # We move it slightly UP so the badge at the bottom doesn't hide it
    $fontSize = $size * 0.85
    $font = New-Object System.Drawing.Font("Arial Black", $fontSize, [System.Drawing.FontStyle]::Bold)
    $brush = [System.Drawing.Brushes]::White
    
    $sf = New-Object System.Drawing.StringFormat
    $sf.Alignment = [System.Drawing.StringAlignment]::Center
    $sf.LineAlignment = [System.Drawing.StringAlignment]::Center
    
    # Positioning: Shift up by 5% of the size
    $yOffset = -($size * 0.05)
    $rect = New-Object System.Drawing.RectangleF(0, $yOffset, $size, $size)
    
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.TextRenderingHint = [System.Drawing.TextRenderingHint]::AntiAliasGridFit
    
    $g.DrawString("Z", $font, $brush, $rect, $sf)
    
    $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
    
    $g.Dispose()
    $font.Dispose()
    $bmp.Dispose()
    
    Write-Host "Re-generated $path with high visibility settings."
}

Create-Icon "icons/icon16.png" 16
Create-Icon "icons/icon32.png" 32
Create-Icon "icons/icon48.png" 48
Create-Icon "icons/icon128.png" 128
