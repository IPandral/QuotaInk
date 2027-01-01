# Summarize the usage snapshot that T3 Code writes after its Usage page scans local sessions.
function Format-T3Cost([double]$Value) {
    $inv = [cultureinfo]::InvariantCulture
    if ($Value -ge 1000) { return '$' + ($Value / 1000).ToString('0.0', $inv) + 'K' }
    return '$' + $Value.ToString('0.00', $inv)
}

function Format-T3Tokens([long]$Value) {
    $inv = [cultureinfo]::InvariantCulture
    if ($Value -ge 1000000000) { return ($Value / 1000000000).ToString('0.0', $inv) + 'B' }
    if ($Value -ge 1000000) { return ($Value / 1000000).ToString('0.0', $inv) + 'M' }
    if ($Value -ge 1000) { return ($Value / 1000).ToString('0.0', $inv) + 'K' }
    return $Value.ToString('N0', $inv)
}

function Read-T3UsageSnapshot {
    $root = if ($env:T3CODE_HOME) { $env:T3CODE_HOME } else { Join-Path $HOME '.t3' }
    $cache = @(
        (Join-Path $root 'userdata\usage-summary-cache-v1.json')
        (Join-Path $root 'usage-summary-cache-v1.json')
    ) | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
    if (!$cache) { return $null }
    try {
        $document = Get-Content -LiteralPath $cache -Raw | ConvertFrom-Json
        $entries = @($document.entries | Where-Object {
            $_ -and $_.summary -and $_.summary.buckets -and $_.summary.untilDay -and $_.summary.sinceDay
        })
        if (!$entries.Count) { return $null }
        $entry = $entries |
            Sort-Object -Property @{Expression = { [string]$_.summary.untilDay }; Descending = $true },
                                  @{Expression = { [string]$_.summary.sinceDay }; Descending = $false } |
            Select-Object -First 1
        $summary = $entry.summary
        $inv = [cultureinfo]::InvariantCulture
        $until = [datetime]::ParseExact([string]$summary.untilDay, 'yyyy-MM-dd', $inv)
        $since = [datetime]::ParseExact([string]$summary.sinceDay, 'yyyy-MM-dd', $inv)
        $untilDay = $until.ToString('yyyy-MM-dd', $inv)
        $windowStart = $until.AddDays(-29)
        if ($since -gt $windowStart) { $windowStart = $since }
        $rangeDays = [math]::Max(1, [int]($until - $windowStart).TotalDays + 1)
        $latestCost = 0.0
        $latestTokens = 0L
        $rangeCost = 0.0
        $rangeTokens = 0L
        foreach ($bucket in $summary.buckets) {
            if (!$bucket -or !$bucket.day) { continue }
            try { $day = [datetime]::ParseExact([string]$bucket.day, 'yyyy-MM-dd', $inv) } catch { continue }
            if ($day -lt $windowStart -or $day -gt $until) { continue }
            $tokens = 0L
            if ($bucket.totals) {
                foreach ($name in 'uncachedInputTokens','cachedInputTokens','cacheCreationTokens','outputTokens') {
                    $value = $bucket.totals.$name
                    if ($null -ne $value) { $tokens += [long]$value }
                }
            }
            $cost = 0.0
            if ($null -ne $bucket.costUsd) { $cost = [double]$bucket.costUsd }
            if ([string]$bucket.day -eq $untilDay) {
                $latestCost += $cost
                $latestTokens += $tokens
            }
            $rangeCost += $cost
            $rangeTokens += $tokens
        }
        $readAt = (Get-Item -LiteralPath $cache).LastWriteTime
        if ($summary.readAt) {
            try { $readAt = [DateTimeOffset]::Parse([string]$summary.readAt).LocalDateTime } catch {}
        }
        return @{
            UntilDay = $untilDay
            UntilDate = $until
            RangeDays = $rangeDays
            LatestCost = $latestCost
            LatestTokens = $latestTokens
            RangeCost = $rangeCost
            RangeTokens = $rangeTokens
            ReadAt = $readAt
        }
    } catch {
        return $null
    }
}

function Write-T3Usage {
    $snapshot = Read-T3UsageSnapshot
    $g.FillRectangle($ink,147,23,2,50)
    if (!$snapshot) {
        Write-Label 'TODAY' 74 20 13
        Write-Label '30 DAYS' 222 20 13
        Write-Label '--' 74 33 31
        Write-Label '--' 222 33 31
        $g.FillRectangle($ink,0,76,296,16)
        Write-Label 'NO CACHE' 148 78 11 $paper
        $g.FillRectangle($ink,0,107,296,1)
        Write-Label "Open T3 Code's Usage page to refresh" 148 108 12
        return @{ primary = @{ resetsAt = 0 }; secondary = @{ resetsAt = 0 } }
    }
    $today = $now.ToString('yyyy-MM-dd', [cultureinfo]::InvariantCulture)
    $leftLabel = if ($snapshot.UntilDay -eq $today) { 'TODAY' } else { $snapshot.UntilDate.ToString('ddd d MMM').ToUpper() }
    $rightLabel = if ($snapshot.RangeDays -eq 1) { '1 DAY' } else { "$($snapshot.RangeDays) DAYS" }
    $leftCost = Format-T3Cost $snapshot.LatestCost
    $rightCost = Format-T3Cost $snapshot.RangeCost
    $leftSize = [math]::Min(31, [int](198 / [math]::Max(1, $leftCost.Length)))
    $rightSize = [math]::Min(31, [int](198 / [math]::Max(1, $rightCost.Length)))
    Write-Label $leftLabel 74 20 13
    Write-Label $rightLabel 222 20 13
    Write-Label $leftCost 74 (33 + [int]((31 - $leftSize) * 0.65)) $leftSize
    Write-Label $rightCost 222 (33 + [int]((31 - $rightSize) * 0.65)) $rightSize
    $age = $now - $snapshot.ReadAt
    $stale = ($snapshot.UntilDay -ne $today) -or ($age.TotalHours -gt 24) -or ($age.TotalMinutes -lt -5)
    $g.FillRectangle($ink,0,76,296,16)
    Write-Label $(if ($stale) { 'STALE' } else { 'CACHED' }) 148 78 11 $paper
    $g.FillRectangle($ink,0,107,296,1)
    $footer = "$(Format-T3Tokens $snapshot.LatestTokens) tokens  /  Updated $($snapshot.ReadAt.ToString('d MMM h:mm tt', [cultureinfo]::InvariantCulture))"
    $size = 12
    while ($size -gt 8) {
        $font = [Drawing.Font]::new('Segoe UI', $size, [Drawing.FontStyle]::Bold, [Drawing.GraphicsUnit]::Pixel)
        try { $width = $g.MeasureString($footer, $font).Width } finally { $font.Dispose() }
        if ($width -le 288) { break }
        $size--
    }
    Write-Label $footer 148 108 $size
    return @{ primary = @{ resetsAt = 0 }; secondary = @{ resetsAt = 0 } }
}
