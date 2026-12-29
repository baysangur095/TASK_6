using Microsoft.AspNetCore.Mvc.ViewEngines;

namespace TASK_6.Models;

public class Movie
{
    public long Index { get; set; }
    public string Title { get; set; } = string.Empty;
    public List<string> Actors { get; set; } = new();
    public int Year { get; set; }
    public string Genre { get; set; } = string.Empty;
    public int Likes { get; set; }
    public List<Review> Reviews { get; set; } = new();
    public Trailer Trailer { get; set; } = new();
}
