namespace TASK_6.Models;

public class LocaleData
{
    public string Locale { get; set; } = string.Empty;

    public List<string> TitlePrefixes { get; set; } = new();

    public List<string> TitleNouns { get; set; } = new();

    public List<string> Genres { get; set; } = new();

    public List<string> Reviews { get; set; } = new();

    public List<string> TrailerTexts { get; set; } = new();
}