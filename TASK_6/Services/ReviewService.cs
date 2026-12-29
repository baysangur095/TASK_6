using Bogus;
using TASK_6.Models;

namespace TASK_6.Services;

public class ReviewService
{
    private readonly LikeService _likeService;

    public ReviewService(LikeService likeService)
    {
        _likeService = likeService;
    }

    public List<Review> GenerateReviews(
        double amount,
        Random countRandom,
        Random contentRandom,
        LocaleData locale)
    {
        int count = _likeService.GenerateLikes(
            amount, countRandom);

        var faker = new Faker(locale.Locale)
        {
            Random = new Randomizer(contentRandom.Next())
        };

        var reviews = new List<Review>();

        for (int i = 0; i < count; i++)
        {
            reviews.Add(new Review
            {
                Author = faker.Name.FullName(),
                Text = faker.PickRandom(locale.Reviews)
            });
        }

        return reviews;
    }
}