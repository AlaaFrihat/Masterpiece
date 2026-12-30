namespace AgrismartMVC.Services;

/// <summary>
/// Limits password guessing. An attempt is counted before the password is checked, so many requests sent
/// at once cannot slip past the limit. Counts live in memory: they reset on restart and are per server.
/// </summary>
public class LoginGuard
{
    private const int PerAccount = 5;   // same address, same account
    private const int PerAddress = 30;  // same address, any account
    private static readonly TimeSpan Window = TimeSpan.FromMinutes(15);

    private readonly Dictionary<string, (int Count, DateTime Ends)> _attempts = new();

    private static (string Key, int Limit)[] Keys(string address, string account) =>
        [($"{address}|{account.Trim().ToLowerInvariant()}", PerAccount), (address, PerAddress)];

    /// <summary>Counts an attempt. Returns how long to wait when the limit is reached, otherwise null.</summary>
    public TimeSpan? Enter(string address, string account)
    {
        var now = DateTime.UtcNow;
        lock (_attempts)
        {
            if (_attempts.Count > 10000)
                foreach (var old in _attempts.Where(a => a.Value.Ends <= now).Select(a => a.Key).ToList())
                    _attempts.Remove(old);

            var keys = Keys(address, account);
            foreach (var (key, limit) in keys)
                if (_attempts.TryGetValue(key, out var a) && a.Ends > now && a.Count >= limit)
                    return a.Ends - now;
            foreach (var (key, _) in keys)
                _attempts[key] = _attempts.TryGetValue(key, out var a) && a.Ends > now
                    ? (a.Count + 1, a.Ends)
                    : (1, now + Window);
            return null;
        }
    }

    /// <summary>The password was right: forget this account's attempts and give the address its attempt back.</summary>
    public void Succeeded(string address, string account)
    {
        lock (_attempts)
        {
            _attempts.Remove(Keys(address, account)[0].Key);
            if (_attempts.TryGetValue(address, out var a)) _attempts[address] = (Math.Max(0, a.Count - 1), a.Ends);
        }
    }
}
