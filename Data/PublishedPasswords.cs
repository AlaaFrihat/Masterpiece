namespace AgrismartMVC.Data;

/// <summary>
/// Hashes of the demo passwords that were shown on old login pages and are in the git history.
/// Anyone can know them, so they only work while developing and nobody may choose them again.
/// </summary>
public static class PublishedPasswords
{
    public const string Admin = "3eb3fe66b31e3b4d10fa70b5cad49c7112294af6ae4e476a1c405155d45aa121";
    public const string Merchant = "9946f05fee680fce966e41def648a94967505b624b40ace6ccf58c0688cca89e";
    public const string Customer = "588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16";

    public static bool Contains(string hash) =>
        new[] { Admin, Merchant, Customer }.Contains(hash, StringComparer.OrdinalIgnoreCase);
}
