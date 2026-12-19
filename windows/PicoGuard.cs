using System;
using System.Diagnostics;
using System.IO;
using System.Threading;

internal static class PicoGuard
{
    private static readonly string Folder = AppDomain.CurrentDomain.BaseDirectory;
    private static readonly string Status = Path.Combine(Folder, "status.txt");
    // Monitor.ps1 reserves these codes for intentional exits.
    private const int TrayExit = 42;
    private const int AlreadyRunning = 43;

    private static void Log(string message)
    {
        try
        {
            File.AppendAllText(Path.Combine(Folder, "startup.log"),
                DateTime.Now.ToString("s") + " " + message + Environment.NewLine);
        }
        catch (IOException) { }
        catch (UnauthorizedAccessException) { }
    }

    private static int RunMonitor()
    {
        var info = new ProcessStartInfo(
            Path.Combine(Environment.SystemDirectory, @"WindowsPowerShell\v1.0\powershell.exe"),
            "-NoProfile -STA -WindowStyle Hidden -ExecutionPolicy Bypass -File \"" +
            Path.Combine(Folder, "Monitor.ps1") + "\"");
        info.UseShellExecute = false;
        info.CreateNoWindow = true;
        info.WorkingDirectory = Folder;
        info.EnvironmentVariables["PICO_GUARD"] = "1";

        using (var child = Process.Start(info))
        {
            Log("Monitor started PID " + child.Id);
            // Even a failed Wi-Fi update writes status.txt. Only silence counts.
            var last = File.GetLastWriteTimeUtc(Status);
            int idle = 0;
            while (!child.WaitForExit(10000))
            {
                var stamp = File.GetLastWriteTimeUtc(Status);
                idle = stamp == last ? idle + 1 : 0;
                last = stamp;
                if (idle < 18) continue;

                Log("No status update for three minutes. Restarting monitor.");
                if (!child.HasExited) child.Kill();
                child.WaitForExit();
                break;
            }
            Log("Monitor exit " + child.ExitCode);
            return child.ExitCode;
        }
    }

    [STAThread]
    private static void Main()
    {
        bool first;
        using (var mutex = new Mutex(true, @"Local\PicoDashboardGuard", out first))
        {
            if (!first) return;
            int failures = 0;
            while (true)
            {
                var elapsed = Stopwatch.StartNew();
                try
                {
                    int code = RunMonitor();
                    if (code == TrayExit || code == AlreadyRunning) return;
                }
                catch (Exception error)
                {
                    Log(error.GetType().Name);
                }
                if (elapsed.Elapsed.TotalMinutes >= 5) failures = 0;
                if (++failures >= 6)
                {
                    Log("Repeated failures. Relaunch Pico Usage to retry.");
                    return;
                }
                Thread.Sleep(5000 * failures);
            }
        }
    }
}
