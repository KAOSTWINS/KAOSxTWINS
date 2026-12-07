$ErrorActionPreference = 'Stop'
try {
    $repo = (Read-Host 'Paste the full path to your updated KAOSxTWINS repository folder').Trim().Trim('"')
    $repo = (Resolve-Path -LiteralPath $repo).Path
    $git = (Get-Command git.exe -ErrorAction SilentlyContinue).Source
    if (-not $git) {
        $git = Get-ChildItem "$env:LOCALAPPDATA\GitHubDesktop\app-*\resources\app\git\cmd\git.exe" -ErrorAction SilentlyContinue | Sort-Object FullName -Descending | Select-Object -First 1 -ExpandProperty FullName
    }
    if (-not $git) { throw 'Git not found. Use GitHub Desktop to pull main, then follow the manual steps in README.txt.' }
    function Git-Run([string[]]$Arguments) {
        $result = & $git -C $repo @Arguments
        if ($LASTEXITCODE -ne 0) { throw ('Git failed: ' + ($Arguments -join ' ')) }
        return $result
    }
    $root = Git-Run @('rev-parse','--show-toplevel')
    if ((Resolve-Path -LiteralPath $root).Path -ne $repo) { throw 'Select the repository root, not a subfolder.' }
    $remote = Git-Run @('remote','get-url','origin')
    if ($remote -notmatch '(?i)(github\.com[:/]KAOSTWINS/KAOSxTWINS)(\.git)?/?$') { throw 'This is not the KAOSTWINS/KAOSxTWINS repository.' }
    if ((Git-Run @('branch','--show-current')) -ne 'main') { throw 'Switch to main in GitHub Desktop first.' }
    if (Git-Run @('status','--porcelain')) { throw 'Your repository has existing local changes. Back them up or commit them before installing.' }
    Git-Run @('fetch','origin','main') | Out-Null
    if ((Git-Run @('rev-parse','HEAD')) -ne (Git-Run @('rev-parse','origin/main'))) { throw 'Your local main differs from GitHub. Pull/synchronise in GitHub Desktop first.' }
    $dest = Join-Path $repo 'dead-frequency'
    if (Test-Path -LiteralPath $dest) { throw 'A dead-frequency folder already exists. Nothing has been changed.' }
    $patch = Join-Path $PSScriptRoot 'kaostwins-home-card.patch'
    Git-Run @('apply','--check',$patch) | Out-Null
    $index = Join-Path $repo 'index.html'
    $backup = [IO.Path]::GetTempFileName()
    Copy-Item -LiteralPath $index -Destination $backup -Force
    try {
        Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'dead-frequency') -Destination $dest -Recurse
        Git-Run @('apply',$patch) | Out-Null
    } catch {
        Copy-Item -LiteralPath $backup -Destination $index -Force
        if (Test-Path -LiteralPath $dest) { Remove-Item -LiteralPath $dest -Recurse -Force }
        throw
    } finally { Remove-Item -LiteralPath $backup -Force }
    Write-Host 'Blackglass installed locally. Review the changes in GitHub Desktop, commit to main and push origin.' -ForegroundColor Green
    Write-Host 'No commit or push was performed by this installer.'
} catch {
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}
