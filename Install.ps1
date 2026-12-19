# Run from the repository root under Windows PowerShell.
$ErrorActionPreference = 'Stop'
$folder = Join-Path $env:LOCALAPPDATA 'EinkDisplay'
New-Item -ItemType Directory -Path $folder -Force | Out-Null
$keyPath = Join-Path $folder 'pair.bin'
if (!(Test-Path $keyPath)) {
    $key = New-Object byte[] 32
    $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
    try { $rng.GetBytes($key) } finally { $rng.Dispose() }
    $file = [IO.File]::Open($keyPath, [IO.FileMode]::CreateNew)
    try { $file.Write($key,0,32) } finally { $file.Dispose() }
}
if ((Get-Item $keyPath).Length -ne 32) { throw 'Existing pairing key has an unexpected length.' }
# Build the tray watchdog locally with the Windows .NET Framework compiler.
$compiler = Join-Path ([Runtime.InteropServices.RuntimeEnvironment]::GetRuntimeDirectory()) 'csc.exe'
if (!(Test-Path $compiler)) { throw 'Install the Windows .NET Framework 4.x compiler before continuing.' }
$guard = Join-Path $folder 'PicoGuard.exe'
& $compiler /nologo /target:winexe "/out:$guard" "$PSScriptRoot\windows\PicoGuard.cs"
if ($LASTEXITCODE -ne 0) { throw 'Watchdog build failed. Exit Pico Usage before reinstalling.' }
Copy-Item "$PSScriptRoot\windows\*.ps1", "$PSScriptRoot\windows\*.cjs" $folder
Push-Location $folder
try { & .\make-font.ps1 } finally { Pop-Location }
$startup = [Environment]::GetFolderPath('Startup')
$link = (New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path $startup 'Pico Usage.lnk'))
$link.TargetPath = $guard
$link.Arguments = ''
$link.WorkingDirectory = $folder
$link.Save()
Write-Output "Installed to $folder. Follow the firmware steps in README.md."
