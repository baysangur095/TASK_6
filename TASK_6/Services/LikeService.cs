namespace TASK_6.Services;

public class LikeService
{
    public int GenerateLikes(double amount, Random random)
    {
        int count = (int)Math.Floor(amount);

        double fraction = amount - count;

        if (random.NextDouble() < fraction)
        {
            count++;
        }

        return count;
    }
}