using System.Buffers.Binary;
using System.Security.Cryptography;
using System.Text;

namespace TASK_6.Services;

public class SeedService
{
    public long GenerateRandomSeed()
    {
        byte[] bytes = RandomNumberGenerator.GetBytes(6);

        long seed = 0;

        foreach (byte value in bytes)
        {
            seed = (seed << 8) | value;
        }

        return seed;
    }

    public byte[] DeriveSeed(
        long seed, int page, int index, string category)
    {
        string input = FormattableString.Invariant(
            $"{seed}:{page}:{index}:{category}");

        return SHA256.HashData(
            Encoding.UTF8.GetBytes(input));
    }

    public Random CreateRandom(
        long seed, int page, int index, string category)
    {
        byte[] hash = DeriveSeed(
            seed, page, index, category);

        int derivedSeed =
            BinaryPrimitives.ReadInt32LittleEndian(hash);

        return new Random(derivedSeed);
    }
}