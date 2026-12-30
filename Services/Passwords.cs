using System.Security.Cryptography;
using System.Text;
using AgrismartMVC.Data;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;

namespace AgrismartMVC.Services;

/// <summary>
/// Password storage. New hashes are salted and slow (PBKDF2). Accounts made before this used plain SHA-256:
/// those still work once, and sign-in replaces them.
/// </summary>
public static class Passwords
{
    /// <summary>Cookie claim that ties a session to the password it was opened with.</summary>
    public const string StampClaim = "agrismart:stamp";

    private static readonly PasswordHasher<object> Hasher =
        new(Options.Create(new PasswordHasherOptions { IterationCount = 210_000 }));
    private static readonly object NoUser = new();
    private static readonly Lazy<string> Decoy = new(() => Hash(Guid.NewGuid().ToString()));

    private static string Sha256(string value) =>
        Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(value))).ToLowerInvariant();

    private static bool IsLegacy(string stored) => stored.Length == 64 && stored.All(char.IsAsciiHexDigit);

    public static string Hash(string password) => Hasher.HashPassword(NoUser, password);

    public static bool IsPublished(string password) => PublishedPasswords.Contains(Sha256(password));

    /// <summary>
    /// Checks a password. Upgrade is the hash to store instead of the current one, or null.
    /// A published demo password is never upgraded, so its known hash still identifies the account.
    /// </summary>
    public static (bool Ok, string? Upgrade) Verify(string? stored, string password)
    {
        // No such account: do the same work, so the answer time does not reveal which emails exist.
        if (stored == null)
        {
            Hasher.VerifyHashedPassword(NoUser, Decoy.Value, password);
            return (false, null);
        }
        if (IsLegacy(stored))
        {
            var ok = CryptographicOperations.FixedTimeEquals(
                Encoding.ASCII.GetBytes(stored.ToLowerInvariant()), Encoding.ASCII.GetBytes(Sha256(password)));
            return (ok, ok && !IsPublished(password) ? Hash(password) : null);
        }
        var result = Hasher.VerifyHashedPassword(NoUser, stored, password);
        return (result != PasswordVerificationResult.Failed,
            result == PasswordVerificationResult.SuccessRehashNeeded ? Hash(password) : null);
    }

    /// <summary>Changes whenever the stored password changes, which ends every session opened before.</summary>
    public static string Stamp(string stored) => Sha256("session:" + stored)[..32];
}
