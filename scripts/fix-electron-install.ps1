# Si "npm install" deja node_modules\electron\dist sin electron.exe (el
# extractor de Node se puede quedar corto en algunos entornos), este script
# extrae el zip ya descargado en cache usando Expand-Archive de PowerShell,
# que es mas confiable en Windows.
$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$electronPkg = Join-Path $root "node_modules\electron\package.json"
if (-not (Test-Path $electronPkg)) {
    Write-Error "node_modules\electron no existe. Corre 'npm install' primero."
    exit 1
}
$version = (Get-Content $electronPkg | ConvertFrom-Json).version

$cacheRoot = Join-Path $env:LOCALAPPDATA "electron\Cache"
$zip = Get-ChildItem -Recurse -Path $cacheRoot -Filter "electron-v$version-win32-x64.zip" -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $zip) {
    Write-Error "No se encontro el zip de Electron $version en cache ($cacheRoot). Corre 'npm install' para que lo descargue."
    exit 1
}

$dest = Join-Path $root "node_modules\electron\dist"
Remove-Item -Recurse -Force $dest -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Path $dest | Out-Null
Expand-Archive -Path $zip.FullName -DestinationPath $dest -Force

$version | Set-Content -NoNewline (Join-Path $dest "version")
"electron.exe" | Set-Content -NoNewline (Join-Path $root "node_modules\electron\path.txt")

if (Test-Path (Join-Path $dest "electron.exe")) {
    Write-Output "OK: electron.exe restaurado en node_modules\electron\dist"
} else {
    Write-Error "La extraccion no genero electron.exe. Revisa el zip en cache."
    exit 1
}
