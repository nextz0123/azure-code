// The WPF window collects interactive choices. Inno Setup remains the sole
// installation engine, including all unattended updates, rollback and uninstall.
using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Text;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Markup;
using System.Windows.Media;
using System.Windows.Media.Animation;
using System.Windows.Threading;
using Microsoft.Win32;
using Forms = System.Windows.Forms;

[assembly: AssemblyTitle("Azure Code Setup")]
[assembly: AssemblyProduct("Azure Code")]
[assembly: AssemblyCompany("nextz0123")]

internal sealed class Setup
{
    enum Phase { Options, Installing, Complete }
    Phase phase;
    readonly string folder = Path.Combine(Path.GetTempPath(), "AzureCode-" + Guid.NewGuid().ToString("N"));
    readonly string version = Assembly.GetExecutingAssembly().GetName().Version.ToString(3);
    readonly DispatcherTimer timer = new DispatcherTimer { Interval = TimeSpan.FromMilliseconds(350) };
    Window window;
    WaterScene waterMeter;
    string destination;
    StreamReader log;

    T Get<T>(string name) where T : class { return (T)window.FindName(name); }
    Button Button(string name) { return Get<Button>(name); }
    TextBlock Text(string name) { return Get<TextBlock>(name); }
    string Local(string name) { return Path.Combine(folder, name); }

    static Stream Resource(string name)
    {
        return Assembly.GetExecutingAssembly().GetManifestResourceStream(name);
    }

    void Extract(string name)
    {
        using (var stream = Resource(name))
        using (var output = new FileStream(Local(name), FileMode.CreateNew, FileAccess.Write, FileShare.None))
            stream.CopyTo(output);
    }

    int RunEngine(string arguments)
    {
        string engine = Local("AzureCode-Inno.exe");
        if (!File.Exists(engine))
        {
            try { Extract("AzureCode-Inno.exe"); }
            catch { File.Delete(engine); throw; }
        }
        using (var process = Process.Start(new ProcessStartInfo(engine, arguments) { UseShellExecute = false }))
        {
            process.WaitForExit();
            return process.ExitCode;
        }
    }

    // Quote each argument for the Windows command line, including trailing slashes.
    static string Quote(string value)
    {
        var result = new StringBuilder("\"");
        int slashes = 0;
        foreach (char c in value)
        {
            if (c == '\\') { slashes++; continue; }
            result.Append('\\', c == '"' ? slashes * 2 + 1 : slashes);
            result.Append(c);
            slashes = 0;
        }
        return result.Append('\\', slashes * 2).Append('"').ToString();
    }

    [STAThread]
    static int Main(string[] args)
    {
        var setup = new Setup();
        try
        {
            Directory.CreateDirectory(setup.folder);
            if (args.Length != 0) return setup.RunEngine(String.Join(" ", Array.ConvertAll(args, Quote)));
            setup.LoadWindow();
            setup.window.ShowDialog();
            return setup.phase == Phase.Complete ? 0 : 2;
        }
        catch (Exception ex)
        {
            if (args.Length == 0) MessageBox.Show(ex.Message, "Azure Code", MessageBoxButton.OK, MessageBoxImage.Error);
            else Console.Error.WriteLine(ex.Message);
            return 1;
        }
        finally
        {
            // Only our four temporary files; never recursively delete a chosen destination.
            foreach (string file in new [] { "AzureCode-Inno.exe", "Silkscreen-Regular.ttf", "OFL.txt", "setup.log" })
            {
                try { File.Delete(setup.Local(file)); } catch (IOException) { }
                catch (UnauthorizedAccessException) { }
            }
            try { Directory.Delete(setup.folder); } catch (IOException) { }
            catch (UnauthorizedAccessException) { }
        }
    }

