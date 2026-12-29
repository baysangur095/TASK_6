namespace TASK_6.Models;

public class Trailer
{
    public string Title { get; set; } = string.Empty;
    public string PosterUrl { get; set; } = string.Empty;
    public List<TrailerScene> Scenes { get; set; } = new();
    public string AudioUrl { get; set; } = string.Empty;
}