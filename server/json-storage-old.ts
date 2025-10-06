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
      // File doesn't exist or is invalid, use default data
      await this.initializeWithSampleData();
    }
  }

  private async saveData(): Promise<void> {
    try {
      await fs.writeFile(this.dataFile, JSON.stringify(this.data, null, 2));
    } catch (error) {
      console.error('Failed to save data to JSON file:', error);
    }
  }

  private async initializeWithSampleData(): Promise<void> {
    // Initialize with sample categories
    this.data.categories = [
      {
        id: "jewelry",
        name: "Jewelry",
        description: "Beautiful handcrafted jewelry",
        image: "/n1.png",
        parentCategoryId: null,
        isActive: true,
        sortOrder: 1,
        createdAt: new Date()
      },
      {
        id: "rings",
        name: "Rings",
        description: "Elegant rings for every occasion",
        image: "/n2.png",
        parentCategoryId: "jewelry",
        isActive: true,
        sortOrder: 1,
        createdAt: new Date()
      },
      {
        id: "necklaces",
        name: "Necklaces",
        description: "Beautiful necklaces and chains",
        image: "/n3.jfif",
        parentCategoryId: "jewelry",
        isActive: true,
        sortOrder: 2,
        createdAt: new Date()
      },
      {
        id: "earrings",
        name: "Earrings",
        description: "Stunning earrings and ear accessories",
        image: "/n4.jfif",
        parentCategoryId: "jewelry",
        isActive: true,
        sortOrder: 3,
        createdAt: new Date()
      }
    ];

    // Initialize with sample products
    this.data.products = [
      {
        id: 1,
        name: "Gold Ring",
        description: "Beautiful 22k gold ring with intricate design",
        price: "25000.00",
        originalPrice: "30000.00",
        categoryId: "rings",
        subcategoryId: null,
        material: "22k Gold",
        weight: "5.2g",
        dimensions: "Ring Size 16",
        purity: "22k",
        inStock: true,
        featured: true,
        rating: "4.8",
        reviewsCount: 42,
        tags: ["gold", "rings", "traditional"] as string[],
        images: ["/nm1.JPG", "/nm2.JPG"] as string[],
        specifications: {
          metal: "22k Gold",
          stone: "None",
          weight: "5.2g",
          size: "16"
        },
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 2,
        name: "Diamond Necklace",
        description: "Elegant diamond necklace with premium quality diamonds",
        price: "85000.00",
        originalPrice: "95000.00",
        categoryId: "necklaces",
        subcategoryId: null,
        material: "18k Gold with Diamonds",
        weight: "15.8g",
        dimensions: "16 inch chain",
        purity: "18k",
        inStock: true,
        featured: true,
        rating: "4.9",
        reviewsCount: 28,
        tags: ["diamond", "necklace", "premium"] as string[],
        images: ["/nm3.JPG", "/nm4.JPG"] as string[],
        specifications: {
          metal: "18k Gold",
          stone: "Diamond",
          weight: "15.8g",
          chain_length: "16 inches"
        },
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 3,
        name: "Pearl Earrings",
        description: "Classic pearl earrings with silver setting",
        price: "8500.00",
        originalPrice: "10000.00",
        categoryId: "earrings",
        subcategoryId: null,
        material: "Silver with Pearls",
        weight: "3.2g",
        dimensions: "1.2cm diameter",
        purity: "925 Silver",
        inStock: true,
        featured: false,
        rating: "4.6",
        reviewsCount: 15,
        tags: ["pearl", "earrings", "silver"] as string[],
        images: ["/nm5.JPG"] as string[],
        specifications: {
          metal: "925 Silver",
          stone: "Pearl",
          weight: "3.2g",
          size: "1.2cm"
        },
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    this.data.counters = {
      users: 1,
      products: 4
    };

    await this.saveData();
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

  async createUser(user: InsertUser): Promise<User> {
    const newUser: User = {
      ...user,
      id: this.data.counters.users++,
      phone: user.phone ?? null,
      address: user.address ?? null,
      city: user.city ?? null,
      state: user.state ?? null,
      pincode: user.pincode ?? null,
      country: user.country ?? "India",
      dateOfBirth: user.dateOfBirth ?? null,
      profileImage: user.profileImage ?? null,
      isActive: user.isActive ?? true,
      lastLogin: user.lastLogin ?? null,
      totalOrders: user.totalOrders ?? 0,
      totalSpent: user.totalSpent ?? "0",
      preferences: user.preferences ? {
        newsletter: user.preferences.newsletter ?? false,
        smsNotifications: user.preferences.smsNotifications ?? false,
        emailNotifications: user.preferences.emailNotifications ?? false,
        favoriteCategories: Array.isArray(user.preferences.favoriteCategories) 
          ? user.preferences.favoriteCategories as string[]
          : []
      } : null,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.data.users.push(newUser);
    await this.saveData();
    return newUser;
  }

  async updateUser(id: number, userData: Partial<InsertUser>): Promise<User | undefined> {
    const userIndex = this.data.users.findIndex(user => user.id === id);
    if (userIndex === -1) return undefined;

    const user = this.data.users[userIndex];
    this.data.users[userIndex] = {
      ...user,
      ...userData,
      preferences: userData.preferences ? {
        newsletter: userData.preferences.newsletter ?? false,
        smsNotifications: userData.preferences.smsNotifications ?? false,
        emailNotifications: userData.preferences.emailNotifications ?? false,
        favoriteCategories: Array.isArray(userData.preferences.favoriteCategories) 
          ? userData.preferences.favoriteCategories as string[]
          : []
      } : user.preferences,
      updatedAt: new Date()
    };
    await this.saveData();
    return this.data.users[userIndex];
  }

  async updateUserStats(userId: number, orderAmount: number): Promise<void> {
    const userIndex = this.data.users.findIndex(user => user.id === userId);
    if (userIndex === -1) return;

    const user = this.data.users[userIndex];
    this.data.users[userIndex] = {
      ...user,
      totalOrders: (user.totalOrders || 0) + 1,
      totalSpent: String(parseFloat(user.totalSpent || '0') + orderAmount),
      lastLogin: new Date(),
      updatedAt: new Date()
    };
    await this.saveData();
  }

  // Product operations
  async getProducts(categoryId?: string, subcategoryId?: string): Promise<Product[]> {
    let products = this.data.products;

    if (subcategoryId) {
      products = products.filter(p => p.categoryId === categoryId && p.subcategoryId === subcategoryId);
    } else if (categoryId) {
      products = products.filter(p => p.categoryId === categoryId);
    }

    return products.sort((a, b) => {
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }

  async getFeaturedProducts(): Promise<Product[]> {
    return this.data.products
      .filter(product => product.featured)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async getProduct(id: number): Promise<Product | undefined> {
    return this.data.products.find(product => product.id === id);
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const newProduct: Product = {
      ...product,
      id: this.data.counters.products++,
      description: product.description ?? null,
      originalPrice: product.originalPrice ?? null,
      categoryId: product.categoryId ?? null,
      subcategoryId: product.subcategoryId ?? null,
      material: product.material ?? null,
      weight: product.weight ?? null,
      dimensions: product.dimensions ?? null,
      purity: product.purity ?? null,
      inStock: product.inStock ?? true,
      featured: product.featured ?? false,
      rating: product.rating ?? "0",
      reviewsCount: product.reviewsCount ?? 0,
      tags: product.tags as string[] | null ?? null,
      images: product.images as string[] | null ?? null,
      specifications: product.specifications ?? null,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.data.products.push(newProduct);
    await this.saveData();
    return newProduct;
  }

  async searchProducts(query: string): Promise<Product[]> {
    const searchTerm = query.toLowerCase();
    return this.data.products.filter(product =>
      product.name.toLowerCase().includes(searchTerm) ||
      product.description?.toLowerCase().includes(searchTerm) ||
      product.tags?.some(tag => tag.toLowerCase().includes(searchTerm))
    );
  }

  // Category operations
  async getCategories(): Promise<Category[]> {
    return this.data.categories
      .filter(category => category.isActive)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  async getCategory(id: string): Promise<Category | undefined> {
    return this.data.categories.find(category => category.id === id);
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const newCategory: Category = {
      ...category,
      description: category.description ?? null,
      image: category.image ?? null,
      parentCategoryId: category.parentCategoryId ?? null,
      isActive: category.isActive ?? true,
      sortOrder: category.sortOrder ?? 0,
      createdAt: new Date()
    };
    this.data.categories.push(newCategory);
    await this.saveData();
    return newCategory;
  }

  // Order operations
  async createOrder(order: InsertOrder): Promise<Order> {
    const newOrder: Order = {
      ...order,
      id: this.data.counters.orders++,
      userId: order.userId ?? null,
      handlingFee: order.handlingFee ?? "0",
      currency: order.currency ?? "INR",
      paymentStatus: order.paymentStatus ?? "pending",
      orderStatus: order.orderStatus ?? "confirmed",
      notes: order.notes ?? null,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.data.orders.push(newOrder);
    await this.saveData();
    return newOrder;
  }

  async createOrderItems(items: InsertOrderItem[]): Promise<OrderItem[]> {
    const newItems: OrderItem[] = items.map(item => ({
      ...item,
      id: this.data.counters.orderItems++,
      productImage: item.productImage ?? null,
      createdAt: new Date()
    }));
    this.data.orderItems.push(...newItems);
    await this.saveData();
    return newItems;
  }

  async getOrder(orderId: string): Promise<Order | undefined> {
    return this.data.orders.find(order => order.orderId === orderId);
  }

  async getUserOrders(userId: number): Promise<Order[]> {
    return this.data.orders
      .filter(order => order.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  // Favorites operations
  async addFavorite(favorite: InsertUserFavorite): Promise<UserFavorite> {
    const newFavorite: UserFavorite = {
      ...favorite,
      id: this.data.counters.userFavorites++,
      userId: favorite.userId ?? null,
      sessionId: favorite.sessionId ?? null,
      createdAt: new Date()
    };
    this.data.userFavorites.push(newFavorite);
    await this.saveData();
    return newFavorite;
  }

  async removeFavorite(userId: number | null, sessionId: string | null, productId: number): Promise<void> {
    let favoriteIndex = -1;
    
    if (userId) {
      favoriteIndex = this.data.userFavorites.findIndex(
        fav => fav.userId === userId && fav.productId === productId
      );
    } else if (sessionId) {
      favoriteIndex = this.data.userFavorites.findIndex(
        fav => fav.sessionId === sessionId && fav.productId === productId
      );
    }

    if (favoriteIndex !== -1) {
      this.data.userFavorites.splice(favoriteIndex, 1);
      await this.saveData();
    }
  }

  async getUserFavorites(userId: number | null, sessionId: string | null): Promise<UserFavorite[]> {
    let favorites: UserFavorite[] = [];
    
    if (userId) {
      favorites = this.data.userFavorites.filter(fav => fav.userId === userId);
    } else if (sessionId) {
      favorites = this.data.userFavorites.filter(fav => fav.sessionId === sessionId);
    }
    
    return favorites.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  // Cart operations
  async addToCart(cartItem: InsertCartItem): Promise<CartItem> {
    const newCartItem: CartItem = {
      ...cartItem,
      id: this.data.counters.cartItems++,
      userId: cartItem.userId ?? null,
      sessionId: cartItem.sessionId ?? null,
      quantity: cartItem.quantity ?? 1,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.data.cartItems.push(newCartItem);
    await this.saveData();
    return newCartItem;
  }

  async updateCartItem(id: number, quantity: number): Promise<CartItem | undefined> {
    const cartItemIndex = this.data.cartItems.findIndex(item => item.id === id);
    if (cartItemIndex === -1) return undefined;

    this.data.cartItems[cartItemIndex] = {
      ...this.data.cartItems[cartItemIndex],
      quantity,
      updatedAt: new Date()
    };
    await this.saveData();
    return this.data.cartItems[cartItemIndex];
  }

  async removeFromCart(id: number): Promise<void> {
    const cartItemIndex = this.data.cartItems.findIndex(item => item.id === id);
    if (cartItemIndex !== -1) {
      this.data.cartItems.splice(cartItemIndex, 1);
      await this.saveData();
    }
  }

  async getUserCart(userId: number | null, sessionId: string | null): Promise<CartItem[]> {
    let cartItems: CartItem[] = [];
    
    if (userId) {
      cartItems = this.data.cartItems.filter(item => item.userId === userId);
    } else if (sessionId) {
      cartItems = this.data.cartItems.filter(item => item.sessionId === sessionId);
    }
    
    return cartItems.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async clearUserCart(userId: number | null, sessionId: string | null): Promise<void> {
    if (userId) {
      this.data.cartItems = this.data.cartItems.filter(item => item.userId !== userId);
    } else if (sessionId) {
      this.data.cartItems = this.data.cartItems.filter(item => item.sessionId !== sessionId);
    }
    await this.saveData();
  }
}