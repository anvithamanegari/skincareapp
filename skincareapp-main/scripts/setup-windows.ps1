<#
Simple PowerShell helper to install dependencies for both apps.
Run from the repo root using an elevated PowerShell if required:
  ./scripts/setup-windows.ps1
#>

function Run-NpmInstall($path) {
    Push-Location $path
    Write-Host "Installing in $path"
    $ok = $true
    try {
        npm install
    } catch {
        $ok = $false
    }
    if (-not $ok) {
        Write-Host "npm install failed in $path — retrying with --legacy-peer-deps"
        npm install --legacy-peer-deps
    }
    Pop-Location
}

$repoRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
Run-NpmInstall (Join-Path $repoRoot 'apps\web')
Run-NpmInstall (Join-Path $repoRoot 'apps\mobile')

Write-Host "Done. Start web: cd apps\web; npm run dev"
Write-Host "Start mobile: cd apps\mobile; npx expo start"
