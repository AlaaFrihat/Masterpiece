/*
  Sample customers, orders and reviews, so the figures and charts are not empty while you try the site.
  Remove everything with sample-data-remove.sql before you publish.

  Run:  sqlcmd -E -S localhost -d AgrismartDB -I -b -f 65001 -i database\sample-data-add.sql

  How to recognise it:  accounts sampleNN@sample.invalid (nobody can sign in with them),
                        order numbers that start with SMP-, review comments that start with [تجريبي].
  It does not change products, stock, settings or any existing account.
*/
SET NOCOUNT ON;
SET XACT_ABORT ON;

IF EXISTS (SELECT 1 FROM dbo.Users WHERE email LIKE N'sample%@sample.invalid')
    THROW 50010, 'The sample data is already there. Run sample-data-remove.sql first.', 1;
IF NOT EXISTS (SELECT 1 FROM dbo.Products p JOIN dbo.Stores s ON s.store_id=p.store_id WHERE s.IsWarehouse=0 AND p.product_status='ACTIVE')
   OR NOT EXISTS (SELECT 1 FROM dbo.Products p JOIN dbo.Stores s ON s.store_id=p.store_id WHERE s.IsWarehouse=1 AND p.product_status='ACTIVE')
    THROW 50011, 'Start the site once first, so that the shop has products.', 1;

BEGIN TRANSACTION;
DECLARE @now datetime2(0)=SYSUTCDATETIME();
DECLARE @commission decimal(5,2)=ISNULL((SELECT TOP(1) TRY_CONVERT(decimal(5,2),JSON_VALUE(Document,'$.Commission')) FROM dbo.OperationsHistory ORDER BY Revision DESC),0);

-- 1. Customers. The password hash is random, so there is no password for these accounts.
DECLARE @people TABLE(n int PRIMARY KEY,name nvarchar(80),city nvarchar(40),area nvarchar(80),id bigint);
INSERT @people(n,name,city,area) VALUES
 (1,N'ليان الخطيب',N'Amman',N'دابوق'),(2,N'عمر النسور',N'Amman',N'خلدا'),(3,N'رنا المصري',N'Irbid',N'الحي الشرقي'),
 (4,N'زيد القضاة',N'Amman',N'اللويبدة'),(5,N'سلمى حداد',N'Zarqa',N'الزرقاء الجديدة'),(6,N'يزن العبادي',N'Balqa',N'السلط'),
 (7,N'هبة الزعبي',N'Irbid',N'شارع الجامعة'),(8,N'طارق العمري',N'Amman',N'الجبيهة'),(9,N'نور الشوابكة',N'Madaba',N'وسط المدينة'),
 (10,N'فرح الطراونة',N'Karak',N'المرج'),(11,N'سيف البطاينة',N'Aqaba',N'المنطقة السكنية الثالثة'),(12,N'دانا عبيدات',N'Amman',N'عبدون'),
 (13,N'خالد الروسان',N'Jerash',N'سوف'),(14,N'ميس الحوراني',N'Zarqa',N'الرصيفة');
INSERT dbo.Users(email,password_hash,full_name,phone,account_status,created_at)
SELECT CONCAT(N'sample',FORMAT(n,'00'),N'@sample.invalid'),CONVERT(nvarchar(64),CRYPT_GEN_RANDOM(32),2),name,CONCAT(N'+962 79 000 00',FORMAT(n,'00')),N'ACTIVE',@now FROM @people;
UPDATE p SET id=u.user_id FROM @people p JOIN dbo.Users u ON u.email=CONCAT(N'sample',FORMAT(p.n,'00'),N'@sample.invalid');
INSERT dbo.UserRoles(user_id,role_id,assigned_at) SELECT p.id,r.role_id,@now FROM @people p CROSS JOIN dbo.Roles r WHERE r.role_name=N'CUSTOMER';

