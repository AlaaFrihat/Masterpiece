using Microsoft.EntityFrameworkCore;
namespace AgrismartMVC.Models;

[Index(nameof(Kind),nameof(Target), IsUnique=true)]
public class Review
{
    public long Id {get;set;}
    public required string Kind {get;set;}
    public long Target {get;set;}
    public long UserId {get;set;}
    public long StoreId {get;set;}
    public long? ProductId {get;set;}
    public required string Label {get;set;}
    public int Rating {get;set;}
    public string Comment {get;set;} = "";
    public string Photos {get;set;} = "[]";
    public string? Reply {get;set;}
    public string? HiddenReason {get;set;}
    public DateTime Updated {get;set;}
}

public class SupportTicket
{
    public long Id {get;set;}
    public long? MerchantUserId {get;set;}
    public byte[]? Attachment {get;set;}
    public string? Extension {get;set;}
    public long? ReviewId {get;set;}
    public string Sender {get;set;} = "";
    public string Email {get;set;} = "";
    public string Subject {get;set;} = "";
    public string Message {get;set;} = "";
    public bool Closed {get;set;}
    public DateTime Created {get;set;} = DateTime.UtcNow;
}
