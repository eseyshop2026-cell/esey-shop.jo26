-- Add featured products and perfumes category

-- Add is_featured column to products
ALTER TABLE products ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT FALSE;

-- Add icon_class to categories for Font Awesome icons
ALTER TABLE categories ADD COLUMN IF NOT EXISTS icon_class VARCHAR(100);
ALTER TABLE categories ADD COLUMN IF NOT EXISTS icon_url VARCHAR(500);
ALTER TABLE categories ADD COLUMN IF NOT EXISTS name_en VARCHAR(255);

-- Add perfumes category
INSERT INTO categories (name, name_ar, name_en, icon_class, is_active) 
VALUES ('Perfumes', 'العطور', 'Perfumes', 'fas fa-spray-can', TRUE)
ON DUPLICATE KEY UPDATE name = name;

-- Clear existing products as requested
TRUNCATE TABLE products;
TRUNCATE TABLE user_products;
