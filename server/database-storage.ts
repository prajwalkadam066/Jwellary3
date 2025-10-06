import { 
  users, 
  products, 
  categories, 
  orders, 
  orderItems, 
  userFavorites, 
  cartItems,
  type User, 
  type InsertUser,
  type Product,
  type Category,
  type Order,
  type OrderItem,
  type UserFavorite,
  type CartItem
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, ilike, desc } from "drizzle-orm";
import type { IStorage } from "./storage";

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async getUserById(id: number): Promise<User | undefined> {
    return this.getUser(id);
  }

  async createUser(insertUser: any): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUser(id: number, updateData: any): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  async updateUserStats(userId: number, orderAmount: number): Promise<void> {
    const currentUser = await this.getUser(userId);
    if (currentUser) {
      await db
        .update(users)
        .set({
          totalOrders: currentUser.totalOrders + 1,
          totalSpent: (parseFloat(currentUser.totalSpent) + orderAmount).toString(),
          updatedAt: new Date()
        })
        .where(eq(users.id, userId));
    }
  }

  // Product operations
  async getProducts(categoryId?: string, subcategoryId?: string): Promise<Product[]> {
    if (categoryId && subcategoryId) {
      return await db.select().from(products).where(and(
        eq(products.categoryId, categoryId),
        eq(products.subcategoryId, subcategoryId)
      ));
    } else if (categoryId) {
      return await db.select().from(products).where(eq(products.categoryId, categoryId));
    }
    
    return await db.select().from(products);
  }

  async getProduct(id: number): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product || undefined;
  }

  async getFeaturedProducts(): Promise<Product[]> {
    return await db.select().from(products).where(eq(products.featured, true)).limit(10);
  }

  async searchProducts(query: string): Promise<Product[]> {
    return await db
      .select()
      .from(products)
      .where(
        or(
          ilike(products.name, `%${query}%`),
          ilike(products.description, `%${query}%`)
        )
      )
      .limit(20);
  }

  async createProduct(productData: any): Promise<Product> {
    const [product] = await db
      .insert(products)
      .values(productData)
      .returning();
    return product;
  }

  // Category operations
  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories).orderBy(categories.sortOrder);
  }

  async getCategory(id: string): Promise<Category | undefined> {
    const [category] = await db.select().from(categories).where(eq(categories.id, id));
    return category || undefined;
  }

  async createCategory(categoryData: any): Promise<Category> {
    const [category] = await db
      .insert(categories)
      .values(categoryData)
      .returning();
    return category;
  }

  // Order operations
  async createOrder(orderData: any): Promise<Order> {
    const [order] = await db
      .insert(orders)
      .values(orderData)
      .returning();
    return order;
  }

  async createOrderItems(items: any[]): Promise<OrderItem[]> {
    const createdItems = await db
      .insert(orderItems)
      .values(items)
      .returning();
    return createdItems;
  }

  async getOrder(orderId: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.orderId, orderId));
    return order || undefined;
  }

  async getUserOrders(userId: number): Promise<Order[]> {
    return await db
      .select()
      .from(orders)
      .where(eq(orders.userId, userId))
      .orderBy(desc(orders.createdAt));
  }

  async getOrderItems(orderId: number): Promise<OrderItem[]> {
    return await db
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, orderId));
  }

  // Favorites operations
  async getUserFavorites(userId: number | null, sessionId: string | null): Promise<any[]> {
    const baseQuery = db
      .select({
        id: userFavorites.id,
        productId: userFavorites.productId,
        userId: userFavorites.userId,
        sessionId: userFavorites.sessionId,
        createdAt: userFavorites.createdAt,
        product: products
      })
      .from(userFavorites)
      .innerJoin(products, eq(userFavorites.productId, products.id));

    if (userId) {
      return await baseQuery.where(eq(userFavorites.userId, userId));
    } else if (sessionId) {
      return await baseQuery.where(eq(userFavorites.sessionId, sessionId));
    } else {
      return [];
    }
  }

  async addFavorite(favoriteData: any): Promise<UserFavorite> {
    const [favorite] = await db
      .insert(userFavorites)
      .values(favoriteData)
      .returning();
    return favorite;
  }

  async removeFavorite(userId: number | null, sessionId: string | null, productId: number): Promise<void> {
    const conditions = [eq(userFavorites.productId, productId)];
    
    if (userId) {
      conditions.push(eq(userFavorites.userId, userId));
    } else if (sessionId) {
      conditions.push(eq(userFavorites.sessionId, sessionId));
    }
    
    await db.delete(userFavorites).where(and(...conditions));
  }

  // Cart operations
  async getUserCart(userId: number | null, sessionId: string | null): Promise<any[]> {
    const baseQuery = db
      .select({
        id: cartItems.id,
        productId: cartItems.productId,
        quantity: cartItems.quantity,
        userId: cartItems.userId,
        sessionId: cartItems.sessionId,
        createdAt: cartItems.createdAt,
        product: products
      })
      .from(cartItems)
      .innerJoin(products, eq(cartItems.productId, products.id));

    if (userId) {
      return await baseQuery.where(eq(cartItems.userId, userId));
    } else if (sessionId) {
      return await baseQuery.where(eq(cartItems.sessionId, sessionId));
    } else {
      return [];
    }
  }

  async addToCart(cartData: any): Promise<CartItem> {
    const [cartItem] = await db
      .insert(cartItems)
      .values(cartData)
      .returning();
    return cartItem;
  }

  async updateCartItem(id: number, quantity: number): Promise<CartItem | undefined> {
    const [cartItem] = await db
      .update(cartItems)
      .set({ quantity, updatedAt: new Date() })
      .where(eq(cartItems.id, id))
      .returning();
    return cartItem || undefined;
  }

  async removeFromCart(id: number): Promise<void> {
    await db.delete(cartItems).where(eq(cartItems.id, id));
  }

  async clearUserCart(userId: number | null, sessionId: string | null): Promise<void> {
    const conditions = [];
    
    if (userId) {
      conditions.push(eq(cartItems.userId, userId));
    } else if (sessionId) {
      conditions.push(eq(cartItems.sessionId, sessionId));
    }
    
    if (conditions.length > 0) {
      await db.delete(cartItems).where(and(...conditions));
    }
  }
}