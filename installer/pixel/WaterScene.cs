using System;
using System.Diagnostics;
using System.Windows;
using System.Windows.Media;

// Drawn at the wizard's design resolution and scaled with the rest of the UI.
internal sealed class WaterScene : FrameworkElement
{
    internal enum SceneKind { Background, Panel, Meter }

    readonly SceneKind kind;
    static readonly Stopwatch Clock = Stopwatch.StartNew();
    static readonly double Tau = Math.PI * 2;
    TimeSpan lastFrame = TimeSpan.MinValue;
    double progress;

    static Brush ColorBrush(string value)
    {
        var brush = new SolidColorBrush((Color)ColorConverter.ConvertFromString(value));
        brush.Freeze();
        return brush;
    }

    static Pen Line(string color, double width)
    {
        var pen = new Pen(ColorBrush(color), width);
        pen.Freeze();
        return pen;
    }

    static Brush Gradient(string a, string b, double x1, double y1, double x2, double y2)
    {
        var brush = new LinearGradientBrush((Color)ColorConverter.ConvertFromString(a),
            (Color)ColorConverter.ConvertFromString(b), new Point(x1, y1), new Point(x2, y2));
        brush.Freeze();
        return brush;
    }

    static readonly Brush Background = Gradient("#07131D", "#0B2637", 0, 0, .3, 1);
    static readonly Brush PanelBase = Gradient("#102B3B", "#08151F", 0, 0, .8, 1);
    static readonly Brush Shade = MakePanelShade();
    static readonly Brush RightShade = Gradient("#A100050A", "#7800050A", 0, 0, 1, 0);
    static readonly Brush Ray = MakeRay();
    static readonly Brush Glow = MakeGlow();
    static readonly Pen Wide = Line("#1F35ACDD", 5);
    static readonly Pen Surface = Line("#406ED8FF", 1.15);
    static readonly Pen Cross = Line("#2365D2F9", 1.1);
    static readonly Pen PanelWide = Line("#192ABEEB", 4);
    static readonly Pen PanelSurface = Line("#3693E8FF", 1);
    static readonly Pen PanelCross = Line("#1E68D8FF", 1.2);
    static readonly Pen BubbleLine = Line("#958DE9FF", 1);
    static readonly Brush BubbleLight = ColorBrush("#C0DFFAFF");
    static readonly Brush[] LakeColors = {
        ColorBrush("#164968"), ColorBrush("#267AA0"), ColorBrush("#329EC4"),
        ColorBrush("#19638D"), ColorBrush("#104367")
    };
    static readonly Brush MeterBase = ColorBrush("#142733");
    static readonly Brush MeterFill = MakeMeterFill();
    static readonly Brush Glint = ColorBrush("#AABEF5FF");

    static Brush MakeRay()
    {
        var b = new LinearGradientBrush();
        b.StartPoint = new Point(0, 0); b.EndPoint = new Point(1, 0);
        b.GradientStops.Add(new GradientStop(Colors.Transparent, 0));
        b.GradientStops.Add(new GradientStop((Color)ColorConverter.ConvertFromString("#2122A6E0"), .5));
        b.GradientStops.Add(new GradientStop(Colors.Transparent, 1));
        b.Freeze(); return b;
    }

    static Brush MakePanelShade()
    {
        var b = new LinearGradientBrush();
        b.StartPoint = new Point(0, 0); b.EndPoint = new Point(0, 1);
        b.GradientStops.Add(new GradientStop((Color)ColorConverter.ConvertFromString("#00050C13"), 0));
        b.GradientStops.Add(new GradientStop((Color)ColorConverter.ConvertFromString("#D6050C13"), .42));
        b.GradientStops.Add(new GradientStop((Color)ColorConverter.ConvertFromString("#E8050C13"), .78));
        b.GradientStops.Add(new GradientStop((Color)ColorConverter.ConvertFromString("#1A050C13"), 1));
        b.Freeze(); return b;
    }

    static Brush MakeGlow()
    {
        var b = new RadialGradientBrush();
        b.Center = new Point(.23, .95); b.GradientOrigin = b.Center;
        b.RadiusX = .65; b.RadiusY = .8;
        b.GradientStops.Add(new GradientStop((Color)ColorConverter.ConvertFromString("#601876A0"), 0));
        b.GradientStops.Add(new GradientStop(Colors.Transparent, 1));
        b.Freeze(); return b;
    }

