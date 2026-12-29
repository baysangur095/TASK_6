using TASK_6.Models;

namespace TASK_6.Services;

public class TrailerService
{
    private readonly string[] _videos;
    private readonly string[] _audio;

    private readonly string[] _filters =
    {
        "none",
        "sepia(0.6)",
        "contrast(1.3)",
        "saturate(1.5)",
        "grayscale(0.8)",
        "brightness(0.8)"
    };

    private readonly string[] _transitions =
    {
        "fade", "zoom", "slide"
    };

    private readonly string[] _animations =
    {
        "fade-in", "zoom-in", "slide-up"
    };

    public TrailerService(IWebHostEnvironment environment)
    {
        _videos = GetAssets(
            environment.WebRootPath, "videos", "*.mp4");

        _audio = GetAssets(
            environment.WebRootPath, "audio", "*.mp3");
    }

    private static string[] GetAssets(
        string root, string folder, string pattern)
    {
        string path = Path.Combine(root, folder);

        if (!Directory.Exists(path))
            return Array.Empty<string>();

        return Directory.GetFiles(path, pattern)
            .Select(file => $"/{folder}/{Path.GetFileName(file)}")
            .OrderBy(file => file, StringComparer.Ordinal)
            .ToArray();
    }

    private static string Pick(
        string[] items, Random random)
    {
        return items.Length == 0
            ? string.Empty
            : items[random.Next(items.Length)];
    }

    public Trailer GenerateTrailer(
        string title, LocaleData locale, Random random)
    {
        var trailer = new Trailer
        {
            Title = title,
            AudioUrl = Pick(_audio, random)
        };

        trailer.Scenes.Add(
            CreateTextScene(title, random));

        for (int i = 0; i < 2; i++)
        {
            trailer.Scenes.Add(
                CreateVideoScene(random));
        }

        string text = locale.TrailerTexts[
            random.Next(locale.TrailerTexts.Count)];

        trailer.Scenes.Add(
            CreateTextScene(text, random));

        trailer.Scenes.Add(
            CreateVideoScene(random));

        trailer.Scenes.Add(
            CreateTextScene(title, random));

        return trailer;
    }

    private TrailerScene CreateTextScene(
        string text, Random random)
    {
        return new TrailerScene
        {
            Type = "text",
            Text = text,
            Duration = 1,
            Animation = Pick(_animations, random),
            Transition = Pick(_transitions, random)
        };
    }

    private TrailerScene CreateVideoScene(Random random)
    {
        return new TrailerScene
        {
            Type = "video",
            VideoUrl = Pick(_videos, random),
            Duration = 2,
            PlaybackRate = 0.8 + random.NextDouble() * 0.5,
            Scale = 1 + random.NextDouble() * 0.2,
            Filter = Pick(_filters, random),
            Transition = Pick(_transitions, random)
        };
    }
}