using System.ComponentModel.DataAnnotations;

namespace TASK_6.DTOs;

public class MovieRequestDto
{
    [Required]
    public string Locale { get; set; } = "en_US";

    public long Seed { get; set; } = 42;

    [Range(0, 10)]
    public double Likes { get; set; } = 3.5;

    [Range(0, 10)]
    public double Reviews { get; set; } = 2.5;

    [Range(1, int.MaxValue)]
    public int Page { get; set; } = 1;
}