    static Brush MakeMeterFill()
    {
        var b = new LinearGradientBrush();
        b.StartPoint = new Point(0, 0); b.EndPoint = new Point(0, 1);
        b.GradientStops.Add(new GradientStop((Color)ColorConverter.ConvertFromString("#69D8F6"), 0));
        b.GradientStops.Add(new GradientStop((Color)ColorConverter.ConvertFromString("#259BC9"), .35));
        b.GradientStops.Add(new GradientStop((Color)ColorConverter.ConvertFromString("#135880"), 1));
        b.Freeze(); return b;
    }

    internal WaterScene(SceneKind kind)
    {
        this.kind = kind;
        IsHitTestVisible = false;
        Loaded += OnLoaded;
        Unloaded += OnUnloaded;
    }

    internal double Progress
    {
        get { return progress; }
        set { progress = Math.Max(0, Math.Min(1, value)); InvalidateVisual(); }
    }

    void OnLoaded(object sender, RoutedEventArgs e)
    {
        if (SystemParameters.ClientAreaAnimation) CompositionTarget.Rendering += OnRendering;
        InvalidateVisual();
    }

    void OnUnloaded(object sender, RoutedEventArgs e)
    {
        CompositionTarget.Rendering -= OnRendering;
    }

    void OnRendering(object sender, EventArgs e)
    {
        var time = ((RenderingEventArgs)e).RenderingTime;
        if (lastFrame != TimeSpan.MinValue && time - lastFrame < TimeSpan.FromMilliseconds(33)) return;
        lastFrame = time;
        if (IsVisible) InvalidateVisual();
    }

    static StreamGeometry Path(Action<StreamGeometryContext> draw)
    {
        var geometry = new StreamGeometry();
        using (var ctx = geometry.Open()) draw(ctx);
        geometry.Freeze();
        return geometry;
    }

    protected override void OnRender(DrawingContext dc)
    {
        base.OnRender(dc);
        if (ActualWidth <= 0 || ActualHeight <= 0) return;
        double t = SystemParameters.ClientAreaAnimation ? (Clock.Elapsed.TotalSeconds % 4) / 4 * Tau : 0;
        if (kind == SceneKind.Background)
        {
            dc.PushTransform(new ScaleTransform(ActualWidth / 830, ActualHeight / 441));
            dc.PushClip(new RectangleGeometry(new Rect(0, 0, 830, 441)));
            dc.PushTransform(new TranslateTransform(0, -43));
            DrawBackground(dc, t);
            dc.Pop(); dc.Pop(); dc.Pop();
        }
        else if (kind == SceneKind.Panel)
        {
            dc.PushTransform(new ScaleTransform(ActualWidth / 274, ActualHeight / 387));
            dc.PushClip(new RectangleGeometry(new Rect(0, 0, 274, 387), 21, 21));
            dc.PushTransform(new TranslateTransform(-30, -70));
            DrawPanel(dc, t);
            dc.Pop(); dc.Pop(); dc.Pop();
        }
        else
        {
            dc.PushTransform(new ScaleTransform(ActualWidth / 424, ActualHeight / 49));
            DrawMeter(dc, t);
            dc.Pop();
        }
    }

    static void DrawBackground(DrawingContext dc, double t)
    {
        dc.DrawRectangle(Background, null, new Rect(0, 43, 830, 441));
        dc.DrawRectangle(Glow, null, new Rect(0, 43, 830, 441));
        for (int i = 0; i < 5; i++)
        {
            double x = -130 + i * 235 + 24 * Math.Sin(t + i);
            var ray = Path(delegate(StreamGeometryContext g) {
                g.BeginFigure(new Point(x, 43), true, true);
                g.LineTo(new Point(x + 80, 43), true, false);
                g.LineTo(new Point(x + 80 - .55 * 441, 484), true, false);
                g.LineTo(new Point(x - .55 * 441, 484), true, false);
            });
            dc.DrawGeometry(Ray, null, ray);
        }
        for (int i = 0; i < 30; i++)
        {
            int row = i;
            var line = Path(delegate(StreamGeometryContext g) {
                for (int x = 0; x <= 832; x += 4)
                {
                    double y = 41 + row * 16 + 12 * Math.Sin(x * .024 - t + row * .67)
                        + 5 * Math.Sin(x * .053 - t + row * .41) + (x - 415) * .095;
                    if (x == 0) g.BeginFigure(new Point(x, y), false, false);
                    else g.LineTo(new Point(x, y), true, false);
                }
            });
            dc.DrawGeometry(null, Wide, line);
            dc.DrawGeometry(null, Surface, line);
        }
        for (int i = 0; i < 20; i++)
        {
            int column = i;
            var line = Path(delegate(StreamGeometryContext g) {
                for (int y = 43; y <= 487; y += 4)
                {
                    double x = -220 + column * 70 + (y - 43) * .64 + 20 * Math.Sin(y * .029 - t + column * .76);
                    if (y == 43) g.BeginFigure(new Point(x, y), false, false);
                    else g.LineTo(new Point(x, y), true, false);
                }
            });
            dc.DrawGeometry(null, Cross, line);
        }
        dc.DrawRectangle(RightShade, null, new Rect(305, 43, 525, 441));
    }

