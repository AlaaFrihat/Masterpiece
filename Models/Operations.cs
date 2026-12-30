using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
namespace AgrismartMVC.Models;

[Table("OperationsHistory")]
public class OperationsRevision
{
    [Key, DatabaseGenerated(DatabaseGeneratedOption.None)] public int Revision {get;set;}
    public long Editor {get;set;}
    public DateTime SavedUtc {get;set;}
    public string Document {get;set;} = "";
}

public record RegionRate(string Region, decimal Fee, decimal? FreeFrom);
public record DeliveryCompany(string Name, bool Enabled, List<RegionRate> Rates);
public record CarrierOffer(string Name,decimal Fee);
public record StaffAccess(long UserId,string Access);
public record OrderQuote(int Revision, string Region, string Carrier, decimal Shipping, decimal Tax, decimal Total, decimal? FreeFrom);
public partial class Operations
{
    public static readonly Dictionary<string,string> Regions = new(){
        ["Amman"]="عمّان",["Irbid"]="إربد",["Zarqa"]="الزرقاء",["Ajloun"]="عجلون",
        ["Jerash"]="جرش",["Balqa"]="البلقاء",["Mafraq"]="المفرق",["Madaba"]="مادبا",
        ["Karak"]="الكرك",["Tafilah"]="الطفيلة",["Ma'an"]="معان",["Aqaba"]="العقبة"
    };
    public int Revision {get;set;}
    [Required,MaxLength(80)] public string Name {get;set;}="AgriSmart";
    [MaxLength(300)] public string Logo {get;set;}="/assets/logo.svg";
    [MaxLength(200)] public string Email {get;set;}="alaafrihat52@gmail.com";
    [MaxLength(35)] public string Phone {get;set;}="+962 77 613 5123";
    [MaxLength(300)] public string Address {get;set;}="";
    [MaxLength(100)] public string City {get;set;}="Amman";
    [MaxLength(400)] public string Pickup {get;set;}="";
    [Range(0,100000)] public int LowStock {get;set;}=5;
    [Range(0,100)] public decimal Commission {get;set;}
    [Range(0,100)] public decimal Tax {get;set;}
    [Range(35,1440)] public int TimeoutMinutes {get;set;}=35;
    public bool Cod {get;set;}=true;
    public bool Card {get;set;}=true;
    public bool PayPal {get;set;}=true;
    public bool AllowCancel {get;set;}=true;
    public bool AcceptApplications {get;set;}=true;
    public bool NotifyOrders {get;set;}=true;
    public bool NotifyStock {get;set;}=true;
    public bool NotifyRegistrations {get;set;}=true;
    public bool ShowJod {get;set;}
    [Range(0.0001,100)] public decimal JodPerUsd {get;set;}=0.709m;
    public List<StaffAccess> Team {get;set;}=[];
    public List<DeliveryCompany> Companies {get;set;}=[];

    public string Access(long id)=>Team.FirstOrDefault(x=>x.UserId==id)?.Access??"admin";
    // The active companies that cover the governorate, with the saved price, cheapest first.
    public CarrierOffer[] Offers(string region)=>(from c in Companies where c.Enabled
        from r in c.Rates where r.Region==region
        orderby r.Fee,c.Name select new CarrierOffer(c.Name,r.Fee)).ToArray();
    public string[] Carriers(string region)=>Offers(region).Select(c=>c.Name).ToArray();
    public OrderQuote? Quote(decimal net,string region)
    {
        if(!Regions.ContainsKey(region) || net<0) return null;
        var available=from c in Companies where c.Enabled
                      from r in c.Rates where r.Region==region
                      let fee=r.FreeFrom.HasValue && net>=r.FreeFrom.Value ? 0m : r.Fee
                      // When delivery is free for the customer, the store still pays the company: take the cheapest.
                      orderby fee,r.Fee,c.Name
                      select new {c.Name,fee,r.FreeFrom};
        var choice=available.FirstOrDefault();
        if(Companies.Count!=0 && choice==null) return null;
        var shipping=choice?.fee??0m;
        var tax=Round(net*Tax/100);
        return new(Revision,region,choice?.Name??"",shipping,tax,net+tax+shipping,choice?.FreeFrom);
    }
    public static decimal Round(decimal amount)=>Math.Round(amount,2,MidpointRounding.AwayFromZero);
    public static decimal Share(decimal charge,decimal before,decimal after,decimal basis)=>
        basis==0 ? 0 : Round(charge*after/basis)-Round(charge*before/basis);

    public string? ValidatePolicy()
    {
        if(string.IsNullOrWhiteSpace(City)||string.IsNullOrWhiteSpace(Name)||
           !System.Text.RegularExpressions.Regex.IsMatch(Logo,@"^/assets/[A-Za-z0-9_/-]+\.(svg|png|jpg|jpeg|webp)$") ||
           (Email.Length>0 && !new EmailAddressAttribute().IsValid(Email))) return "Check name, city, email and logo path.";
        if(Phone.Length>0 && !System.Text.RegularExpressions.Regex.IsMatch(Phone,@"^\+?[0-9 ()-]{6,34}$"))return "Check the phone number.";
        if(Commission!=Round(Commission)||Tax!=Round(Tax)) return "Use two decimals for percentages.";
        if(Companies.Count>50 || Companies.Any(c=>c is null || string.IsNullOrWhiteSpace(c.Name) ||
            c.Name.Length>120 || c.Name!=c.Name.Trim() || c.Rates==null || c.Rates.Count>Regions.Count ||
            (c.Enabled && c.Rates.Count==0) || c.Rates.Any(r=>r is null || !Regions.ContainsKey(r.Region) ||
                r.Fee is <0 or >100000 || r.Fee!=Round(r.Fee) || r.FreeFrom is <0 or >10000000 ||
                (r.FreeFrom.HasValue && r.FreeFrom!=Round(r.FreeFrom.Value))) ||
            c.Rates.Select(r=>r.Region).Distinct().Count()!=c.Rates.Count) ||
            Companies.Select(c=>c.Name).Distinct(StringComparer.OrdinalIgnoreCase).Count()!=Companies.Count)
            return "Check carrier names, coverage and prices.";
        if(Companies.Count>0 && !Companies.Any(c=>c.Enabled)) return "Enable at least one carrier.";
        if(Team.Any(t=>t is null || t.Access is not ("admin" or "dispatch" or "viewer")) ||
           Team.Select(t=>t.UserId).Distinct().Count()!=Team.Count) return "Invalid team permissions.";
        return null;
    }
}
