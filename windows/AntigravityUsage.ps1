# Read only the aggregate quota summary from a running local Antigravity app.
function Get-AntigravityBuckets {
    $directory = Join-Path $HOME '.gemini\antigravity\daemon'
    $hubs = Get-ChildItem -LiteralPath $directory -Filter 'hub_*.json' -ErrorAction SilentlyContinue |
        Sort-Object LastWriteTime -Descending
    foreach ($file in $hubs) {
        try {
            $hub = Get-Content -LiteralPath $file.FullName -Raw | ConvertFrom-Json
            $port = [int]$hub.httpPort
            if (!$hub.csrfToken -or $port -lt 1 -or $port -gt 65535) { continue }
            $process = Get-Process -Id $hub.pid -ErrorAction Stop
            if ($process.ProcessName -ne 'language_server') { continue }
            $listener = Get-NetTCPConnection -State Listen -LocalPort $port -OwningProcess $process.Id -ErrorAction Stop
            if (!$listener) { continue }
            $uri = "http://127.0.0.1:$port/exa.language_server_pb.LanguageServerService/RetrieveUserQuotaSummary"
            $headers = @{'X-Codeium-Csrf-Token'=$hub.csrfToken;'Connect-Protocol-Version'='1'}
            $result = Invoke-RestMethod -Uri $uri -Method Post -Body '{}' -ContentType 'application/json' -Headers $headers -TimeoutSec 5 -MaximumRedirection 0 -ErrorAction Stop
            if ($result.response.groups) { return $result.response.groups }
        } catch { continue }
    }
    throw 'Antigravity quota unavailable'
}

# Convert an optional reset timestamp (ISO-8601 string, Unix seconds/milliseconds,
# or a protobuf {seconds,nanos} object) to Unix seconds. Returns $null when unusable.
function ConvertTo-AntigravityResetSeconds($value) {
    if ($null -eq $value) { return $null }
    try {
        if ($value -is [DateTimeOffset]) { return $value.ToUnixTimeSeconds() }
        if ($value -is [DateTime]) { return [DateTimeOffset]::new($value.ToUniversalTime()).ToUnixTimeSeconds() }
        if ($value -is [string]) {
            $text = $value.Trim()
            if (!$text) { return $null }
            $number = 0.0
            if ([double]::TryParse($text,[Globalization.NumberStyles]::Float,[Globalization.CultureInfo]::InvariantCulture,[ref]$number)) {
                $value = $number
            } else {
                $parsed = [DateTimeOffset]::MinValue
                if ([DateTimeOffset]::TryParse($text,[Globalization.CultureInfo]::InvariantCulture,[Globalization.DateTimeStyles]::AssumeUniversal,[ref]$parsed)) {
                    return $parsed.ToUnixTimeSeconds()
                }
                return $null
            }
        }
        if ($value -isnot [ValueType] -and $value.PSObject.Properties['seconds']) {
            return ConvertTo-AntigravityResetSeconds $value.seconds
        }
        if ($value -is [ValueType] -and $value -isnot [bool]) {
            $seconds = [double]$value
            if ($seconds -le 0) { return $null }
            if ($seconds -gt 1e12) { $seconds = $seconds / 1000.0 }
            return [long][math]::Floor($seconds)
        }
    } catch { }
    return $null
}

function Get-AntigravityBucketReset($bucket) {
    foreach ($name in 'resetTime','resetsAt','resetAt','nextResetTime') {
        $raw = $null
        if ($bucket -is [Collections.IDictionary]) {
            if ($bucket.Contains($name)) { $raw = $bucket[$name] }
        } elseif ($null -ne $bucket) {
            $property = $bucket.PSObject.Properties[$name]
            if ($property) { $raw = $property.Value }
        }
        if ($null -eq $raw) { continue }
        $seconds = ConvertTo-AntigravityResetSeconds $raw
        if ($seconds) { return $seconds }
    }
    return $null
}

