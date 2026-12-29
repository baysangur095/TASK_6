namespace TASK_6.Models;

public class TrailerScene
{
    public string Type { get; set; } = string.Empty;
    public string? VideoUrl { get; set; }
    public string? Text { get; set; }
    public double Duration { get; set; }
    public double PlaybackRate { get; set; } = 1;
    public double Scale { get; set; } = 1;
    public string Filter { get; set; } = string.Empty;
    public string Transition { get; set; } = string.Empty;
    public string Animation { get; set; } = string.Empty;
}