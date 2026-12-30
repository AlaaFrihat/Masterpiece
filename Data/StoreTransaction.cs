using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;

namespace AgrismartMVC.Data;

public static class StoreTransaction
{
    // These transactions read shared rows (stock, policy, order state) before writing them, so they take turns.
    // Do not use Serializable for this: it locks the whole catalog, and two orders at once deadlock.
    // Any new code that reads stock and then writes it must start here too.
    // The lock belongs to the transaction, so commit or rollback releases it.
    public static async Task<IDbContextTransaction> BeginExclusiveAsync(this AgrismartDbContext db)
    {
        var tx = await db.Database.BeginTransactionAsync();
        try
        {
            await db.Database.ExecuteSqlRawAsync("""
                DECLARE @result int;
                EXEC @result = sys.sp_getapplock @Resource = N'agrismart-store-write', @LockMode = 'Exclusive',
                    @LockOwner = 'Transaction', @LockTimeout = 15000;
                IF @result < 0 THROW 50001, 'The store is busy. Please try again.', 1;
                """);
            return tx;
        }
        catch
        {
            await tx.DisposeAsync();
            throw;
        }
    }
}
