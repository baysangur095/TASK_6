using System.Text.Json;
using TASK_6.Models;

namespace TASK_6.Services;

public class LocaleService
{
    private readonly Dictionary<string, LocaleData> _locales = new();

    public LocaleService(IWebHostEnvironment environment)
    {
        string path = Path.Combine(
            environment.ContentRootPath, "Resources");

        foreach (string file in Directory.GetFiles(path, "*.json"))
        {
            string locale = Path.GetFileNameWithoutExtension(file);

            string json = File.ReadAllText(file);

            LocaleData? data =
                JsonSerializer.Deserialize<LocaleData>(
                    json,
                    new JsonSerializerOptions
                    {
                        PropertyNameCaseInsensitive = true
                    });

            if (data != null)
            {
                _locales[locale] = data;
            }
        }
    }

    public LocaleData GetLocale(string locale)
    {
        if (!_locales.TryGetValue(locale, out var data))
        {
            throw new ArgumentException("Unsupported locale.");
        }

        return data;
    }

    public bool IsSupported(string locale)
    {
        return _locales.ContainsKey(locale);
    }

    public List<string> GetAvailableLocales()
    {
        return _locales.Keys.OrderBy(x => x).ToList();
    }
}