/*
  Removes everything that sample-data-add.sql added, and nothing else. Safe to run again.
  Run:  sqlcmd -E -S localhost -d AgrismartDB -I -b -f 65001 -i database\sample-data-remove.sql
*/
SET NOCOUNT ON;
SET XACT_ABORT ON;
BEGIN TRANSACTION;
DECLARE @users TABLE(id bigint PRIMARY KEY);
DECLARE @orders TABLE(id bigint PRIMARY KEY);
DECLARE @parts TABLE(id bigint PRIMARY KEY);
INSERT @users SELECT user_id FROM dbo.Users WHERE email LIKE N'sample[0-9][0-9]@sample.invalid';
INSERT @orders SELECT order_id FROM dbo.Orders WHERE user_id IN(SELECT id FROM @users) AND order_number LIKE N'SMP-%';
INSERT @parts SELECT store_order_id FROM dbo.StoreOrders WHERE order_id IN(SELECT id FROM @orders);

DELETE dbo.SupportTickets WHERE ReviewId IN(SELECT Id FROM dbo.Reviews WHERE UserId IN(SELECT id FROM @users));
DELETE dbo.Reviews WHERE UserId IN(SELECT id FROM @users);
-- Older databases also have this table.
IF OBJECT_ID(N'dbo.OrderStatusHistory') IS NOT NULL
    DELETE dbo.OrderStatusHistory WHERE store_order_id IN(SELECT id FROM @parts);
DELETE dbo.Shipments WHERE store_order_id IN(SELECT id FROM @parts);
DELETE dbo.OrderItems WHERE store_order_id IN(SELECT id FROM @parts);
DELETE dbo.StoreOrders WHERE store_order_id IN(SELECT id FROM @parts);
DELETE dbo.Orders WHERE order_id IN(SELECT id FROM @orders);
DELETE dbo.UserRoles WHERE user_id IN(SELECT id FROM @users);
DELETE dbo.Users WHERE user_id IN(SELECT id FROM @users);
COMMIT;
SELECT (SELECT COUNT(*) FROM @users) removed_customers,(SELECT COUNT(*) FROM @orders) removed_orders;
