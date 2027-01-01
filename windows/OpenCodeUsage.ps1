# Read OpenCode Go usage limits from the local OpenCode sign-in.
function Get-OpenCodeGoKey {
    $folders = @()
    if ($env:OPENCODE_DATA_DIR) { $folders += ($env:OPENCODE_DATA_DIR -split ',')[0].Trim() }
    if ($env:XDG_DATA_HOME) { $folders += Join-Path $env:XDG_DATA_HOME 'opencode' }
    $folders += Join-Path $HOME '.local\share\opencode'
    foreach ($folder in ($folders | Select-Object -Unique)) {
        $authFile = Join-Path $folder 'auth.json'
        if (!(Test-Path -LiteralPath $authFile)) { continue }
        try {
            $auth = Get-Content -LiteralPath $authFile -Raw | ConvertFrom-Json
            $entry = $auth.'opencode-go'
            if ($null -eq $entry -or $null -eq $entry.key) { continue }
            $key = ([string]$entry.key).Trim()
            if ($key) { return $key }
        } catch { continue }
    }
    return $null
}

function Convert-OpenCodeWindow($window, [long]$Now) {
    if ($null -eq $window -or $null -eq $window.percent -or !$window.resetsAt) { return $null }
    try {
        $percent = [double]$window.percent
        $reset = [DateTimeOffset]::Parse([string]$window.resetsAt).ToUnixTimeSeconds()
    } catch { return $null }
    if ([double]::IsNaN($percent) -or $percent -lt 0 -or $percent -gt 100 -or $reset -le $Now) { return $null }
    return @{ usedPercent = $percent; resetsAt = [long]$reset }
}

function Get-OpenCodeAllowance {
    $empty = @{ primary = $null; secondary = $null }
    $key = Get-OpenCodeGoKey
    if (!$key) {
        return @{ Data = $empty; Stale = $true; Message = 'OpenCode Go unavailable'; Detail = 'Run opencode auth login' }
    }
    $detail = 'Check your connection and try again'
    try {
        try {
            [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
        } catch {}
        $headers = @{ Authorization = "Bearer $key"; Accept = 'application/json' }
        $response = Invoke-RestMethod -Uri 'https://opencode.ai/zen/go/v1/usage' -Headers $headers -TimeoutSec 8
        $now = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
        $usage = $response.usage
        $primary = if ($usage) { Convert-OpenCodeWindow $usage.rolling $now } else { $null }
        $secondary = if ($usage) { Convert-OpenCodeWindow $usage.weekly $now } else { $null }
        if ($primary -or $secondary) {
            return @{ Data = @{ primary = $primary; secondary = $secondary }; Stale = $false; Message = $null; Detail = $null }
        }
        $detail = 'Try again after your next Go request'
    } catch {
        $status = $null
        try { if ($_.Exception.Response) { $status = [int]$_.Exception.Response.StatusCode } } catch {}
        if ($status -eq 401 -or $status -eq 403) { $detail = 'Run opencode auth login' }
    }
    return @{ Data = $empty; Stale = $true; Message = 'OpenCode Go unavailable'; Detail = $detail }
}
