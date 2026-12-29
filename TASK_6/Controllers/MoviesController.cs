using Microsoft.AspNetCore.Mvc;
using TASK_6.DTOs;
using TASK_6.Services;

namespace TASK_6.Controllers;

[ApiController]
[Route("api/movies")]
public class MoviesController : ControllerBase
{
    private readonly MovieService _movieService;
    private readonly SeedService _seedService;
    private readonly LocaleService _localeService;

    public MoviesController(
        MovieService movieService,
        SeedService seedService,
        LocaleService localeService)
    {
        _movieService = movieService;
        _seedService = seedService;
        _localeService = localeService;
    }

    [HttpGet]
    public IActionResult GetMovies(
        [FromQuery] MovieRequestDto request)
    {
        if (!_localeService.IsSupported(request.Locale))
        {
            return BadRequest("Unsupported locale.");
        }

        return Ok(_movieService.GeneratePage(request));
    }

    [HttpGet("seed")]
    public IActionResult GetRandomSeed()
    {
        return Ok(new
        {
            seed = _seedService.GenerateRandomSeed()
        });
    }

    [HttpGet("locales")]
    public IActionResult GetLocales()
    {
        return Ok(_localeService.GetAvailableLocales());
    }
}