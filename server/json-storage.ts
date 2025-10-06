import fs from 'fs/promises';
import path from 'path';
import { 
  type User, 
  type InsertUser,
  type Product,
  type InsertProduct,
  type Category,
  type InsertCategory,
  type Order,
  type InsertOrder,
  type OrderItem,
  type InsertOrderItem,
  type UserFavorite,
  type InsertUserFavorite,
  type CartItem,
  type InsertCartItem
} from "@shared/schema";
import { IStorage } from "./storage";

interface JsonData {
  users: (User & {
    orders?: Array<{
      orderId: string;
      date: string;
      status: string;
      payment: {
        method: string;
        status: string;
        totalAmount: string;
        currency: string;
      };
      customerInfo: {
        name: string;
        email: string;
        phone: string;
        address: string;
      };
      items: Array<{
        productId: number;
        productName: string;
        price: string;
        quantity: number;
        image: string;
      }>;
    }>;
    cart?: Array<{
      productId: number;
      productName: string;
      price: string;
      quantity: number;
      image: string;
    }>;
  })[];
  products: Product[];
  categories: Category[];
  counters: {
    users: number;
    products: number;
  };
}

export class JsonStorage implements IStorage {
  private dataFile = path.join(process.cwd(), 'data.json');
  private data: JsonData = {
    users: [],
    products: [],
    categories: [],
    counters: {
      users: 1,
      products: 1
    }
  };

  constructor() {
    this.loadData();
  }

  private async loadData(): Promise<void> {
    try {
      const fileContent = await fs.readFile(this.dataFile, 'utf-8');
      this.data = JSON.parse(fileContent);
    } catch (error) {
      console.log('Data file not found, will create on first save');
    }
  }

  private async saveData(): Promise<void> {
    try {
      await fs.writeFile(this.dataFile, JSON.stringify(this.data, null, 2));
    } catch (error) {
      console.error('Failed to save data to JSON file:', error);
    }
  }

  // User operations
  async getUser(id: number): Promise<User | undefined> {
    return this.data.users.find(user => user.id === id);
  }

