import mysql from 'mysql2/promise';
import type { IStorage } from './storage';
import type {
  User,
  InsertUser,
  Product,
  InsertProduct,
  Category,
  InsertCategory,
  Order,
  InsertOrder,
  OrderItem,
  InsertOrderItem,
  UserFavorite,
  InsertUserFavorite,
  CartItem,
  InsertCartItem
} from '@shared/schema';

export class MySQLStorage implements IStorage {
  private pool: mysql.Pool;

  constructor() {
    if (!process.env.DATABASE_URL) {
      throw new Error('DATABASE_URL is required for MySQL storage');
    }

    this.pool = mysql.createPool(process.env.DATABASE_URL);
  }

  // User operations
  async getUser(id: number): Promise<User | undefined> {
    const [rows] = await this.pool.execute(
      'SELECT * FROM users WHERE id = ?',
      [id]
    );
    const users = rows as any[];
    return users[0] ? this.mapRowToUser(users[0]) : undefined;
  }

  async getUserById(id: number): Promise<User | undefined> {
    return this.getUser(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [rows] = await this.pool.execute(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    const users = rows as any[];
    return users[0] ? this.mapRowToUser(users[0]) : undefined;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [result] = await this.pool.execute(
      `INSERT INTO users (name, email, phone, address, city, state, pincode, country, 
       date_of_birth, profile_image, google_id, facebook_id, provider, provider_id, 
       email_verified, is_active, preferences, created_at, updated_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [
        user.name, user.email, user.phone, user.address, user.city, user.state,
        user.pincode, user.country || 'India', user.dateOfBirth, user.profileImage,
        user.googleId, user.facebookId, user.provider || 'local', user.providerId,
        user.emailVerified ?? true, user.isActive ?? true, JSON.stringify(user.preferences)
      ]
    );
    const insertResult = result as mysql.ResultSetHeader;
    return this.getUser(insertResult.insertId) as Promise<User>;
  }

  async updateUser(id: number, user: Partial<InsertUser>): Promise<User | undefined> {
    const fields = [];
    const values = [];
    
    for (const [key, value] of Object.entries(user)) {
      if (value !== undefined) {
        fields.push(`${this.camelToSnake(key)} = ?`);
        values.push(key === 'preferences' ? JSON.stringify(value) : value);
      }
    }
    
    if (fields.length === 0) return this.getUser(id);
    
    fields.push('updated_at = NOW()');
    values.push(id);
    
    await this.pool.execute(
      `UPDATE users SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
    
    return this.getUser(id);
  }

  async updateUserStats(userId: number, orderAmount: number): Promise<void> {
    await this.pool.execute(
      'UPDATE users SET total_orders = total_orders + 1, total_spent = total_spent + ?, updated_at = NOW() WHERE id = ?',
      [orderAmount, userId]
    );
  }

  // Product operations
  async getProducts(categoryId?: string, subcategoryId?: string): Promise<Product[]> {
    let query = 'SELECT * FROM products';
    const params = [];
    
    if (categoryId && subcategoryId) {
      query += ' WHERE category_id = ? AND subcategory_id = ?';
      params.push(categoryId, subcategoryId);
    } else if (categoryId) {
      query += ' WHERE category_id = ?';
      params.push(categoryId);
    }
    
    const [rows] = await this.pool.execute(query, params);
    return (rows as any[]).map(this.mapRowToProduct);
  }

  async getFeaturedProducts(): Promise<Product[]> {
    const [rows] = await this.pool.execute(
      'SELECT * FROM products WHERE featured = 1 LIMIT 10'
    );
    return (rows as any[]).map(this.mapRowToProduct);
  }

  async getProduct(id: number): Promise<Product | undefined> {
    const [rows] = await this.pool.execute(
      'SELECT * FROM products WHERE id = ?',
      [id]
    );
    const products = rows as any[];
    return products[0] ? this.mapRowToProduct(products[0]) : undefined;
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const [result] = await this.pool.execute(
      `INSERT INTO products (name, description, price, original_price, category_id, subcategory_id,
       material, weight, dimensions, purity, in_stock, featured, rating, reviews_count,
       tags, images, specifications, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [
        product.name, product.description, product.price, product.originalPrice,
        product.categoryId, product.subcategoryId, product.material, product.weight,
        product.dimensions, product.purity, product.inStock ?? true, product.featured ?? false,
        product.rating || '0', product.reviewsCount || 0, JSON.stringify(product.tags),
        JSON.stringify(product.images), JSON.stringify(product.specifications)
      ]
    );
    const insertResult = result as mysql.ResultSetHeader;
    return this.getProduct(insertResult.insertId) as Promise<Product>;
  }

  async searchProducts(query: string): Promise<Product[]> {
    const [rows] = await this.pool.execute(
      'SELECT * FROM products WHERE name LIKE ? OR description LIKE ? LIMIT 20',
      [`%${query}%`, `%${query}%`]
    );
    return (rows as any[]).map(this.mapRowToProduct);
  }

  // Category operations
  async getCategories(): Promise<Category[]> {
    const [rows] = await this.pool.execute(
      'SELECT * FROM categories ORDER BY sort_order'
    );
    return (rows as any[]).map(this.mapRowToCategory);
  }

  async getCategory(id: string): Promise<Category | undefined> {
    const [rows] = await this.pool.execute(
      'SELECT * FROM categories WHERE id = ?',
      [id]
    );
    const categories = rows as any[];
    return categories[0] ? this.mapRowToCategory(categories[0]) : undefined;
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    await this.pool.execute(
      `INSERT INTO categories (id, name, description, image, parent_category_id, is_active, sort_order, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, NOW())`,
      [
        category.id, category.name, category.description, category.image,
        category.parentCategoryId, category.isActive ?? true, category.sortOrder || 0
      ]
    );
    return this.getCategory(category.id) as Promise<Category>;
  }

  // Order operations
  async createOrder(order: InsertOrder): Promise<Order> {
    const [result] = await this.pool.execute(
      `INSERT INTO orders (order_id, user_id, customer_name, customer_email, customer_phone,
       customer_address, subtotal, handling_fee, total_amount, currency, payment_method,
       payment_status, order_status, notes, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [
        order.orderId, order.userId, order.customerName, order.customerEmail,
        order.customerPhone, order.customerAddress, order.subtotal, order.handlingFee || '0',
        order.totalAmount, order.currency || 'INR', order.paymentMethod,
        order.paymentStatus || 'pending', order.orderStatus || 'confirmed', order.notes
      ]
    );
    const insertResult = result as mysql.ResultSetHeader;
    
    const [rows] = await this.pool.execute(
      'SELECT * FROM orders WHERE id = ?',
      [insertResult.insertId]
    );
    return this.mapRowToOrder((rows as any[])[0]);
  }

  async createOrderItems(items: InsertOrderItem[]): Promise<OrderItem[]> {
    const result = [];
    for (const item of items) {
      const [insertResult] = await this.pool.execute(
        `INSERT INTO order_items (order_id, product_id, product_name, product_image,
         quantity, unit_price, total_price, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, NOW())`,
        [
          item.orderId, item.productId, item.productName, item.productImage,
          item.quantity, item.unitPrice, item.totalPrice
        ]
      );
      const id = (insertResult as mysql.ResultSetHeader).insertId;
      result.push({ id, ...item, createdAt: new Date() } as OrderItem);
    }
    return result;
  }

  async getOrder(orderId: string): Promise<Order | undefined> {
    const [rows] = await this.pool.execute(
      'SELECT * FROM orders WHERE order_id = ?',
      [orderId]
    );
    const orders = rows as any[];
    return orders[0] ? this.mapRowToOrder(orders[0]) : undefined;
  }

  async getUserOrders(userId: number): Promise<Order[]> {
    const [rows] = await this.pool.execute(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );
    return (rows as any[]).map(this.mapRowToOrder);
  }

  async getOrderItems(orderId: number): Promise<OrderItem[]> {
    const [rows] = await this.pool.execute(
      'SELECT * FROM order_items WHERE order_id = ?',
      [orderId]
    );
    return (rows as any[]).map((row: any) => ({
      id: row.id,
      orderId: row.order_id,
      productId: row.product_id,
      productName: row.product_name,
      productImage: row.product_image,
      quantity: row.quantity,
      unitPrice: row.unit_price,
      productPrice: row.unit_price,
      totalPrice: row.total_price,
      createdAt: row.created_at
    }));
  }

  // Favorites operations
  async addFavorite(favorite: InsertUserFavorite): Promise<UserFavorite> {
    const [result] = await this.pool.execute(
      'INSERT INTO user_favorites (user_id, product_id, session_id, created_at) VALUES (?, ?, ?, NOW())',
      [favorite.userId, favorite.productId, favorite.sessionId]
    );
    const insertResult = result as mysql.ResultSetHeader;
    return { id: insertResult.insertId, ...favorite, createdAt: new Date() } as UserFavorite;
  }

  async removeFavorite(userId: number | null, sessionId: string | null, productId: number): Promise<void> {
    if (userId) {
      await this.pool.execute(
        'DELETE FROM user_favorites WHERE user_id = ? AND product_id = ?',
        [userId, productId]
      );
    } else if (sessionId) {
      await this.pool.execute(
        'DELETE FROM user_favorites WHERE session_id = ? AND product_id = ?',
        [sessionId, productId]
      );
    }
  }

  async getUserFavorites(userId: number | null, sessionId: string | null): Promise<UserFavorite[]> {
    let query = `
      SELECT f.*, p.* FROM user_favorites f 
      INNER JOIN products p ON f.product_id = p.id
    `;
    const params = [];
    
    if (userId) {
      query += ' WHERE f.user_id = ?';
      params.push(userId);
    } else if (sessionId) {
      query += ' WHERE f.session_id = ?';
      params.push(sessionId);
    } else {
      return [];
    }
    
    const [rows] = await this.pool.execute(query, params);
    return (rows as any[]).map(row => ({
      id: row.id,
      productId: row.product_id,
      userId: row.user_id,
      sessionId: row.session_id,
      createdAt: row.created_at,
      product: this.mapRowToProduct(row)
    }));
  }

  // Cart operations
  async addToCart(cartItem: InsertCartItem): Promise<CartItem> {
    const [result] = await this.pool.execute(
      'INSERT INTO cart_items (user_id, session_id, product_id, quantity, created_at, updated_at) VALUES (?, ?, ?, ?, NOW(), NOW())',
      [cartItem.userId, cartItem.sessionId, cartItem.productId, cartItem.quantity || 1]
    );
    const insertResult = result as mysql.ResultSetHeader;
    return { id: insertResult.insertId, ...cartItem, createdAt: new Date(), updatedAt: new Date() } as CartItem;
  }

  async updateCartItem(id: number, quantity: number): Promise<CartItem | undefined> {
    await this.pool.execute(
      'UPDATE cart_items SET quantity = ?, updated_at = NOW() WHERE id = ?',
      [quantity, id]
    );
    
    const [rows] = await this.pool.execute(
      'SELECT * FROM cart_items WHERE id = ?',
      [id]
    );
    const items = rows as any[];
    return items[0] ? this.mapRowToCartItem(items[0]) : undefined;
  }

  async removeFromCart(id: number): Promise<void> {
    await this.pool.execute('DELETE FROM cart_items WHERE id = ?', [id]);
  }

  async getUserCart(userId: number | null, sessionId: string | null): Promise<CartItem[]> {
    let query = `
      SELECT c.*, p.* FROM cart_items c 
      INNER JOIN products p ON c.product_id = p.id
    `;
    const params = [];
    
    if (userId) {
      query += ' WHERE c.user_id = ?';
      params.push(userId);
    } else if (sessionId) {
      query += ' WHERE c.session_id = ?';
      params.push(sessionId);
    } else {
      return [];
    }
    
    const [rows] = await this.pool.execute(query, params);
    return (rows as any[]).map(row => ({
      id: row.id,
      productId: row.product_id,
      quantity: row.quantity,
      userId: row.user_id,
      sessionId: row.session_id,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      product: this.mapRowToProduct(row)
    }));
  }

  async clearUserCart(userId: number | null, sessionId: string | null): Promise<void> {
    if (userId) {
      await this.pool.execute('DELETE FROM cart_items WHERE user_id = ?', [userId]);
    } else if (sessionId) {
      await this.pool.execute('DELETE FROM cart_items WHERE session_id = ?', [sessionId]);
    }
  }

  // Helper methods to map database rows to objects
  private mapRowToUser(row: any): User {
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      phone: row.phone,
      address: row.address,
      city: row.city,
      state: row.state,
      pincode: row.pincode,
      country: row.country,
      dateOfBirth: row.date_of_birth,
      profileImage: row.profile_image,
      googleId: row.google_id,
      facebookId: row.facebook_id,
      provider: row.provider,
      providerId: row.provider_id,
      emailVerified: Boolean(row.email_verified),
      isActive: Boolean(row.is_active),
      lastLogin: row.last_login,
      totalOrders: row.total_orders,
      totalSpent: row.total_spent,
      preferences: row.preferences ? JSON.parse(row.preferences) : null,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  private mapRowToProduct(row: any): Product {
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      price: row.price,
      originalPrice: row.original_price,
      categoryId: row.category_id,
      subcategoryId: row.subcategory_id,
      material: row.material,
      weight: row.weight,
      dimensions: row.dimensions,
      purity: row.purity,
      inStock: Boolean(row.in_stock),
      featured: Boolean(row.featured),
      rating: row.rating,
      reviewsCount: row.reviews_count,
      tags: row.tags ? JSON.parse(row.tags) : null,
      images: row.images ? JSON.parse(row.images) : null,
      specifications: row.specifications ? JSON.parse(row.specifications) : null,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  private mapRowToCategory(row: any): Category {
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      image: row.image,
      parentCategoryId: row.parent_category_id,
      isActive: Boolean(row.is_active),
      sortOrder: row.sort_order,
      createdAt: row.created_at
    };
  }

  private mapRowToOrder(row: any): Order {
    return {
      id: row.id,
      orderId: row.order_id,
      userId: row.user_id,
      customerName: row.customer_name,
      customerEmail: row.customer_email,
      customerPhone: row.customer_phone,
      customerAddress: row.customer_address,
      subtotal: row.subtotal,
      handlingFee: row.handling_fee,
      totalAmount: row.total_amount,
      currency: row.currency,
      paymentMethod: row.payment_method,
      paymentStatus: row.payment_status,
      orderStatus: row.order_status,
      notes: row.notes,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  private mapRowToCartItem(row: any): CartItem {
    return {
      id: row.id,
      userId: row.user_id,
      sessionId: row.session_id,
      productId: row.product_id,
      quantity: row.quantity,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  private camelToSnake(str: string): string {
    return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
  }
}