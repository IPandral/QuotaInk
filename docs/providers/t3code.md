# T3 Code

![T3 Code dashboard in the 25-degree desk stand](images/t3code.png)

*Sample display. Latest-day and 30-day estimated spend from T3 Code's local usage summary.*

Complete the [shared build and setup](../../README.md#build-and-setup) once before connecting a provider.

## Connect T3 Code

1. Install [T3 Code](https://github.com/pingdotgg/t3code) and connect at least one provider. Allow usage access for the providers you want counted in T3 Code's settings.
2. Open **Usage** in T3 Code once and pick a range such as the last 30 days. T3 Code scans local provider transcripts and saves the result in %USERPROFILE%\.t3\userdata\usage-summary-cache-v1.json. If `T3CODE_HOME` is set, the updater uses that folder instead.
3. Right-click the Pico tray icon, select **T3 Code**, then **Refresh now**.

## Check the display

The left column shows spend for the latest day in the summary. It reads **TODAY** when that day is today, and shows the date otherwise. The right column shows the estimated spend for the cached range, up to 30 days. The footer shows total tokens for the latest day and when the summary was saved.

The strip below the totals reads **CACHED** when the summary includes today and is less than a day old, and **STALE** otherwise. If the cache file is missing, the display prompts you to open T3 Code's Usage page. The tray app only reads the saved summary; re-open T3 Code's Usage page to refresh it. A summary is written only after T3 Code runs its scan, so the dashboard can lag until then.

Tokens add uncached input, cached input, cache creation and output; reasoning tokens are already included in output. Costs are T3 Code's estimates based on model price rates. Free or unpriced models can show $0.00, and T3 Code's pricing overrides apply. Only aggregate daily totals from the cache are read, and only display pixels and timing data go to the Pico.

## Display connection

Allow up to 30 seconds for the next update. If the screen stays on the weather clock, check %LOCALAPPDATA%\EinkDisplay\status.txt and the [Wi-Fi troubleshooting steps](../../README.md#operation-and-troubleshooting).

[All eight dashboards](../../README.md#usage-sources) | [Parts list](../../PARTS.md)
