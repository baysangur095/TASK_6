using Bogus;
using TASK_6.Models;
using TASK_6.DTOs;

namespace TASK_6.Services;

public class MovieService
{
    private const int PageSize = 20;

    private readonly SeedService _seedService;
    private readonly LikeService _likeService;
    private readonly ReviewService _reviewService;
    private readonly TrailerService _trailerService;
    private readonly LocaleService _localeService;

    public MovieService(
        SeedService seedService,
        LikeService likeService,
        ReviewService reviewService,
        TrailerService trailerService,
        LocaleService localeService)
    {
        _seedService = seedService;
        _likeService = likeService;
        _reviewService = reviewService;
        _trailerService = trailerService;
        _localeService = localeService;
    }

    public MoviePageDto GeneratePage(MovieRequestDto request)
    {
        LocaleData locale =
            _localeService.GetLocale(request.Locale);

        var movies = new List<MovieResponseDto>();

        for (int i = 0; i < PageSize; i++)
        {
            Movie movie = GenerateMovie(request, locale, i);

            movies.Add(MapToDto(movie));
        }

        return new MoviePageDto
        {
            Page = request.Page,
            PageSize = PageSize,
            Movies = movies
        };
    }

    private Movie GenerateMovie(
        MovieRequestDto request,
        LocaleData locale,
        int index)
    {
        var movieRandom = CreateRandom(
            request, index, "movie");

        var faker = new Faker(locale.Locale)
        {
            Random = new Randomizer(movieRandom.Next())
        };

        string title =
            faker.PickRandom(locale.TitlePrefixes) + " " +
            faker.PickRandom(locale.TitleNouns);

        var movie = new Movie
        {
            Index = ((long)request.Page - 1)
                * PageSize + index + 1,

            Title = title,

            Actors = GenerateActors(faker),

            Year = faker.Random.Int(1950, 2026),

            Genre = faker.PickRandom(locale.Genres),

            Likes = _likeService.GenerateLikes(
                request.Likes,
                CreateRandom(request, index, "likes")),

            Reviews = _reviewService.GenerateReviews(
                request.Reviews,
                CreateRandom(request, index, "review-count"),
                CreateRandom(request, index, "review-content"),
                locale),

            Trailer = _trailerService.GenerateTrailer(
                title,
                locale,
                CreateRandom(request, index, "trailer"))
        };

        return movie;
    }

    private Random CreateRandom(
        MovieRequestDto request,
        int index,
        string category)
    {
        return _seedService.CreateRandom(
            request.Seed,
            request.Page,
            index,
            $"{request.Locale}:{category}");
    }

    private static List<string> GenerateActors(Faker faker)
    {
        int count = faker.Random.Int(2, 4);

        var actors = new List<string>();

        for (int i = 0; i < count; i++)
        {
            actors.Add(faker.Name.FullName());
        }

        return actors;
    }

    private static MovieResponseDto MapToDto(Movie movie)
    {
        return new MovieResponseDto
        {
            Index = movie.Index,
            Title = movie.Title,
            Actors = movie.Actors,
            Year = movie.Year,
            Genre = movie.Genre,
            Likes = movie.Likes,
            Reviews = movie.Reviews,
            Trailer = movie.Trailer
        };
    }
}