  async getUserById(id: number): Promise<User | undefined> {
    return this.data.users.find(user => user.id === id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return this.data.users.find(user => user.email === email);
  }

  async createUser(userData: InsertUser): Promise<User> {
    const id = this.data.counters.users++;
    const user: any = {
      id,
      name: userData.name,
      email: userData.email,
      password: (userData as any).password || null,
      address: userData.address || null,
      phone: userData.phone || null,
      city: userData.city || null,
      state: userData.state || null,
      pincode: userData.pincode || null,
      country: userData.country || null,
      dateOfBirth: userData.dateOfBirth || null,
      profileImage: userData.profileImage || null,
      googleId: (userData as any).googleId || null,
      facebookId: (userData as any).facebookId || null,
      provider: (userData as any).provider || 'local',
      providerId: (userData as any).providerId || null,
      emailVerified: (userData as any).emailVerified ?? true,
      isActive: userData.isActive ?? true,
      lastLogin: (userData as any).lastLogin || null,
      totalOrders: 0,
      totalSpent: "0",
      preferences: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      orders: [],
      cart: []
    };
    
    this.data.users.push(user);
    await this.saveData();
    return user;
  }

  async updateUser(id: number, updates: Partial<InsertUser>): Promise<User | undefined> {
    const userIndex = this.data.users.findIndex(user => user.id === id);
    if (userIndex === -1) return undefined;

    // Note: Password hashing should be done before calling updateUser
    // The auth routes handle password hashing with bcrypt before updating
    this.data.users[userIndex] = {
      ...this.data.users[userIndex],
      ...updates,
      updatedAt: new Date()
    };
    
    await this.saveData();
    return this.data.users[userIndex];
  }

  async updateUserStats(userId: number, orderAmount: number): Promise<void> {
    const user = this.data.users.find(u => u.id === userId);
    if (user) {
      user.totalOrders += 1;
      user.totalSpent = (parseFloat(user.totalSpent) + orderAmount).toString();
      await this.saveData();
    }
  }

  // Product operations
  async getProducts(categoryId?: string, subcategoryId?: string): Promise<Product[]> {
    let products = this.data.products;
    
    if (categoryId) {
      products = products.filter(product => product.categoryId === categoryId);
    }
    
    if (subcategoryId) {
      products = products.filter(product => product.subcategoryId === subcategoryId);
    }
    
    return products;
  }

  async getProduct(id: number): Promise<Product | undefined> {
    return this.data.products.find(product => product.id === id);
  }

  async getFeaturedProducts(): Promise<Product[]> {
    return this.data.products.filter(product => product.featured);
  }

  // Category operations
  async getCategories(): Promise<Category[]> {
    return this.data.categories;
  }

  async getCategory(id: string): Promise<Category | undefined> {
    return this.data.categories.find(category => category.id === id);
  }

  // Cart operations with user-centric approach
  async getUserCart(userId: number | null, sessionId: string | null): Promise<CartItem[]> {
    if (!userId) return [];
    
    const user = this.data.users.find(u => u.id === userId);
    if (!user || !user.cart) return [];
    
    return user.cart.map((item, index) => ({
      id: index + 1,
      userId: userId,
      sessionId: null,
      productId: item.productId,
      quantity: item.quantity,
      createdAt: new Date(),
      updatedAt: new Date()
    }));
  }

  async addToCart(cartItemData: InsertCartItem): Promise<CartItem> {
    if (!cartItemData.userId) {
      throw new Error('User ID is required for cart operations');
    }
    
    const user = this.data.users.find(u => u.id === cartItemData.userId);
    if (!user) {
      throw new Error('User not found');
    }
    
    if (!user.cart) {
      user.cart = [];
    }
    
    const product = this.data.products.find(p => p.id === cartItemData.productId);
    if (!product) {
      throw new Error('Product not found');
    }
    
    const existingIndex = user.cart.findIndex(item => item.productId === cartItemData.productId);
    
    if (existingIndex >= 0) {
      user.cart[existingIndex].quantity += cartItemData.quantity || 1;
    } else {
      user.cart.push({
        productId: cartItemData.productId,
        productName: product.name,
        price: `₹${product.price}`,
        quantity: cartItemData.quantity || 1,
        image: product.images?.[0] || ''
      });
    }
    
    await this.saveData();
    
    return {
      id: user.cart.length,
      userId: cartItemData.userId,
      sessionId: cartItemData.sessionId,
      productId: cartItemData.productId,
      quantity: cartItemData.quantity || 1,
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  async updateCartItem(cartItemId: number, quantity: number): Promise<CartItem | undefined> {
    // Find user with the cart item and update
    for (const user of this.data.users) {
      if (user.cart && user.cart[cartItemId - 1]) {
        user.cart[cartItemId - 1].quantity = quantity;
        await this.saveData();
        
        return {
          id: cartItemId,
          userId: user.id,
          sessionId: null,
          productId: user.cart[cartItemId - 1].productId,
          quantity: quantity,
          createdAt: new Date(),
          updatedAt: new Date()
        };
      }
    }
    return undefined;
  }

  async removeFromCart(cartItemId: number): Promise<void> {
    for (const user of this.data.users) {
      if (user.cart && user.cart.length >= cartItemId) {
        user.cart.splice(cartItemId - 1, 1);
        await this.saveData();
        return;
      }
    }
  }

  async clearUserCart(userId: number | null, sessionId: string | null): Promise<void> {
    if (!userId) return;
    
    const user = this.data.users.find(u => u.id === userId);
    if (user) {
      user.cart = [];
      await this.saveData();
    }
  }

  // Order operations with user-centric approach
  async createOrder(orderData: InsertOrder): Promise<Order> {
    const order: Order = {
      id: Date.now(), // Simple ID generation
      ...orderData,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Also add to user's orders if userId exists
    if (orderData.customerEmail) {
      const user = this.data.users.find(u => u.email === orderData.customerEmail);
      if (user) {
        if (!user.orders) user.orders = [];
        
        user.orders.push({
          orderId: orderData.orderId,
          date: new Date().toISOString(),
          status: orderData.orderStatus || 'confirmed',
          payment: {
            method: orderData.paymentMethod,
            status: orderData.paymentStatus || 'pending',
            totalAmount: orderData.totalAmount,
            currency: orderData.currency || 'INR'
          },
          customerInfo: {
            name: orderData.customerName,
            email: orderData.customerEmail,
            phone: orderData.customerPhone,
            address: orderData.customerAddress
          },
          items: [] // Will be populated by createOrderItems
        });
        
        await this.saveData();
      }
    }
    
    return order;
  }

  async createOrderItems(orderItemsData: InsertOrderItem[]): Promise<OrderItem[]> {
    const orderItems: OrderItem[] = orderItemsData.map((item, index) => ({
      id: Date.now() + index,
      orderId: item.orderId,
      productId: item.productId,
      quantity: item.quantity,
      productName: item.productName,
      productImage: item.productImage || null,
      unitPrice: item.unitPrice,
      totalPrice: item.totalPrice,
      createdAt: new Date()
    }));

    // Add items to user's order
    if (orderItemsData.length > 0) {
      const firstItem = orderItemsData[0];
      // Find user by matching recent order
      for (const user of this.data.users) {
        if (user.orders && user.orders.length > 0) {
          const recentOrder = user.orders[user.orders.length - 1];
          // Add items to the most recent order
          recentOrder.items = orderItemsData.map(item => ({
            productId: item.productId,
            productName: item.productName,
            price: item.unitPrice,
            quantity: item.quantity,
            image: item.productImage || ''
          }));
          
          await this.saveData();
          break;
        }
      }
    }

    return orderItems;
  }

  async getOrder(orderId: string): Promise<Order | undefined> {
    // Search in user orders
    for (const user of this.data.users) {
      if (user.orders) {
        const order = user.orders.find(o => o.orderId === orderId);
        if (order) {
          return {
            id: Date.now(),
            orderId: order.orderId,
            userId: user.id,
            customerName: user.name,
            customerEmail: user.email,
            customerPhone: user.phone || '',
            customerAddress: user.address || '',
            subtotal: order.payment.totalAmount,
            handlingFee: "0",
            totalAmount: order.payment.totalAmount,
            currency: order.payment.currency,
            paymentMethod: order.payment.method,
            paymentStatus: order.payment.status,
            orderStatus: order.status,
            notes: null,
            createdAt: new Date(order.date),
            updatedAt: new Date(order.date)
          } as Order;
        }
      }
    }
    return undefined;
  }

  async getUserOrders(userId: number): Promise<Order[]> {
    const user = this.data.users.find(u => u.id === userId);
    if (!user || !user.orders) return [];
    
    return user.orders.map(order => ({
      id: Date.now(),
      orderId: order.orderId,
      userId: user.id,
      customerName: user.name,
      customerEmail: user.email,
      customerPhone: user.phone || '',
      customerAddress: user.address || '',
      subtotal: order.payment.totalAmount,
      handlingFee: "0",
      totalAmount: order.payment.totalAmount,
      currency: order.payment.currency,
      paymentMethod: order.payment.method,
      paymentStatus: order.payment.status,
      orderStatus: order.status,
      notes: null,
      createdAt: new Date(order.date),
      updatedAt: new Date(order.date)
    })) as Order[];
  }

  async getOrderItems(orderId: number): Promise<OrderItem[]> {
    for (const user of this.data.users) {
      if (user.orders) {
        for (const order of user.orders) {
          if (order.items && order.items.length > 0) {
            return order.items.map((item, index) => ({
              id: Date.now() + index,
              orderId: orderId,
              productId: item.productId,
              quantity: item.quantity,
              productName: item.productName,
              productImage: item.image,
              unitPrice: item.price,
              totalPrice: (parseFloat(item.price.replace(/[₹,]/g, '')) * item.quantity).toString(),
              createdAt: new Date()
            })) as OrderItem[];
          }
        }
      }
    }
    return [];
  }

  // Product management methods (required by IStorage interface)
  async createProduct(productData: InsertProduct): Promise<Product> {
    const id = this.data.counters.products++;
    const product: Product = {
      id,
      ...productData,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    this.data.products.push(product);
    await this.saveData();
    return product;
  }

  async searchProducts(query: string): Promise<Product[]> {
    const searchTerm = query.toLowerCase();
    return this.data.products.filter(product => 
      product.name.toLowerCase().includes(searchTerm) ||
      product.description.toLowerCase().includes(searchTerm) ||
      product.tags.some(tag => tag.toLowerCase().includes(searchTerm))
    );
  }

  async createCategory(categoryData: InsertCategory): Promise<Category> {
    const category: Category = {
      ...categoryData,
      createdAt: new Date()
    };
    
    this.data.categories.push(category);
    await this.saveData();
    return category;
  }

  // Simplified favorites (not used in user-centric model but required by interface)
  async getUserFavorites(userId: number | null, sessionId: string | null): Promise<UserFavorite[]> {
    return []; // Simplified - can be enhanced later
  }

  async addFavorite(favoriteData: InsertUserFavorite): Promise<UserFavorite> {
    return {
      id: 1,
      ...favoriteData,
      createdAt: new Date()
    } as UserFavorite;
  }

  async removeFavorite(userId: number | null, sessionId: string | null, productId: number): Promise<void> {
    // Simplified implementation
  }
}