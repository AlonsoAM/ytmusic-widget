$exePath = Join-Path $env:LOCALAPPDATA "Programs\YTMusicWidget\YTMusic Widget.exe"
$iconPath = $exePath

$shell = New-Object -ComObject WScript.Shell

$desktop = [Environment]::GetFolderPath("Desktop")
$desktopShortcut = $shell.CreateShortcut((Join-Path $desktop "YTMusic Widget.lnk"))
$desktopShortcut.TargetPath = $exePath
$desktopShortcut.WorkingDirectory = Split-Path $exePath
$desktopShortcut.IconLocation = $iconPath
$desktopShortcut.Description = "Widget de escritorio para YouTube Music"
$desktopShortcut.Save()

$startup = [Environment]::GetFolderPath("Startup")
$startupShortcut = $shell.CreateShortcut((Join-Path $startup "YTMusic Widget.lnk"))
$startupShortcut.TargetPath = $exePath
$startupShortcut.WorkingDirectory = Split-Path $exePath
$startupShortcut.IconLocation = $iconPath
$startupShortcut.Description = "Widget de escritorio para YouTube Music"
$startupShortcut.Save()

Write-Output "Desktop: $(Join-Path $desktop 'YTMusic Widget.lnk')"
Write-Output "Startup: $(Join-Path $startup 'YTMusic Widget.lnk')"
