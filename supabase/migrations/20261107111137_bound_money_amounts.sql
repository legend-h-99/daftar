-- Recorded from production supabase_migrations.schema_migrations (version 20261107111137) on 2026-11-28.
-- Production applied this migration before it existed in the repository (#101).

alter table public."Invoice" drop constraint if exists invoice_subtotal_finite;
alter table public."Invoice" add constraint invoice_subtotal_finite
  check (subtotal >= 0 and subtotal < 'Infinity'::double precision);
alter table public."Invoice" drop constraint if exists invoice_vatamount_finite;
alter table public."Invoice" add constraint invoice_vatamount_finite
  check ("vatAmount" >= 0 and "vatAmount" < 'Infinity'::double precision);
alter table public."Invoice" drop constraint if exists invoice_total_finite;
alter table public."Invoice" add constraint invoice_total_finite
  check (total >= 0 and total < 'Infinity'::double precision);
alter table public."Invoice" drop constraint if exists invoice_paidamount_finite;
alter table public."Invoice" add constraint invoice_paidamount_finite
  check ("paidAmount" >= 0 and "paidAmount" < 'Infinity'::double precision);
alter table public."Purchase" drop constraint if exists purchase_total_finite;
alter table public."Purchase" add constraint purchase_total_finite
  check (total >= 0 and total < 'Infinity'::double precision);
alter table public."InvoiceItem" drop constraint if exists invoiceitem_unitprice_finite;
alter table public."InvoiceItem" add constraint invoiceitem_unitprice_finite
  check ("unitPrice" >= 0 and "unitPrice" < 'Infinity'::double precision);
alter table public."InvoiceItem" drop constraint if exists invoiceitem_quantity_finite;
alter table public."InvoiceItem" add constraint invoiceitem_quantity_finite
  check (quantity >= 0 and quantity < 'Infinity'::double precision);
alter table public."PurchaseItem" drop constraint if exists purchaseitem_unitprice_finite;
alter table public."PurchaseItem" add constraint purchaseitem_unitprice_finite
  check ("unitPrice" >= 0 and "unitPrice" < 'Infinity'::double precision);
alter table public."PurchaseItem" drop constraint if exists purchaseitem_quantity_finite;
alter table public."PurchaseItem" add constraint purchaseitem_quantity_finite
  check (quantity >= 0 and quantity < 'Infinity'::double precision);

