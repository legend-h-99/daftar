-- Keep recipe costs in sync for purchases, safe reversals and manual price edits.
-- Historical InvoiceItem cost snapshots and posted totals are never rewritten.
BEGIN;
CREATE OR REPLACE FUNCTION private.recost_material_products(p_business_id text, p_material_id text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
DECLARE product_ids text[];
BEGIN
 PERFORM 1 FROM "Business" WHERE id=p_business_id FOR NO KEY UPDATE;
 SELECT array_agg(DISTINCT r."productId") INTO product_ids
 FROM "RecipeItem" r JOIN "Product" p ON p.id=r."productId"
 WHERE r."materialId"=p_material_id AND p."businessId"=p_business_id;
 IF product_ids IS NULL THEN RETURN; END IF;
 PERFORM 1 FROM "Product" WHERE id=ANY(product_ids) ORDER BY id FOR UPDATE;
 UPDATE "RecipeItem" r SET "unitPrice"=m."unitPrice",
   "lineCost"=m."unitPrice"*r."quantityUsed", "updatedAt"=now()
 FROM "Material" m, "Product" p
 WHERE r."productId"=p.id AND p.id=ANY(product_ids)
   AND r."materialId"=m.id AND m."businessId"=p_business_id AND p."businessId"=p_business_id;
 WITH costs AS (
  SELECT p.id, round(coalesce(sum(r."unitPrice"*r."quantityUsed") FILTER(WHERE r.type='RAW'),0)::numeric,2) raw,
   round(coalesce(sum(r."unitPrice"*r."quantityUsed") FILTER(WHERE r.type='PACKAGING'),0)::numeric,2) packaging
  FROM "Product" p LEFT JOIN "RecipeItem" r ON r."productId"=p.id
  WHERE p.id=ANY(product_ids) AND p."businessId"=p_business_id GROUP BY p.id
 ), totals AS (
  SELECT c.*,round((c.raw+c.packaging+p."overheadCost")::numeric,2) total
  FROM costs c JOIN "Product" p ON p.id=c.id
 )
 UPDATE "Product" p SET "rawCost"=t.raw,"packagingCost"=t.packaging,"totalCost"=t.total,
  "sellingPrice"=round((t.total/(1-p."profitMargin"::numeric/100)),2),"updatedAt"=now()
 FROM totals t WHERE p.id=t.id AND p."businessId"=p_business_id;
END $$;
REVOKE ALL ON FUNCTION private.recost_material_products(text,text) FROM PUBLIC,anon,authenticated,service_role;

CREATE OR REPLACE FUNCTION private.recost_after_material_price()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
BEGIN
 PERFORM private.recost_material_products(NEW."businessId",NEW.id);
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION private.recost_after_material_price() FROM PUBLIC,anon,authenticated,service_role;
CREATE TRIGGER recost_after_material_price AFTER UPDATE OF "unitPrice" ON public."Material"
 FOR EACH ROW WHEN (OLD."unitPrice" IS DISTINCT FROM NEW."unitPrice")
 EXECUTE FUNCTION private.recost_after_material_price();

-- Repair only recipes whose linked material price is already stale.
DO $$ DECLARE material record; BEGIN
 FOR material IN
  SELECT DISTINCT m."businessId",m.id FROM "Material" m
  JOIN "RecipeItem" r ON r."materialId"=m.id
  JOIN "Product" p ON p.id=r."productId" AND p."businessId"=m."businessId"
  WHERE r."unitPrice" IS DISTINCT FROM m."unitPrice" ORDER BY m."businessId",m.id
 LOOP PERFORM private.recost_material_products(material."businessId",material.id); END LOOP;
END $$;
COMMIT;
