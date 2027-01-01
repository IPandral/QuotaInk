param([switch]$Rotate180,[switch]$Send,[hashtable]$State=@{},[ValidateSet("Codex","Claude","Gemini","Antigravity","Copilot","GitHub","OpenCode","T3Code")][string]$Provider="Codex",[string]$ClaudeCache)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
function Get-CodexAllowance {
    $proc = New-Object System.Diagnostics.Process
    $proc.StartInfo.FileName = (Get-ChildItem "$env:LOCALAPPDATA\OpenAI\Codex\bin" -Filter codex.exe -Recurse | Sort-Object LastWriteTime -Descending | Select-Object -First 1).FullName
    $proc.StartInfo.Arguments = 'app-server'
    $proc.StartInfo.UseShellExecute = $false
    $proc.StartInfo.CreateNoWindow = $true
    $proc.StartInfo.RedirectStandardInput = $true
    $proc.StartInfo.RedirectStandardOutput = $true
    $null = $proc.Start()
    try {
        $proc.StandardInput.WriteLine('{"method":"initialize","id":1,"params":{"clientInfo":{"name":"display","version":"1"}}}')
        $proc.StandardInput.WriteLine('{"method":"initialized"}')
        $proc.StandardInput.WriteLine('{"method":"account/rateLimits/read","id":2,"params":{}}')
        for ($i=0; $i -lt 50; $i++) {
            $t = $proc.StandardOutput.ReadLineAsync()
            if (!$t.Wait(10000) -or !$t.Result) { break }
            $r = $t.Result | ConvertFrom-Json
            if ($r.id -eq 2) {
                if ($r.result.rateLimits) { return $r.result.rateLimits }
                break
            }
        }
        throw 'Could not retrieve usage from Codex.'
    } finally {
        $proc.StandardInput.Close()
        if (!$proc.WaitForExit(1500)) { $proc.Kill() }
        $proc.Dispose()
    }
}
if ($Provider -in 'GitHub','Copilot') {
    . "$PSScriptRoot\GitHubUsage.ps1"
} elseif ($Provider -eq 'Antigravity') {
    . "$PSScriptRoot\AntigravityUsage.ps1"
} elseif ($Provider -eq 'Gemini') {
    . "$PSScriptRoot\GeminiUsage.ps1"
} elseif ($Provider -eq 'Claude') {
    if ($ClaudeCache) { . "$PSScriptRoot\ClaudeAllowance.ps1" -CacheFile $ClaudeCache }
    else { . "$PSScriptRoot\ClaudeAllowance.ps1" }
    $reading = Get-ClaudeAllowance
    $data = $reading.Data
    $State.Stale = $reading.Stale
} elseif ($Provider -eq 'OpenCode') {
    . "$PSScriptRoot\OpenCodeUsage.ps1"
    $reading = Get-OpenCodeAllowance
    if ($reading.Data.primary -or $reading.Data.secondary) {
        $data = $reading.Data
        $State.Data = $data
        $State.Stale = $reading.Stale
        $State.Message = $null
        $State.Detail = $null
    } elseif ($State.Data -and ($State.Data.primary -or $State.Data.secondary)) {
        $data = $State.Data
        $State.Stale = $true
        $State.Message = $null
        $State.Detail = $null
    } else {
        $data = $reading.Data
        $State.Data = $null
        $State.Stale = $true
        $State.Message = $reading.Message
        $State.Detail = $reading.Detail
    }
} elseif ($Provider -eq 'T3Code') {
    . "$PSScriptRoot\T3Usage.ps1"
} else {
    try {
        $data = Get-CodexAllowance
        if ($data.primary.windowDurationMins -ne 300 -or $data.secondary.windowDurationMins -ne 10080 -or
            $null -eq $data.primary.usedPercent -or $null -eq $data.secondary.usedPercent) {throw 'Unexpected allowance windows'}
        $State.Data=$data
        $State.Stale=$false
    } catch {
        if (!$State.Data) { throw }
        $data=$State.Data
        $State.Stale=$true
    }
}
$bmp = [Drawing.Bitmap]::new(296,128)
$g = [Drawing.Graphics]::FromImage($bmp)
$g.Clear([Drawing.Color]::White)
$g.TextRenderingHint = 'SingleBitPerPixelGridFit'
$ink = [Drawing.Brushes]::Black
$paper = [Drawing.Brushes]::White
function Write-Label($label,$x,$y,$size,$brush=$ink) {
    $font = [Drawing.Font]::new('Segoe UI',$size,[Drawing.FontStyle]::Bold,[Drawing.GraphicsUnit]::Pixel)
    $width = $g.MeasureString($label,$font).Width
    $g.DrawString($label,$font,$brush,[float]($x-$width/2),[float]$y)
    $font.Dispose()
}
# Schedule pace: compare usage against elapsed time in the window.
# Positive delta means more was used than time elapsed (ahead of usage schedule).
function Get-SchedulePace($usedPercent,$resetsAt,$windowSeconds,$now) {
    if ($null -eq $usedPercent -or $null -eq $resetsAt -or $null -eq $windowSeconds) { return $null }
    if ([double]$resetsAt -le 0 -or [double]$windowSeconds -le 0) { return $null }
    $reset = [DateTimeOffset]::FromUnixTimeSeconds([long]$resetsAt)
    $remainingSeconds = [math]::Max(0.0, ($reset - $now).TotalSeconds)
    $timeLeftFraction = [math]::Max(0.0, [math]::Min(1.0, $remainingSeconds / [double]$windowSeconds))
    $leftExact = [math]::Max(0.0, [math]::Min(100.0, 100.0 - [double]$usedPercent))
    $expectedLeft = 100.0 * $timeLeftFraction
    $delta = $expectedLeft - $leftExact
    $deltaInt = [int][math]::Round($delta)
    if ($delta -ge 2.0) { $status = 'AHEAD'; $badge = "AHEAD +$deltaInt%" }
    elseif ($delta -le -2.0) { $status = 'BEHIND'; $badge = "BEHIND $deltaInt%" }
    else { $status = 'ON PACE'; $badge = 'ON PACE' }
    return @{TimeLeftFraction=$timeLeftFraction;LeftExact=$leftExact;ExpectedLeft=$expectedLeft;Delta=$delta;DeltaInt=$deltaInt;Status=$status;Badge=$badge}
}
$now=[datetimeoffset]::Now
$stamp=$now.ToUnixTimeSeconds()
$g.FillRectangle($ink,0,0,296,19)
$titles = @{Codex='CODEX / PLUS';Claude='CLAUDE';Gemini='GEMINI CLI';Antigravity='ANTIGRAVITY';GitHub='GITHUB API';Copilot='COPILOT';OpenCode='OPENCODE';T3Code='T3 CODE'}
Write-Label $titles[$Provider] 46 0 12 $paper
Write-Label ($now.ToString('ddd dd').ToUpper()) 123 0 13 $paper
Write-Label ($now.ToString('h:mm tt')) 257 0 13 $paper
if ($Provider -in 'GitHub','Copilot') {
    $data = Write-GitHubUsage
} elseif ($Provider -eq 'Antigravity') {
    $data = Write-AntigravityUsage
} elseif ($Provider -eq 'Gemini') {
    $data = Write-LocalUsage
} elseif ($Provider -eq 'T3Code') {
    $data = Write-T3Usage
} else {
    $g.FillRectangle($ink,147,23,2,81)
    foreach ($i in 0,1) {
        $window = @($data.primary,$data.secondary)[$i]

        $center = 74+148*$i
        $windowLabel = @('5 HOUR','WEEKLY')[$i]
        if (!$window) {
            Write-Label $windowLabel $center 19 12
            Write-Label '--' $center 30 32
            Write-Label 'Waiting for data' $center 90 12
            continue
        }
        $windowSeconds = @(18000,604800)[$i]
        if ($window.windowDurationMins -and [double]$window.windowDurationMins -gt 0) { $windowSeconds = [double]$window.windowDurationMins * 60 }
        $pace = $null
        if ($window.resetsAt -and [double]$window.resetsAt -gt 0 -and $windowSeconds -gt 0) {
            $pace = Get-SchedulePace $window.usedPercent $window.resetsAt $windowSeconds $now
        }
        $leftExact = [math]::Max(0.0,[math]::Min(100.0,100.0-[double]$window.usedPercent))
        if ($pace) {
            # Top row: window name on the left, schedule badge on the right.
            $labelFont = [Drawing.Font]::new('Segoe UI',11,[Drawing.FontStyle]::Bold,[Drawing.GraphicsUnit]::Pixel)
            $badgeFont = $null
            try {
                $leftW = $g.MeasureString($windowLabel,$labelFont).Width
                $badgeTextY = 20
                foreach ($badgeSize in 10,9) {
                    if ($badgeFont) { $badgeFont.Dispose() }
                    $badgeFont = [Drawing.Font]::new('Segoe UI',$badgeSize,[Drawing.FontStyle]::Bold,[Drawing.GraphicsUnit]::Pixel)
                    $badgeTextW = $g.MeasureString($pace.Badge,$badgeFont).Width
                    $badgeW = [int][math]::Ceiling($badgeTextW) + 2
                    $badgeTextY = if ($badgeSize -eq 10) { 20 } else { 21 }
                    if ($leftW + $badgeW + 2 -le 128) { break }
                }
                $g.DrawString($windowLabel,$labelFont,$ink,[float]($center-64),[float]20)
                $badgeX = ($center+64) - $badgeW
                $badgeTextX = [float]($badgeX + ($badgeW - $badgeTextW)/2)
                if ($pace.Status -eq 'AHEAD') {
                    $g.FillRectangle($ink,$badgeX,21,$badgeW,12)
                    $g.DrawString($pace.Badge,$badgeFont,$paper,$badgeTextX,[float]$badgeTextY)
                } elseif ($pace.Status -eq 'BEHIND') {
                    $g.DrawRectangle([Drawing.Pens]::Black,$badgeX,21,($badgeW-1),11)
                    $g.DrawString($pace.Badge,$badgeFont,$ink,$badgeTextX,[float]$badgeTextY)
                } else {
                    $g.DrawString($pace.Badge,$badgeFont,$ink,[float](($center+64)-$badgeTextW),[float]$badgeTextY)
                }
            } finally {
                $labelFont.Dispose()
                if ($badgeFont) { $badgeFont.Dispose() }
            }
        } else {
            Write-Label $windowLabel $center 19 12
        }
        $left = [math]::Round(100-$window.usedPercent)
        $reset = [DateTimeOffset]::FromUnixTimeSeconds($window.resetsAt).ToLocalTime()
        $minutes=[math]::Max(0.0,[math]::Ceiling(($reset-$now).TotalMinutes))
        $hours=[math]::Floor($minutes/60)
        $days=[math]::Floor($hours/24)
        $until=if ($days) { "$($days)d $($hours%24)h" } else { "$($hours)h $($minutes%60)m" }
        Write-Label "$left%" $center 29 33
        # Bar stays within y=65..76: on -Send the firmware clears y=77..90 for its live countdown.
        $g.DrawRectangle([Drawing.Pens]::Black,($center-60),67,120,8)
        $fillWidth = [int][math]::Max(0.0,[math]::Min(117.0,[math]::Round(117.0*$leftExact/100.0)))
        if ($fillWidth -gt 0) { $g.FillRectangle($ink,($center-58),69,$fillWidth,5) }
        if ($pace) {
            # Moving pace marker: where the fill would be if usage tracked elapsed time exactly.
            $markerX = ($center-58) + [int][math]::Round(115.0*$pace.TimeLeftFraction)
            $haloLeft = [math]::Max($center-59,$markerX-1)
            $haloRight = [math]::Min($center+59,$markerX+2)
            $g.FillRectangle($paper,$haloLeft,68,($haloRight-$haloLeft+1),7)
            $g.FillRectangle($ink,$markerX,65,2,12)
        }
        Write-Label "Resets in $until" $center 76 12
        Write-Label ($reset.ToString(@('h:mm tt','ddd h:mm tt')[$i])) $center 90 12
    }
    if (!$data.primary -and !$data.secondary -and $State.Message) {
        $g.FillRectangle($paper,0,20,296,86)
        Write-Label $State.Message 148 24 16
        if ($State.Detail) { Write-Label $State.Detail 148 50 12 }
    }
    $g.FillRectangle($ink,0,107,296,1)
    $historyName = if ($Provider -eq "Claude") {"claude-hour.csv"} elseif ($Provider -eq "OpenCode") {"opencode-hour.csv"} else {"hour.csv"}
    $file = Join-Path "$env:LOCALAPPDATA\EinkDisplay" $historyName
    $rows=@(if(Test-Path $file){Import-Csv $file | Where-Object {[long]$_.at -ge $stamp-3630}})
    if (!$State.Stale -and $data.primary -and !$ClaudeCache -and (!$rows.Count -or $stamp-[long]$rows[-1].at -ge 25)) {
        $rows += [pscustomobject]@{at=$stamp;used=$data.primary.usedPercent;reset=$data.primary.resetsAt}
        $rows | Export-Csv $file -NoTypeInformation
    }
    $bins=New-Object int[] 12
    $total=0
    $seconds=0
    for($j=1;$j -lt $rows.Count;$j++){
        $r=$rows[$j]; $prev=$rows[$j-1]
        $dt=[long]$r.at-[long]$prev.at
        if($dt -gt 90 -or $dt -le 0){continue}
        $gain=if([math]::Abs([long]$r.reset-[long]$prev.reset) -lt 120){[math]::Max(0,([int]$r.used-[int]$prev.used))}else{[int]$r.used}
        $total+=$gain
        $seconds+=$dt
        $bins[[math]::Min(11.0,[math]::Floor(($stamp-[long]$r.at)/300))]+=$gain
    }
    $peak=[math]::Max(1.0,($bins | Measure-Object -Maximum).Maximum)
    for($j=0;$j -lt 12;$j++){
        $h=[int][math]::Max(1.0,12*$bins[$j]/$peak)
        $g.FillRectangle($ink,(85-7*$j),(124-$h),5,$h)
    }
    $rate=if($seconds -ge 300){"$([math]::Round(3600*$total/$seconds,1))%/hr"}else{'Learning'}
    Write-Label $rate 132 109 12
    $g.FillEllipse($ink,188,114,7,7)
    Write-Label $(if(!$data.primary -and !$data.secondary){'NO DATA'}elseif($State.Stale){'STALE'}else{'CONNECTED'}) 244 109 12
}
if ($Send) {
    $bmp.Save((Join-Path $PSScriptRoot 'dashboard.png'),[Drawing.Imaging.ImageFormat]::Png)
    $g.FillRectangle($ink,96,0,200,19)
    for ($index=0; $index -lt 2 -and $Provider -notin 'Antigravity','T3Code'; $index++) {
        $window = @($data.primary,$data.secondary)[$index]
        if ($window.resetsAt) {
            $g.FillRectangle($paper,(3+148*$index),77,142,14)
        } else {
            # Black countdown text from older Pico firmware blends into this band.
            $g.FillRectangle($ink,(3+148*$index),79,142,12)
        }
    }
}
$g.Dispose()
if ($Rotate180) { $bmp.RotateFlip('Rotate180FlipNone') }
if (!$Send) { $bmp.Save((Join-Path $PSScriptRoot 'dashboard.png'),[Drawing.Imaging.ImageFormat]::Png) }
if ($Send) {
    $frame = New-Object byte[] 4736
    for ($x=0; $x -lt 296; $x++) {
        for ($y=0; $y -lt 128; $y++) {
            if ($bmp.GetPixel($x,$y).R) {
                $index = $x*16 + ((127-$y) -shr 3)
                $frame[$index] = $frame[$index] -bor (1 -shl ($y -band 7))
            }
        }
    }
    $bmp.Dispose()
    . "$PSScriptRoot\Wireless.ps1"
    # Authenticated heartbeat keeps the dashboard active even if usage is flat.
    [byte[]]$payload=$frame+[BitConverter]::GetBytes([uint32]$data.primary.resetsAt)+[BitConverter]::GetBytes([uint32]$data.secondary.resetsAt)+[byte][bool]$Rotate180
    $mode=Send-Image $payload
    "Wi-Fi $mode"
} else { $bmp.Dispose() }