-- 2. Products to choose from. Lower places are chosen more often.
DECLARE @catalog TABLE(side bit,place int,id bigint,store bigint,name nvarchar(200),price decimal(12,2),PRIMARY KEY(side,place));
INSERT @catalog
SELECT s.IsWarehouse,ROW_NUMBER() OVER(PARTITION BY s.IsWarehouse ORDER BY CASE WHEN c.category_name LIKE N'%Plants%' THEN 0 WHEN c.category_name LIKE N'Pots%' THEN 1 ELSE 2 END,p.product_id),
       p.product_id,p.store_id,p.product_name,p.retail_price
FROM dbo.Products p JOIN dbo.Stores s ON s.store_id=p.store_id JOIN dbo.Categories c ON c.category_id=p.category_id
WHERE p.product_status='ACTIVE' AND s.store_status='ACTIVE'
  AND (s.IsWarehouse=1 OR s.store_id=(SELECT MIN(store_id) FROM dbo.Stores WHERE IsWarehouse=0 AND store_status='ACTIVE'));

-- 3. Orders: 7 still open, the rest over about a year with more of them recently. The hash gives the same data every time.
DECLARE @orders TABLE(n int PRIMARY KEY,person int,stage varchar(12),made datetime2(0),number nvarchar(40),id bigint);
WITH numbers AS (SELECT TOP(80) ROW_NUMBER() OVER(ORDER BY (SELECT NULL)) n FROM sys.all_objects),
     dice AS (SELECT n,CONVERT(int,SUBSTRING(HASHBYTES('SHA2_256',CONCAT('order',n)),1,3)) a,CONVERT(int,SUBSTRING(HASHBYTES('SHA2_256',CONCAT('order',n)),4,3)) b FROM numbers)
INSERT @orders(n,person,stage,made,number)
SELECT n,1+CONVERT(int,14*POWER((a%1000)/1000.0,1.5)),
       CASE WHEN n<=2 THEN 'NEW' WHEN n=3 THEN 'PACKING' WHEN n=4 THEN 'READY' WHEN n<=6 THEN 'IN_TRANSIT' WHEN n=7 THEN 'FAILED'
            WHEN n IN(23,58) THEN 'RETURNED' WHEN n IN(31,49,66) THEN 'CANCELLED' ELSE 'DELIVERED' END,
       DATEADD(MINUTE,-CONVERT(int,1440*CASE WHEN n<=7 THEN 0.1+n*0.4 ELSE 2.2+330*POWER((n-8)/72.0,1.6) END+b%400),@now),
       CONCAT(N'SMP-',1000+n)
FROM dice;

INSERT dbo.Orders(order_number,user_id,order_status,subtotal,discount_amount,shipping_amount,tax_amount,total_amount,
    ship_to_name_snapshot,ship_to_phone_snapshot,ship_to_address_snapshot,ship_to_city_snapshot,ship_to_country_snapshot,created_at,CheckoutMethod,DeliveryRegion,CustomerCancellation)
SELECT o.number,p.id,CASE o.stage WHEN 'DELIVERED' THEN N'COMPLETED' WHEN 'CANCELLED' THEN N'CANCELLED' WHEN 'RETURNED' THEN N'PARTIALLY_FULFILLED' ELSE N'PAID' END,
       0,0,0,0,0,p.name,CONCAT(N'+962 79 000 00',FORMAT(p.n,'00')),p.area,p.city,N'Jordan',o.made,N'COD',p.city,1
FROM @orders o JOIN @people p ON p.n=o.person;
UPDATE o SET id=d.order_id FROM @orders o JOIN dbo.Orders d ON d.order_number=o.number;

-- 4. Lines, then one part for each seller in the order.
DECLARE @lines TABLE(n int,side bit,place int,quantity int);
WITH picks AS (
    SELECT o.n,o.person,k.k,CONVERT(int,SUBSTRING(HASHBYTES('SHA2_256',CONCAT('line',o.n,'-',k.k)),1,3)) a,
           CONVERT(int,SUBSTRING(HASHBYTES('SHA2_256',CONCAT('line',o.n,'-',k.k)),4,3)) b,CONVERT(int,SUBSTRING(HASHBYTES('SHA2_256',CONCAT('line',o.n,'-',k.k)),7,3)) c
    FROM @orders o CROSS JOIN (VALUES(1),(2),(3)) k(k)),
 chosen AS (SELECT n,person,CONVERT(bit,CASE WHEN a%100<45 THEN 1 ELSE 0 END) side,b,c FROM picks WHERE k=1 OR a%10<5)
