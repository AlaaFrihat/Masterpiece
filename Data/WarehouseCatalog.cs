using AgrismartMVC.Models;

namespace AgrismartMVC.Data;

internal static class WarehouseCatalog
{
    // One-time import of storefront-only entries. Reuse stock-manager.js defaults.
    internal static void Import(AgrismartDbContext db, StoreEntity warehouse,
        CategoryEntity plantCat, CategoryEntity potCat, CategoryEntity seedCat)
    {
        var existing=db.Products.Select(p=>p.ProductName).ToHashSet(StringComparer.OrdinalIgnoreCase);
        var entries=new (string Name,CategoryEntity Category,decimal Price,int Stock,string Image)[]{
            ("ZZ Plant", plantCat, 24.00m, 26, "https://lh3.googleusercontent.com/aida-public/AB6AXuDQO_VZuU8JeP2Bt1xnA4bChtzC7yJFh8-g_cK0cVQDv3-H7QefXz9cCfwX2gvehi_4N1C5eYlYVvjq9IsQsBWJeV2UsM15Im_LZLtZ1ylYGRD1fUGjS5DWtWRpW8pCHveLVayVWgI5K8K8QlbgEuXGiTQtpEb8sLqfIajY_eaxccJd2bCUTwRUgwhV9zHGdVMmUij5axqj-sVbff2qS-W5PBb_U_nHTES_5wpWHVg"),
            ("Lavender", plantCat, 15.00m, 35, "https://images.unsplash.com/photo-1499002238440-d264edd596ec?auto=format&fit=crop&w=720&q=85"),
            ("Spider Plant", plantCat, 15.00m, 20, "https://lh3.googleusercontent.com/aida-public/AB6AXuBdSaXdq9RUMt9Hk-R16fHUq_JLYN8QpvLlAYubwD-1e65fJ8hhKNSHcaSndOGVv_C9flReALihHWmtFi8shg2G8fz7KDZh4NC--e23Bbd3C7Icl85TmTQKmZA5aZ6WCykwXvHdzmmloi_9jfCI9c3B5lxx8bOM8pNHd9F3K1M9dsrCAq5IysVNbV9tXpbAl07R30uGsL7T2_SueDnoSFjvvSVwzYGSTQl2L2qpdJQ"),
            ("Orchid", plantCat, 27.00m, 18, "https://lh3.googleusercontent.com/aida-public/AB6AXuBySK5Q-oF3az7zbKOctwBcqlHimnN7_aiejXbUSkvZH71RwyHr-iR1F0E61Ize1nZ5vuQHvaI67D1kNIXO22voRaJz9Vf5hDW_Q0bNwuaKCyQxs-9FjhlJoEa6oH1aAiePePDt3nqu9Vmm49QIn6k19QXJisUvlWpMU27_Xu4OZkeYSSJDMMKkuptUZoa3jLXsYOQQXrrHjJkoLlcIo9ZKLSnBFdXvLY2fqg75vhY"),
            ("Hibiscus", plantCat, 35.00m, 12, "https://lh3.googleusercontent.com/aida-public/AB6AXuDt6Ds3hZS1nbn_CAeuo6HaVGhcvCN8NYxD5JczhpgkFQnuKLIf-supK78M-Kbx0wY7irtW0_Bx3EY16Hai9kDzuDzzwR_hHAsl8bPe53FFyuN3HdKfSMNPW7EbhJoXmzLvL79gFo51htpRshIEbLwM7O9rGIu2aAr3pKsmt9ybMU4lq4wggU2cn_Pi6a75SBhcRPWQQyUvjbJwX2EOUzkVvOAzVv_VtWn5qNMJjJ8"),
            ("Bamboo", plantCat, 22.00m, 25, "https://lh3.googleusercontent.com/aida-public/AB6AXuCnlJjXzGnyWV7y5yJpVvAZSJ4L61xIvEacM1kzT1V7i_3nyDERZqQHTTYzqt11w9XDr4TPZnif8TrHdISq6cFo6HFMmzv4g27XQPyut32kNHreAx5WZ290TsdazBBwet8MqxSDTbR1we84I7Gk-w7Z5-4a3fuACThpZOQAmWvi95L5cRjGrNYIACt7kq_s7_xXiO00r_qto6EIQ7JnOyyO0wKdadt-L4_hdmcveAk"),
            ("Succulent", plantCat, 12.00m, 40, "https://lh3.googleusercontent.com/aida-public/AB6AXuB4mzwnEvBxW3vyF1PqaAONl64aQcQ98wiUaQqC08u2QOyqzo9tAoX0oJqRAspXRxMIbURQ6CGrNS0d3RHp6qF6Jw3HqtxbMOdhS_t5QKrm4-oKF4w2wggkAXvO8SrNxEv3oC2wiv1jurdNqDrrIzdQxpZhxuYo4wuz0bTGoVk_ieV-d1UR-qtD_49kHtlX7bS2HatH5OpNgCKAs1KlDwVJOvoEb7kFyCC__HLeIyo"),
            ("Ficus", plantCat, 30.00m, 22, "https://lh3.googleusercontent.com/aida-public/AB6AXuBeLhNO2FVtqCFcAfWnakmoNM_QEZhXITZRiAbHoUYHT3LkCYsr5aUdO8-nqZ3VvnILKXxJmAADWxsl1i_-wdXXqC0tCr9shaSUt6xoAvKy-cTc6R51xG10azjyMmiEl4FKk9jI4XPX49WyMRt0e92puoE5bsETgJcAl_lspSAGWkYo22Bj_tB9hWd9d-WyN7LVqnto4SWJhgFG9U4GUimhyccxla5BXN5aSA3G2WQ"),
            ("Cherry Tomato Seeds", seedCat, 3.50m, 35, "/assets/logo-clean.png"),
            ("Sweet Basil Seeds", seedCat, 2.95m, 40, "/assets/logo-clean.png"),
            ("Sunflower Seeds", seedCat, 3.25m, 30, "/assets/logo-clean.png"),
            ("Sweet Pepper Seeds", seedCat, 4.00m, 10, "/assets/logo-clean.png"),
            ("Coriander Seeds", seedCat, 2.50m, 30, "/assets/logo-clean.png"),
            ("Zinnia Mix Seeds", seedCat, 3.75m, 10, "/assets/logo-clean.png"),
            ("Baby Spinach Seeds", seedCat, 3.00m, 10, "/assets/logo-clean.png"),
            ("Strawberry Seeds", seedCat, 4.50m, 20, "/assets/logo-clean.png"),
            ("Garden Mint Seeds", seedCat, 2.75m, 10, "/assets/logo-clean.png"),
            ("Marigold Seeds", seedCat, 3.00m, 20, "/assets/logo-clean.png"),
            ("Butterhead Lettuce Seeds", seedCat, 2.50m, 10, "/assets/logo-clean.png"),
            ("Dwarf Lemon Seeds", seedCat, 4.25m, 10, "/assets/logo-clean.png"),
            ("Damask Rose Seeds", seedCat, 4.50m, 15, "/assets/logo-clean.png"),
            ("Royal Black Iris Seeds", seedCat, 4.75m, 10, "/assets/logo-clean.png"),
            ("Golden Chamomile Seeds", seedCat, 3.25m, 25, "/assets/logo-clean.png"),
            ("Royal Petunia Mix Seeds", seedCat, 3.50m, 20, "/assets/logo-clean.png"),
            ("Sweet Bell Pepper Seeds", seedCat, 3.25m, 30, "/assets/logo-clean.png"),
            ("Crisp Garden Cucumber Seeds", seedCat, 2.95m, 25, "/assets/logo-clean.png"),
            ("Black Beauty Eggplant Seeds", seedCat, 3.50m, 20, "/assets/logo-clean.png"),
            ("Tender Baby Zucchini Seeds", seedCat, 3.00m, 25, "/assets/logo-clean.png"),
            ("Wild Mountain Thyme Seeds", seedCat, 3.25m, 35, "/assets/logo-clean.png"),
            ("Mediterranean Rosemary Seeds", seedCat, 3.50m, 30, "/assets/logo-clean.png"),
            ("Mountain Medicinal Sage Seeds", seedCat, 2.95m, 25, "/assets/logo-clean.png"),
            ("Italian Flat-Leaf Parsley Seeds", seedCat, 2.50m, 40, "/assets/logo-clean.png"),
            ("Sweet Cantaloupe Melon Seeds", seedCat, 3.95m, 20, "/assets/logo-clean.png"),
            ("Crimson Sweet Watermelon Seeds", seedCat, 3.75m, 25, "/assets/logo-clean.png"),
            ("Golden Cape Gooseberry Seeds", seedCat, 4.25m, 15, "/assets/logo-clean.png"),
            ("Tropical Passion Fruit Seeds", seedCat, 4.75m, 18, "/assets/logo-clean.png"),
            ("Ceramic Planter", potCat, 24.50m, 10, "https://images.unsplash.com/photo-1599067900192-1e0ecf2ce134?auto=format&fit=crop&w=1000&q=85"),
            ("Green Plastic Planter", potCat, 12.00m, 10, "https://images.unsplash.com/photo-1545239705-1564e58b9e4a?auto=format&fit=crop&w=1000&q=85"),
            ("Metal Plant Stand", potCat, 39.00m, 10, "https://images.unsplash.com/photo-1696926040621-1770c18cdfab?auto=format&fit=crop&w=1000&q=85"),
            ("Plant Care Tool Set", potCat, 8.50m, 10, "https://images.unsplash.com/photo-1559059961-dd5b124d1dc5?auto=format&fit=crop&w=1000&q=85"),
            ("Classic Terracotta Pot", potCat, 18.00m, 10, "https://images.unsplash.com/photo-1773736620892-52694acc18b0?auto=format&fit=crop&w=1000&q=85"),
            ("Wooden Plant Stand", potCat, 32.00m, 10, "https://images.unsplash.com/photo-1714507767653-bacd7af67d15?auto=format&fit=crop&w=1000&q=85"),
            ("Modern Ceramic Cachepot", potCat, 29.00m, 10, "https://images.unsplash.com/photo-1776801849397-61a9bc9d5c56?auto=format&fit=crop&w=1000&q=85"),
            ("Garden Bloom Terracotta Pot", potCat, 21.00m, 10, "https://images.unsplash.com/photo-1777576968636-efa4ed929c9a?auto=format&fit=crop&w=1000&q=85"),
            ("White Ceramic Planter", potCat, 9.50m, 10, "https://images.unsplash.com/photo-1563751900017-50bc0a4db390?auto=format&fit=crop&w=1000&q=85"),
            ("White Tabletop Planter", potCat, 34.00m, 10, "https://images.unsplash.com/photo-1714507767656-2fb307e1b03d?auto=format&fit=crop&w=1000&q=85"),
            ("Garden Care Kit", potCat, 16.00m, 10, "https://images.unsplash.com/photo-1783149173467-74e30fc23434?auto=format&fit=crop&w=1000&q=85"),
            ("Patterned Ceramic Planter", potCat, 13.50m, 10, "https://images.unsplash.com/photo-1517024785852-498ab0c02de5?auto=format&fit=crop&w=1000&q=85"),
            ("Organic Plant Food Concentrate", seedCat, 10.5m, 22, "/assets/fertilizers/organic-plant-food.svg"),
            ("Balanced Indoor Plant Fertilizer", seedCat, 8.75m, 18, "/assets/fertilizers/indoor-balanced-feed.svg"),
            ("Seaweed Plant Tonic", seedCat, 12.5m, 15, "/assets/fertilizers/seaweed-tonic.svg"),
            ("Cactus & Succulent Feed", seedCat, 7.5m, 20, "/assets/fertilizers/cactus-feed.svg"),
            ("Slow-Release Plant Food Pellets", seedCat, 9.25m, 25, "/assets/fertilizers/slow-release-pellets.svg"),
            ("Orchid Bloom Fertilizer", seedCat, 8.5m, 16, "/assets/fertilizers/orchid-bloom-feed.svg"),
            ("Tomato & Vegetable Fertilizer", seedCat, 11.75m, 18, "/assets/fertilizers/tomato-vegetable-feed.svg"),
            ("Root Growth Starter", seedCat, 9.75m, 20, "/assets/fertilizers/root-growth-starter.svg"),
            ("Premium Worm Castings", seedCat, 13.5m, 14, "/assets/fertilizers/worm-castings.svg"),
            ("Citrus Plant Fertilizer", seedCat, 10.25m, 15, "/assets/fertilizers/citrus-plant-feed.svg"),
        };
        foreach(var item in entries)
        {
            if(!existing.Add(item.Name)) continue;
            db.Products.Add(new ProductEntity {
                StoreId=warehouse.StoreId,CategoryId=item.Category.CategoryId,ProductName=item.Name,
                RetailPrice=item.Price,ImageUrl=item.Image,
                Inventory=new InventoryEntity{QuantityOnHand=item.Stock}
            });
        }
        db.SaveChanges();
    }
}
