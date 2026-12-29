namespace TASK_6.DTOs;

public class MoviePageDto
{
    public int Page { get; set; }
    public int PageSize { get; set; }
    public List<MovieResponseDto> Movies { get; set; } = new();
}