INSERT @lines
SELECT c.n,c.side,1+CONVERT(int,size.total*POWER((c.b%1000)/1000.0,1.7)),MAX(1+c.c%2+CASE WHEN c.person=1 THEN 3 ELSE 0 END)
FROM chosen c JOIN (SELECT side,COUNT(*) total FROM @catalog GROUP BY side) size ON size.side=c.side
GROUP BY c.n,c.side,1+CONVERT(int,size.total*POWER((c.b%1000)/1000.0,1.7));
-- An open order has one line for each seller: it keeps no link to its product, and the table allows only one such line.
DELETE l FROM @lines l WHERE l.n<=7 AND l.place>(SELECT MIN(x.place) FROM @lines x WHERE x.n=l.n AND x.side=l.side);

INSERT dbo.StoreOrders(order_id,store_id,fulfillment_status,store_subtotal,discount_amount,shipping_amount,tax_amount,store_total,created_at,PlatformCommission,CommissionPercent)
SELECT o.id,c.store,CASE WHEN o.stage='READY' THEN 'PACKING' WHEN o.stage='FAILED' THEN 'IN_TRANSIT' WHEN o.stage='RETURNED' THEN 'DELIVERED' ELSE o.stage END,
       SUM(l.quantity*c.price),0,0,0,SUM(l.quantity*c.price),o.made,
       CASE WHEN l.side=0 THEN ROUND(SUM(l.quantity*c.price)*@commission/100,2) END,CASE WHEN l.side=0 THEN @commission END
FROM @lines l JOIN @orders o ON o.n=l.n JOIN @catalog c ON c.side=l.side AND c.place=l.place
GROUP BY o.id,c.store,o.stage,o.made,l.side;

-- Without the link, cancelling an open sample order on the site cannot change the real stock.
INSERT dbo.OrderItems(store_order_id,store_id,product_id,product_name_snapshot,quantity,unit_price_snapshot)
SELECT p.store_order_id,c.store,CASE WHEN l.n>7 THEN c.id END,c.name,l.quantity,c.price
FROM @lines l JOIN @orders o ON o.n=l.n JOIN @catalog c ON c.side=l.side AND c.place=l.place
JOIN dbo.StoreOrders p ON p.order_id=o.id AND p.store_id=c.store;

UPDATE d SET subtotal=t.total,total_amount=t.total
FROM dbo.Orders d JOIN @orders o ON o.id=d.order_id JOIN (SELECT order_id,SUM(store_total) total FROM dbo.StoreOrders GROUP BY order_id) t ON t.order_id=d.order_id;

INSERT dbo.Shipments(store_order_id,carrier,tracking_number,shipment_status,shipped_at,delivered_at,created_at,ReadyAt,DueAt,ClosedAt,Reason,Collected)
SELECT p.store_order_id,CASE WHEN sent=1 THEN N'Sample carrier' END,CASE WHEN sent=1 THEN CONCAT(o.number,N'-',p.store_order_id) END,
       CASE o.stage WHEN 'PACKING' THEN 'PREPARING' WHEN 'READY' THEN 'PREPARING' ELSE o.stage END,
       CASE WHEN sent=1 THEN DATEADD(HOUR,8,o.made) END,CASE WHEN o.stage IN('DELIVERED','RETURNED') THEN DATEADD(HOUR,20+o.n%24,o.made) END,o.made,
       CASE WHEN o.stage NOT IN('PACKING','CANCELLED') THEN DATEADD(HOUR,3,o.made) END,CASE WHEN sent=1 THEN DATEADD(HOUR,72,o.made) END,
       CASE WHEN o.stage='CANCELLED' THEN DATEADD(HOUR,2,o.made) WHEN o.stage='RETURNED' THEN DATEADD(HOUR,72,o.made) END,
       CASE o.stage WHEN 'FAILED' THEN N'العميل لا يجيب' WHEN 'RETURNED' THEN N'وصلت النبتة متضررة' WHEN 'CANCELLED' THEN N'طلب العميل الإلغاء' END,
       CASE WHEN o.stage='DELIVERED' THEN 1 ELSE 0 END
