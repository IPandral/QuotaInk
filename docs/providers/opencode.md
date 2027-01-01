# OpenCode Go

![OpenCode Go dashboard in the 25-degree desk stand](images/opencode.png?v=2)

*Sample display. Five-hour and weekly OpenCode Go allowance remaining, reset countdowns and recent usage.*

Complete the [shared build and setup](../../README.md#build-and-setup) once before connecting a provider.

## Connect OpenCode Go

1. Install [OpenCode](https://opencode.ai/) and sign in to OpenCode Go with `opencode auth login` or from the desktop app. Enter the Go API key locally.
2. Check that %USERPROFILE%\.local\share\opencode\auth.json contains an `opencode-go` entry. If `OPENCODE_DATA_DIR` or `XDG_DATA_HOME` is set, the updater checks those folders first. It reads only the OpenCode Go API key.
3. Right-click the Pico tray icon, select **OpenCode Go**, then **Refresh now**.

## Check the display

The left gauge shows the five-hour rolling allowance remaining. The right gauge shows the weekly allowance remaining. Each bar includes a countdown, a local reset time and a moving vertical pace line showing how much of the reset window remains. A status tag beside the window title compares usage against elapsed time: **AHEAD +X%** when burning faster than a linear pace, **ON PACE** within 2%, or **BEHIND -X%** when you have used less than schedule. The small graph groups recent usage into five-minute intervals, and the hourly estimate appears after five minutes of samples.

OpenCode Go also reports a monthly allowance. This view tracks the five-hour and weekly windows. A missing key or rejected API key shows **OpenCode Go unavailable** with a hint. If a request fails after an earlier reading, the older values remain on screen with **STALE** in the footer.

The updater sends the OpenCode Go key only to the usage endpoint at opencode.ai/zen/go/v1/usage. This is an undocumented endpoint and may change. Recent readings are saved in %LOCALAPPDATA%\EinkDisplay\opencode-hour.csv. Only display pixels and timing data go to the Pico.

## Display connection

Allow up to 30 seconds for the next update. If the screen stays on the weather clock, check %LOCALAPPDATA%\EinkDisplay\status.txt and the [Wi-Fi troubleshooting steps](../../README.md#operation-and-troubleshooting).

[All eight dashboards](../../README.md#usage-sources) | [Parts list](../../PARTS.md)
