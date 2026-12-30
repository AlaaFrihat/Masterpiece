using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace AgrismartMVC.Models;

[Table("Shipments")]
public class Shipment
{
    [Key,Column("shipment_id")] public long ShipmentId {get;set;}
    [Column("store_order_id")] public long StoreOrderId {get;set;}
    [Column("carrier"),MaxLength(120)] public string? Carrier {get;set;}
    [Column("tracking_number"),MaxLength(120)] public string? Reference {get;set;}
    [Column("shipment_status"),MaxLength(20)] public string Status {get;set;}="PENDING";
    [Column("shipped_at")] public DateTime? PickedUp {get;set;}
    [Column("delivered_at")] public DateTime? Delivered {get;set;}
    [Column("created_at")] public DateTime Created {get;set;}=DateTime.UtcNow;
    public DateTime? ReadyAt {get;set;}
    public DateTime? DueAt {get;set;}
    public DateTime? ClosedAt {get;set;}
    [MaxLength(500)] public string? Reason {get;set;}
    public bool Collected {get;set;}
    // Set by hand after the money was sent back in Stripe or PayPal. The site never refunds by itself.
    public DateTime? RefundedAt {get;set;}
    [MaxLength(120)] public string? RefundReference {get;set;}
}

public static class Fulfillment
{
    public static Shipment? Latest(this StoreOrderEntity part) =>
        part.Shipments.MaxBy(s=>s.ShipmentId);

    public static string Stage(this StoreOrderEntity part) => part.Latest() switch {
        {Status:"RETURNED"} => "RETURNED",
        {Status:"FAILED"} => "FAILED",
        {ReadyAt:not null} when part.FulfillmentStatus=="PACKING" => "READY",
        _=>part.FulfillmentStatus
    };

    // A nursery that is suspended or closed cannot open its orders, so the admin takes its place.
    public static bool Operates(this StoreEntity store) =>
        store is {StoreStatus:"ACTIVE",Merchant.ApprovalStatus:"APPROVED"};

    public static string Aggregate(IEnumerable<string> stages)
    {
        var active=stages.Where(s=>s!="CANCELLED").ToArray();
        if(active.Length==0) return "CANCELLED";
        if(active.All(s=>s=="DELIVERED")) return "COMPLETED";
        return active.Any(s=>s is "DELIVERED" or "RETURNED")?"PARTIALLY_FULFILLED":"PAID";
    }

    // Round the cumulative discount, so each share fits its subtotal and the shares add up exactly.
    public static IEnumerable<(long StoreId,decimal Subtotal,decimal Discount,List<T> Lines)> Split<T>(
        IEnumerable<T> lines,Func<T,long> seller,Func<T,decimal> amount,decimal discount)
    {
        var groups=lines.GroupBy(seller).ToArray();
        decimal total=groups.Sum(g=>g.Sum(amount)),running=0,allocated=0;
        if(discount<0 || discount>total)throw new ArgumentOutOfRangeException(nameof(discount));
        foreach(var group in groups){
            var subtotal=group.Sum(amount);
            running+=subtotal;
            var share=total==0?0:Math.Round(discount*running/total,2)-allocated;
            allocated+=share;
            yield return (group.Key,subtotal,share,group.ToList());
        }
    }

    // adminPrepares: the part belongs to the warehouse, or to a nursery that cannot act now.
    public static bool Allowed(string from,string to,bool admin,bool adminPrepares) =>
        (from,to) switch {
            ("NEW" or "ACCEPTED","PACKING") or ("PACKING","READY") => admin==adminPrepares,
            ("NEW" or "ACCEPTED" or "PACKING" or "READY","CANCELLED") => admin,
            ("READY","IN_TRANSIT" or "ASSIGN") or ("FAILED","IN_TRANSIT" or "ASSIGN") => admin,
            ("IN_TRANSIT","DELIVERED" or "FAILED" or "RETURNED") => admin,
            ("CANCELLED","REFUNDED") => admin,
            ("DELIVERED" or "FAILED","RETURNED") or ("DELIVERED","COLLECT") => admin,
            _=>false
        };
}