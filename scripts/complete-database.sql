-- Complete Database Schema for esey shop with all features

-- Users Table with profile picture support
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    profile_picture VARCHAR(500),
    address TEXT,
    governorate VARCHAR(100),
    city VARCHAR(100),
    is_admin BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Categories Table with icon support
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name_ar VARCHAR(255) NOT NULL,
    name_en VARCHAR(255) NOT NULL,
    icon_class VARCHAR(100),
    icon_image VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    display_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Products Table with featured support
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name_ar VARCHAR(255) NOT NULL,
    name_en VARCHAR(255) NOT NULL,
    description_ar TEXT,
    description_en TEXT,
    price DECIMAL(10, 2) NOT NULL,
    image_url VARCHAR(500),
    category_id INT,
    stock_quantity INT DEFAULT 0,
    views INT DEFAULT 0,
    is_featured BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- User Products Table
CREATE TABLE IF NOT EXISTS user_products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    name_ar VARCHAR(255) NOT NULL,
    name_en VARCHAR(255) NOT NULL,
    description_ar TEXT,
    description_en TEXT,
    price DECIMAL(10, 2) NOT NULL,
    image_url VARCHAR(500),
    category_id INT,
    phone VARCHAR(50),
    whatsapp VARCHAR(50),
    governorate VARCHAR(100),
    city VARCHAR(100),
    views INT DEFAULT 0,
    is_approved BOOLEAN DEFAULT TRUE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- Partner Stores Table
CREATE TABLE IF NOT EXISTS partner_stores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    store_name_ar VARCHAR(255) NOT NULL,
    store_name_en VARCHAR(255) NOT NULL,
    store_logo VARCHAR(500),
    description_ar TEXT,
    description_en TEXT,
    phone VARCHAR(50),
    whatsapp VARCHAR(50),
    email VARCHAR(255),
    website VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Shopping Cart Table
CREATE TABLE IF NOT EXISTS cart (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    product_id INT,
    user_product_id INT,
    quantity INT DEFAULT 1,
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (user_product_id) REFERENCES user_products(id) ON DELETE CASCADE
);

-- Orders Table
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL,
    governorate VARCHAR(100),
    city VARCHAR(100),
    full_address TEXT,
    phone VARCHAR(50),
    status ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Order Items Table
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT,
    user_product_id INT,
    product_name VARCHAR(255) NOT NULL,
    product_price DECIMAL(10, 2) NOT NULL,
    quantity INT NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL,
    FOREIGN KEY (user_product_id) REFERENCES user_products(id) ON DELETE SET NULL
);

-- Insert Admin User
INSERT INTO users (email, password, full_name, is_admin) 
VALUES ('moatsmabdeen118@gmail.com', 'moatsmabdeen2008@@!!@@!!', 'Admin', TRUE)
ON DUPLICATE KEY UPDATE email=email;

-- Insert Categories with Font Awesome icons
INSERT INTO categories (name_ar, name_en, icon_class, display_order) VALUES
('المنزل', 'Home', 'fa-solid fa-house', 1),
('الأزياء', 'Fashion', 'fa-solid fa-shirt', 2),
('الهواتف', 'Phones', 'fa-solid fa-mobile-screen-button', 3),
('الحواسيب', 'Computers', 'fa-solid fa-laptop', 4),
('الأجهزة الذكية', 'Smart Devices', 'fa-solid fa-clock', 5),
('الإلكترونيات', 'Electronics', 'fa-solid fa-tv', 6),
('السيارات', 'Cars', 'fa-solid fa-car', 7),
('الأثاث', 'Furniture', 'fa-solid fa-couch', 8),
('التجميل', 'Beauty', 'fa-solid fa-spa', 9),
('الألعاب', 'Toys', 'fa-solid fa-gamepad', 10),
('الكتب', 'Books', 'fa-solid fa-book', 11),
('الرياضة', 'Sports', 'fa-solid fa-futbol', 12),
('العطور', 'Perfumes', 'fa-solid fa-spray-can-sparkles', 13)
ON DUPLICATE KEY UPDATE name_ar=VALUES(name_ar);
