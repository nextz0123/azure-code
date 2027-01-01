// Called by Inno before it deletes or copies any files, including silent updates.
using System;
using System.Diagnostics;
using System.IO;
using System.Threading;
using System.ComponentModel;

internal static class PrepareUpdate
{
    static readonly string[] Targets = {
        @"electron\electron.exe", @"desktop-pkg\resources\opencode-cli.exe",
        @"deps\tor\tor.exe", @"deps\tor\lyrebird.exe", @"deps\tor\conjure-client.exe",
        @"deps\warp\wireproxy.exe", @"deps\warp\wgcf.exe", @"deps\warp\usque.exe",
        @"deps\impersonate\curl-impersonate.exe"
    };

    static bool Running(string file, bool force)
    {
        bool found = false;
        foreach (Process app in Process.GetProcessesByName(Path.GetFileNameWithoutExtension(file)))
        using (app)
        {
            try
            {
                // Hold the process handle through the check and shutdown, and never
                // match by name alone (many unrelated applications use Electron).
                if (app.Handle == IntPtr.Zero || app.HasExited ||
                    !String.Equals(app.MainModule.FileName, file, StringComparison.OrdinalIgnoreCase)) continue;
                found = true;
                if (force) app.Kill();
                else if (app.MainWindowHandle != IntPtr.Zero) app.CloseMainWindow();
            }
            catch (InvalidOperationException) { /* Already exited. */ }
            catch (Win32Exception) { /* An inaccessible process is never targeted. Check the file below. */ }
        }
        return found;
    }

    static bool Released(string file)
    {
        if (!File.Exists(file)) return true;
        try
        {
            using (File.Open(file, FileMode.Open, FileAccess.ReadWrite, FileShare.None)) return true;
        }
        catch (IOException) { return false; }
        catch (UnauthorizedAccessException) { return false; }
    }

    static int Main(string[] args)
    {
        if (args.Length != 1 || !Path.IsPathRooted(args[0])) return 2;
        var root = Path.GetFullPath(args[0]);
        var files = Array.ConvertAll(Targets, name => Path.Combine(root, name));
        // Let Electron save its state and stop its service before handling stragglers.
        if (Running(files[0], false))
            for (int i = 0; i < 40 && !Released(files[0]); i++) Thread.Sleep(250);

        for (int i = 0; i < 60; i++)
        {
            bool busy = false;
            foreach (var file in files)
                if (File.Exists(file) && (Running(file, true) || !Released(file))) busy = true;
            if (!busy) return 0;
            Thread.Sleep(250);
        }
        return 1;
    }
}
