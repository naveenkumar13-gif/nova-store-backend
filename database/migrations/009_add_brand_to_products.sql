ALTER TABLE products
  ADD COLUMN brand VARCHAR(100) NULL AFTER category_id,
  ADD INDEX idx_products_brand (brand);