    static void DrawPanel(DrawingContext dc, double t)
    {
        dc.DrawRectangle(PanelBase, null, new Rect(30, 70, 274, 387));
        for (int i = 0; i < 25; i++)
        {
            int row = i;
            var line = Path(delegate(StreamGeometryContext g) {
                for (int x = 28; x <= 308; x += 2)
                {
                    double y = 64 + row * 16 + 10 * Math.Sin(x * .038 + t + row * .81)
                        + 4 * Math.Sin(x * .083 - t + row * .49);
                    if (x == 28) g.BeginFigure(new Point(x, y), false, false);
                    else g.LineTo(new Point(x, y), true, false);
                }
            });
            dc.DrawGeometry(null, PanelWide, line);
            dc.DrawGeometry(null, PanelSurface, line);
        }
        for (int i = 0; i < 15; i++)
        {
            int column = i;
            var line = Path(delegate(StreamGeometryContext g) {
                for (int y = 68; y <= 464; y += 4)
                {
                    double x = -115 + column * 29 + (y - 68) * .48 + 12 * Math.Sin(y * .035 - t + column * .7);
                    if (y == 68) g.BeginFigure(new Point(x, y), false, false);
                    else g.LineTo(new Point(x, y), true, false);
                }
            });
            dc.DrawGeometry(null, PanelCross, line);
        }
        dc.DrawRectangle(Shade, null, new Rect(30, 110, 274, 280));
        double[] levels = { 390, 398, 407, 422, 439 };
        double[] amps = { 8, 9, 8, 7, 5 };
        double[] phases = { 0, 1.3, 2.1, 3.8, 4.7 };
        for (int i = 0; i < 5; i++)
        {
            int layer = i;
            var water = Path(delegate(StreamGeometryContext g) {
                g.BeginFigure(new Point(30, 460), true, true);
                for (int x = 28; x <= 308; x += 4)
                {
                    double y = levels[layer] + amps[layer] * Math.Sin(x * .022 + 2 * t + phases[layer])
                        + amps[layer] * .3 * Math.Sin(x * .047 - 2 * t + phases[layer]);
                    y = Math.Round(y / 4) * 4;
                    g.LineTo(new Point(x, y), true, false);
                    g.LineTo(new Point(x + 4, y), true, false);
                }
                g.LineTo(new Point(308, 460), true, false);
            });
            dc.DrawGeometry(LakeColors[i], null, water);
        }
        for (int i = 0; i < 17; i++)
        {
            double p = (t / Tau * 2 + i * .137) % 1;
            double x = 42 + (i * 53) % 244 + Math.Sin(p * Tau + i) * 4;
            double y = 453 - p * 72, r = 1.5 + (i % 3) * 1.2;
            dc.PushOpacity(Math.Sin(p * Math.PI) * .65);
            dc.DrawEllipse(null, BubbleLine, new Point(x, y), r, r);
            dc.DrawRectangle(BubbleLight, null, new Rect(x - r * .55, y - r * .65, Math.Max(1, r * .48), 1));
            dc.Pop();
        }
    }

    void DrawMeter(DrawingContext dc, double t)
    {
        var clip = new RectangleGeometry(new Rect(0, 0, 424, 49), 7, 7);
        dc.PushClip(clip);
        dc.DrawRectangle(MeterBase, null, new Rect(0, 0, 424, 49));
        double end = 424 * progress;
        if (end > 0)
        {
            var fill = Path(delegate(StreamGeometryContext g) {
                g.BeginFigure(new Point(0, 49), true, true);
                g.LineTo(new Point(0, 3), true, false);
                for (double x = 0; x < end; x += 2)
                    g.LineTo(new Point(x, 3 + 3 * Math.Sin(x * .065 + 2 * t)), true, false);
                g.LineTo(new Point(end, 3 + 3 * Math.Sin(end * .065 + 2 * t)), true, false);
                g.LineTo(new Point(end, 49), true, false);
            });
            dc.DrawGeometry(MeterFill, null, fill);
            dc.PushClip(fill);
            for (int i = 0; i < 8; i++)
            {
                double x = 8 + ((i * 47 + t / Tau * 35) % 408);
                dc.DrawRectangle(Glint, null, new Rect(x, 49 * (.48 + (i % 3) * .17), 3, 2));
            }
            dc.Pop();
        }
        dc.Pop();
    }
}