FROM dbo.StoreOrders p JOIN @orders o ON o.id=p.order_id
CROSS APPLY (SELECT CASE WHEN o.stage IN('IN_TRANSIT','FAILED','DELIVERED','RETURNED') THEN 1 ELSE 0 END sent) s
WHERE o.stage<>'NEW';

UPDATE u SET created_at=DATEADD(DAY,-2,ISNULL(f.first,DATEADD(DAY,-20,@now)))
FROM dbo.Users u JOIN @people p ON p.id=u.user_id OUTER APPLY (SELECT MIN(made) first FROM @orders o WHERE o.person=p.n) f;

-- 5. Reviews of delivered orders.
DECLARE @comments TABLE(kind nvarchar(20),place int,rating int,comment nvarchar(300));
INSERT @comments VALUES
 (N'product',0,5,N'وصلت بحالة ممتازة والأوراق خضراء ونظيفة.'),(N'product',1,5,N'جودة رائعة والحجم مطابق للوصف.'),(N'product',2,4,N'منتج جميل، تمنيت لو كانت إرشادات العناية أوضح.'),
 (N'product',3,5,N'اشتريت منها مرة ثانية، أنصح بها.'),(N'product',4,4,N'جيد مقابل السعر.'),(N'product',5,3,N'مقبول، لكن الحجم أصغر مما توقعت.'),
 (N'product',6,5,N'هدية موفقة، شكرًا لكم.'),(N'product',7,2,N'وصلت وبعض الأوراق ذابلة.'),
 (N'packing',0,5,N'تغليف مرتب وآمن.'),(N'packing',1,4,N'التغليف جيد.'),(N'packing',2,5,N'التربة لم تتناثر أبدًا.'),
 (N'delivery',0,5,N'توصيل سريع ومندوب محترم.'),(N'delivery',1,3,N'تأخر التوصيل يومًا.'),(N'delivery',2,5,N'وصل في الموعد.');
WITH delivered AS (
    SELECT o.n,p.store_order_id,p.store_id,d.user_id,DATEADD(HOUR,20+o.n%24+6,o.made) at,i.order_item_id,i.product_id,i.product_name_snapshot,
           ROW_NUMBER() OVER(PARTITION BY p.store_order_id ORDER BY i.order_item_id) line
    FROM @orders o JOIN dbo.Orders d ON d.order_id=o.id JOIN dbo.StoreOrders p ON p.order_id=o.id JOIN dbo.OrderItems i ON i.store_order_id=p.store_order_id
    WHERE o.stage='DELIVERED')
INSERT dbo.Reviews(Kind,Target,UserId,StoreId,ProductId,Label,Rating,Comment,Photos,Updated)
SELECT N'product',v.order_item_id,v.user_id,v.store_id,v.product_id,v.product_name_snapshot,c.rating,N'[تجريبي] '+c.comment,N'[]',IIF(v.at>@now,@now,v.at)
FROM delivered v JOIN @comments c ON c.kind=N'product' AND c.place=v.n%8 WHERE v.line=1 AND v.n%5<3
UNION ALL
SELECT c.kind,v.store_order_id,v.user_id,v.store_id,NULL,c.kind,c.rating,N'[تجريبي] '+c.comment,N'[]',IIF(v.at>@now,@now,v.at)
FROM delivered v JOIN @comments c ON c.kind<>N'product' AND c.place=v.n%3 WHERE v.line=1 AND v.n%4=CASE c.kind WHEN N'packing' THEN 0 ELSE 1 END;

COMMIT;
SELECT (SELECT COUNT(*) FROM @people) customers,(SELECT COUNT(*) FROM @orders) orders,
       (SELECT COUNT(*) FROM dbo.Reviews r JOIN @people p ON p.id=r.UserId) reviews;