function Write-AntigravityUsage {
    $values = @{}
    $fractions = @{}
    $resets = @{}
    try {
        foreach ($group in (Get-AntigravityBuckets)) {
            foreach ($bucket in $group.buckets) {
                if ($bucket.bucketId -notin 'gemini-5h','gemini-weekly','3p-5h','3p-weekly') { continue }
                $fraction = $bucket.remainingFraction
                if ($null -ne $fraction -and $fraction -ge 0 -and $fraction -le 1) {
                    $values[$bucket.bucketId] = [math]::Round(100 * [double]$fraction)
                    $fractions[$bucket.bucketId] = [double]$fraction
                    $resetSeconds = Get-AntigravityBucketReset $bucket
                    if ($resetSeconds) { $resets[$bucket.bucketId] = $resetSeconds }
                }
            }
        }
    } catch { $values.Clear(); $fractions.Clear(); $resets.Clear() }
    $canPace = [bool](Get-Command Get-SchedulePace -ErrorAction SilentlyContinue)
    $g.FillRectangle($ink,147,22,2,103)
    foreach ($index in 0,1) {
        $center = 74 + 148*$index
        $groupId = @('gemini','3p')[$index]
        Write-Label @('GEMINI','CLAUDE + GPT')[$index] $center 20 14
        foreach ($window in '5h','weekly') {
            $top = if ($window -eq '5h') { 37 } else { 91 }
            $key = "$groupId-$window"
            $percent = if ($values.ContainsKey($key)) { "$($values[$key])%" } else { '--' }
            $windowLabel = if ($window -eq '5h') {'5 HOUR'} else {'WEEKLY'}
            $pace = $null
            if ($canPace -and $values.ContainsKey($key) -and $resets.ContainsKey($key) -and
                $resets[$key] -gt [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()) {
                $windowSeconds = if ($window -eq '5h') { 18000 } else { 604800 }
                $pace = Get-SchedulePace (100.0 - 100.0*$fractions[$key]) $resets[$key] $windowSeconds ([DateTimeOffset]::Now)
            }
            if ($pace) {
                Write-Label $windowLabel ($center-36) ($top+2) 11
                $statusFont = [Drawing.Font]::new('Segoe UI',9,[Drawing.FontStyle]::Bold,[Drawing.GraphicsUnit]::Pixel)
                try {
                    $statusW = $g.MeasureString($pace.Status,$statusFont).Width
                    $statusX = [float](($center-36) - $statusW/2)
                    $pillW = [int][math]::Ceiling($statusW) + 2
                    $pillX = [int][math]::Round(($center-36) - $pillW/2)
                    if ($pace.Status -eq 'AHEAD') {
                        $g.FillRectangle($ink,$pillX,($top+15),$pillW,11)
                        $g.DrawString($pace.Status,$statusFont,$paper,$statusX,[float]($top+14))
                    } elseif ($pace.Status -eq 'BEHIND') {
                        $g.DrawRectangle([Drawing.Pens]::Black,$pillX,($top+15),($pillW-1),10)
                        $g.DrawString($pace.Status,$statusFont,$ink,$statusX,[float]($top+14))
                    } else {
                        $g.DrawString($pace.Status,$statusFont,$ink,$statusX,[float]($top+14))
                    }
                } finally { $statusFont.Dispose() }
            } else {
                Write-Label $windowLabel ($center-36) ($top+7) 12
            }
            Write-Label $percent ($center+27) $top 23
            $g.DrawRectangle([Drawing.Pens]::Black,($center-61),($top+28),122,6)
            if ($values.ContainsKey($key)) {
                $g.FillRectangle($ink,($center-59),($top+30),[int](119*$values[$key]/100),3)
            }
            if ($pace) {
                # Moving pace marker with a white halo so it reads against the fill.
                $markerX = ($center-59) + [int][math]::Round(117.0*$pace.TimeLeftFraction)
                $haloLeft = [math]::Max($center-60,$markerX-1)
                $haloRight = [math]::Min($center+60,$markerX+2)
                $g.FillRectangle($paper,$haloLeft,($top+29),($haloRight-$haloLeft+1),5)
                $g.FillRectangle($ink,$markerX,($top+26),2,10)
            }
        }
    }
    # The firmware draws two black countdowns here. Leave the centre free for a label.
    $g.FillRectangle($ink,0,79,296,12)
    Write-Label 'LEFT' 148 78 10 $paper
    if (!$values.Count) {
        $g.FillRectangle($paper,0,20,296,56)
        Write-Label 'Quota unavailable' 148 24 17
        Write-Label 'Open Antigravity and sign in' 148 49 13
    }
    return @{primary=$null;secondary=$null}
}