    void LoadWindow()
    {
        Extract("Silkscreen-Regular.ttf");
        Extract("OFL.txt");
        using (var stream = Resource("Setup.xaml")) window = (Window)XamlReader.Load(stream);
        Get<Grid>("WaterBackground").Children.Insert(0, new WaterScene(WaterScene.SceneKind.Background));
        Get<Grid>("WaterPanelHost").Children.Insert(0, new WaterScene(WaterScene.SceneKind.Panel));
        waterMeter = new WaterScene(WaterScene.SceneKind.Meter);
        Get<Grid>("WaterMeterHost").Children.Add(waterMeter);
        window.Resources["Pixel"] = new FontFamily(new Uri(folder + Path.DirectorySeparatorChar), "./#Silkscreen");
        var area = SystemParameters.WorkArea;
        double scale = Math.Min(1, Math.Min(area.Width / window.Width, area.Height / window.Height));
        window.Width *= scale;
        window.Height *= scale;
        Text("Version").Text = "Windows x64   ·   v" + version;
        const string key = @"HKEY_CURRENT_USER\Software\Microsoft\Windows\CurrentVersion\Uninstall\{D306FF62-88CA-467D-B591-98CE681E8F75}_is1";
        var installed = Registry.GetValue(key, "InstallLocation", null) as string;
        SetPath(String.IsNullOrWhiteSpace(installed)
            ? Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Programs", "Azure Code")
            : installed.TrimEnd('\\'));
        if (File.Exists(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory), "Azure Code.lnk")))
            Get<CheckBox>("Shortcut").IsChecked = true;

        Get<Border>("Titlebar").MouseLeftButtonDown += (sender, e) => { if (!e.Handled) window.DragMove(); };
        Button("MinButton").Click += (sender, e) => window.WindowState = WindowState.Minimized;
        Button("CloseButton").Click += (sender, e) => window.Close();
        window.Closing += (sender, e) => e.Cancel = phase == Phase.Installing;
        Button("Browse").Click += (sender, e) => Browse();
        Button("Primary").Click += (sender, e) => { if (phase == Phase.Complete) Launch(); else Install(); };
        timer.Tick += (sender, e) => ReadProgress();
        if (SystemParameters.ClientAreaAnimation)
        {
            var move = new TranslateTransform();
            Get<Image>("Logo").RenderTransform = move;
            var lift = new DoubleAnimation(0, -6, TimeSpan.FromSeconds(2.1))
                { AutoReverse = true, RepeatBehavior = RepeatBehavior.Forever, EasingFunction = new SineEase() };
            move.BeginAnimation(TranslateTransform.YProperty, lift);
        }
    }

    void SetPath(string path)
    {
        destination = path;
        Text("Destination").Text = path;
    }

    void Browse()
    {
        using (var picker = new Forms.FolderBrowserDialog())
        {
            picker.Description = "Escolha a pasta para o Azure Code. O programa terá uma pasta própria.";
            picker.SelectedPath = destination;
            if (picker.ShowDialog() != Forms.DialogResult.OK) return;
            var selected = picker.SelectedPath;
            SetPath(String.Equals(Path.GetFileName(selected), "Azure Code", StringComparison.OrdinalIgnoreCase)
                ? selected : Path.Combine(selected, "Azure Code"));
            Text("ErrorMessage").Text = "";
        }
    }

    void ShowProgress(int percent)
    {
        waterMeter.Progress = percent / 100.0;
        Text("Percent").Text = percent + "%";
        Text("Phase").Text = percent == 100 ? "Instalação concluída" : percent >= 98 ? "Finalizando" :
            percent == 0 ? "Preparando arquivos" : "Copiando arquivos";
    }

    void ReadProgress()
    {
        try
        {
            if (log == null)
                log = new StreamReader(new FileStream(Local("setup.log"), FileMode.Open, FileAccess.Read, FileShare.ReadWrite));
            string line;
            const string tag = "AzureProgress=";
            while ((line = log.ReadLine()) != null)
            {
                int index = line.LastIndexOf(tag, StringComparison.Ordinal);
                int percent;
                if (index >= 0 && Int32.TryParse(line.Substring(index + tag.Length), out percent))
                    ShowProgress(Math.Max(0, Math.Min(99, percent)));
            }
        }
        catch (IOException) { /* Inno may not have opened the UTF-8 log yet. */ }
    }

    async void Install()
    {
        if (phase != Phase.Options) return;
        phase = Phase.Installing;
        Text("Heading").Text = "Instalando";
        Text("Subtitle").Text = "Aguarde enquanto os arquivos são copiados para o seu computador.";
        Text("ErrorMessage").Text = "";
        Get<StackPanel>("Options").Visibility = Visibility.Collapsed;
        Get<Border>("ProgressCard").Visibility = Visibility.Visible;
        Button("Primary").Visibility = Visibility.Hidden;
        Button("Cancel").Visibility = Visibility.Hidden;
        Button("CloseButton").IsEnabled = false;
        ShowProgress(0);
        string arguments = "/CURRENTUSER /VERYSILENT /NORESTART /AZUREUI=1 /DIR=" + Quote(destination)
            + " /LOG=" + Quote(Local("setup.log"))
            + (Get<CheckBox>("Shortcut").IsChecked == true ? " /TASKS=desktopicon" : " /TASKS=\"\"");
        timer.Start();
        try
        {
            int code = await System.Threading.Tasks.Task.Run(() => RunEngine(arguments));
            if (code != 0) throw new InvalidOperationException("Código do instalador " + code + ".");
            phase = Phase.Complete;
            Text("Heading").Text = "Tudo pronto";
            Text("Subtitle").Text = "O Azure Code já está instalado e disponível no menu Iniciar.";
            ShowProgress(100);
            Button("Primary").Content = "Abrir  >";
            Button("Cancel").Content = "Fechar";
        }
        catch (Exception ex)
        {
            phase = Phase.Options;
            Text("Heading").Text = "Instalar";
            Text("Subtitle").Text = "Confira a pasta de destino e tente novamente.";
            Text("ErrorMessage").Text = "A instalação não foi concluída. " + ex.Message;
            Get<StackPanel>("Options").Visibility = Visibility.Visible;
            Get<Border>("ProgressCard").Visibility = Visibility.Collapsed;
        }
        finally
        {
            timer.Stop();
            if (log != null) { log.Dispose(); log = null; }
            Button("Primary").Visibility = Visibility.Visible;
            Button("Cancel").Visibility = Visibility.Visible;
            Button("CloseButton").IsEnabled = true;
        }
    }

    void Launch()
    {
        try
        {
            Process.Start(new ProcessStartInfo(Path.Combine(destination, "shortcuts", "LarpCode.vbs"))
                { WorkingDirectory = destination, UseShellExecute = true });
            window.Close();
        }
        catch (Exception ex) { Text("ErrorMessage").Text = ex.Message; }
    }
}
