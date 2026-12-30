using System.Text.Json;
using AgrismartMVC.Data;
using Microsoft.EntityFrameworkCore;
namespace AgrismartMVC.Models;

public partial class Operations
{
    public static async Task<Operations> Read(AgrismartDbContext db)
    {
        var row=await db.Set<OperationsRevision>().AsNoTracking().OrderByDescending(r=>r.Revision).FirstOrDefaultAsync();
        if(row!=null) return JsonSerializer.Deserialize<Operations>(row.Document) ?? throw new InvalidDataException();
        var store=await db.Stores.AsNoTracking().Where(s=>s.IsWarehouse).Select(s=>new{s.Address,s.City}).SingleOrDefaultAsync();
        return new(){Address=store?.Address??"",City=store?.City??"Amman"};
    }
}
