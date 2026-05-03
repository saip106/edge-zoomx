Add-Type -AssemblyName System.Drawing

$sizes = @(16, 48, 128)
$blue = [System.Drawing.Color]::FromArgb(0, 120, 212)
$white = [System.Drawing.Color]::White

foreach ($size in $sizes) {
    $bmp = New-Object System.Drawing.Bitmap($size, $size)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    
    # Background
    $brush = New-Object System.Drawing.SolidBrush($blue)
    $g.FillRectangle($brush, 0, 0, $size, $size)
    
    # Text
    $fontSize = $size * 0.6
    $font = New-Object System.Drawing.Font("Arial", $fontSize, [System.Drawing.FontStyle]::Bold)
    $textBrush = New-Object System.Drawing.SolidBrush($white)
    
    $format = New-Object System.Drawing.StringFormat
    $format.Alignment = [System.Drawing.StringAlignment]::Center
    $format.LineAlignment = [System.Drawing.StringAlignment]::Center
    
    $rect = New-Object System.Drawing.RectangleF(0, 0, $size, $size)
    $g.DrawString("Z", $font, $textBrush, $rect, $format)
    
    # Save
    $path = Join-Path (Get-Location) "icons/icon$size.png"
    $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
    
    # Cleanup
    $g.Dispose()
    $bmp.Dispose()
}

Write-Host "Icons generated successfully in the icons/ folder."
