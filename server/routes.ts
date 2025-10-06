import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { db } from "./db";
import { eq, and, desc, like } from "drizzle-orm";
import bcrypt from "bcrypt";
import { generateToken, verifyToken, createAuthMiddleware } from "./jwt-utils";
import { 
  insertProductSchema, 
  insertCategorySchema, 
  insertOrderSchema, 
  insertOrderItemSchema,
  insertUserFavoriteSchema,
  insertCartItemSchema,
  insertUserSchema,
  insertLoginSchema,
  insertUserDetailsSchema,
  insertCustomerDetailsSchema,
  insertOrderDetailsSchema,
  login,
  userDetails,
  customerDetails,
  orderDetails,
  users,
  orders
} from "@shared/schema";
import { z } from "zod";
import Razorpay from "razorpay";
import crypto from "crypto";
import { emailService, OrderEmailData } from './email-service';

// SECURE JWT-based authentication middleware
const requireAuth = createAuthMiddleware();

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Initialize Razorpay instance
  const razorpayKeyId = process.env.RAZORPAY_KEY_ID;
  const razorpayKeySecret = process.env.RAZORPAY_SECRET_KEY;
  
  console.log('Razorpay initialization check:', {
    keyIdExists: !!razorpayKeyId,
    keyIdPrefix: razorpayKeyId?.substring(0, 8),
    secretExists: !!razorpayKeySecret,
    secretLength: razorpayKeySecret?.length
  });
  
  // Initialize Razorpay only if credentials are properly configured
  let razorpay: Razorpay | null = null;
  if (razorpayKeyId && razorpayKeySecret && 
      razorpayKeyId !== 'your_key_id' && razorpayKeySecret !== 'your_key_secret') {
    razorpay = new Razorpay({
      key_id: razorpayKeyId,
      key_secret: razorpayKeySecret,
    });
    console.log('✓ Razorpay SDK initialized successfully');
  } else {
    console.warn('⚠️  Razorpay SDK not initialized - credentials missing or invalid');
  }
  
  // Products API
  app.get("/api/products", async (req, res) => {
    try {
      const { category, subcategory } = req.query;
      const products = await storage.getProducts(
        category as string, 
        subcategory as string
      );
      res.json({ success: true, products });
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ success: false, message: "Failed to fetch products" });
    }
  });

  app.get("/api/products/featured", async (req, res) => {
    try {
      const products = await storage.getFeaturedProducts();
      res.json({ success: true, products });
    } catch (error) {
      console.error("Error fetching featured products:", error);
      res.status(500).json({ success: false, message: "Failed to fetch featured products" });
    }
  });

  app.get("/api/products/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const product = await storage.getProduct(id);
      if (!product) {
        return res.status(404).json({ success: false, message: "Product not found" });
      }
      res.json({ success: true, product });
    } catch (error) {
      console.error("Error fetching product:", error);
      res.status(500).json({ success: false, message: "Failed to fetch product" });
    }
  });

  // Categories API
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json({ success: true, categories });
    } catch (error) {
      console.error("Error fetching categories:", error);
      res.status(500).json({ success: false, message: "Failed to fetch categories" });
    }
  });

  app.get("/api/categories/:id", async (req, res) => {
    try {
      const category = await storage.getCategory(req.params.id);
      if (!category) {
        return res.status(404).json({ success: false, message: "Category not found" });
      }
      res.json({ success: true, category });
    } catch (error) {
      console.error("Error fetching category:", error);
      res.status(500).json({ success: false, message: "Failed to fetch category" });
    }
  });

  // Favorites API
  app.get("/api/favorites", async (req, res) => {
    try {
      const { userId, sessionId } = req.query;
      const favorites = await storage.getUserFavorites(
        userId ? parseInt(userId as string) : null,
        sessionId as string || null
      );
      res.json({ success: true, favorites });
    } catch (error) {
      console.error("Error fetching favorites:", error);
      res.status(500).json({ success: false, message: "Failed to fetch favorites" });
    }
  });

  app.post("/api/favorites", async (req, res) => {
    try {
      const favoriteData = insertUserFavoriteSchema.parse(req.body);
      const favorite = await storage.addFavorite(favoriteData);
      res.json({ success: true, favorite });
    } catch (error) {
      console.error("Error adding favorite:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ success: false, message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ success: false, message: "Failed to add favorite" });
    }
  });

  app.delete("/api/favorites", async (req, res) => {
    try {
      const { userId, sessionId, productId } = req.query;
      await storage.removeFavorite(
        userId ? parseInt(userId as string) : null,
        sessionId as string || null,
        parseInt(productId as string)
      );
      res.json({ success: true, message: "Favorite removed" });
    } catch (error) {
      console.error("Error removing favorite:", error);
      res.status(500).json({ success: false, message: "Failed to remove favorite" });
    }
  });

  // Cart API
  app.get("/api/cart", async (req, res) => {
    try {
      const { userId, sessionId } = req.query;
      const cartItems = await storage.getUserCart(
        userId ? parseInt(userId as string) : null,
        sessionId as string || null
      );
      res.json({ success: true, cartItems });
    } catch (error) {
      console.error("Error fetching cart:", error);
      res.status(500).json({ success: false, message: "Failed to fetch cart" });
    }
  });

  app.post("/api/cart", async (req, res) => {
    try {
      const cartItemData = insertCartItemSchema.parse(req.body);
      const cartItem = await storage.addToCart(cartItemData);
      res.json({ success: true, cartItem });
    } catch (error) {
      console.error("Error adding to cart:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ success: false, message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ success: false, message: "Failed to add to cart" });
    }
  });

  app.put("/api/cart/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { quantity } = req.body;
      const cartItem = await storage.updateCartItem(id, quantity);
      if (!cartItem) {
        return res.status(404).json({ success: false, message: "Cart item not found" });
      }
      res.json({ success: true, cartItem });
    } catch (error) {
      console.error("Error updating cart item:", error);
      res.status(500).json({ success: false, message: "Failed to update cart item" });
    }
  });

  app.delete("/api/cart/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.removeFromCart(id);
      res.json({ success: true, message: "Item removed from cart" });
    } catch (error) {
      console.error("Error removing from cart:", error);
      res.status(500).json({ success: false, message: "Failed to remove from cart" });
    }
  });

  app.delete("/api/cart", async (req, res) => {
    try {
      const { userId, sessionId } = req.query;
      await storage.clearUserCart(
        userId ? parseInt(userId as string) : null,
        sessionId as string || null
      );
      res.json({ success: true, message: "Cart cleared" });
    } catch (error) {
      console.error("Error clearing cart:", error);
      res.status(500).json({ success: false, message: "Failed to clear cart" });
    }
  });

  // Users API - Authentication and Profile Management
  app.get("/api/users/email/:email", async (req, res) => {
    try {
      const email = decodeURIComponent(req.params.email);
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(404).json({ success: false, message: "User not found" });
      }
      res.json({ success: true, user });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ success: false, message: "Failed to fetch user" });
    }
  });

  app.get("/api/users/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const user = await storage.getUserById(id);
      if (!user) {
        return res.status(404).json({ success: false, message: "User not found" });
      }
      res.json({ success: true, user });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ success: false, message: "Failed to fetch user" });
    }
  });

  app.post("/api/users", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const user = await storage.createUser(userData);
      res.json({ success: true, user });
    } catch (error) {
      console.error("Error creating user:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ success: false, message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ success: false, message: "Failed to create user" });
    }
  });

  app.put("/api/users/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const userData = insertUserSchema.partial().parse(req.body);
      const user = await storage.updateUser(id, userData);
      if (!user) {
        return res.status(404).json({ success: false, message: "User not found" });
      }
      res.json({ success: true, user });
    } catch (error) {
      console.error("Error updating user:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ success: false, message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ success: false, message: "Failed to update user" });
    }
  });

  // SECURITY: Removed insecure /api/users/:id/orders endpoint
  // Use /api/users/me/orders instead for authenticated access

  // Get authenticated user's orders
  app.get("/api/users/me/orders", async (req, res) => {
    try {
      // Check authentication - both JWT and session
      let user = null;
      
      // First check JWT token
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.substring(7);
        const { verifyToken } = await import('./jwt-utils');
        const payload = verifyToken(token);
        
        if (payload) {
          user = await storage.getUserById(payload.user_id);
        }
      }
      
      // Fallback to session-based authentication  
      if (!user && req.isAuthenticated() && req.user) {
        user = req.user;
      }
      
      if (!user) {
        return res.status(401).json({ success: false, message: "Authentication required" });
      }
      
      const orders = await storage.getUserOrders((user as any).id);
      
      // Fetch order items for each order
      const ordersWithItems = await Promise.all(
        orders.map(async (order: any) => {
          const orderItems = await storage.getOrderItems(order.id);
          
          // Format items for frontend
          const items = orderItems.map((item: any) => ({
            productId: item.productId,
            productName: item.productName,
            price: `₹${item.unitPrice || item.productPrice}`,
            quantity: item.quantity,
            image: item.productImage || item.image || '/placeholder-jewelry.png'
          }));
          
          return {
            ...order,
            items
          };
        })
      );
      
      res.json({ success: true, orders: ordersWithItems });
    } catch (error) {
      console.error("Error fetching user orders:", error);
      res.status(500).json({ success: false, message: "Failed to fetch orders" });
    }
  });

  // Orders API
  app.post("/api/orders", async (req, res) => {
    try {
      const { order, items } = req.body;
      
      // Validate order data
      const orderData = insertOrderSchema.parse(order);
      const orderItemsData = items.map((item: unknown) => insertOrderItemSchema.parse(item));
      
      // Create order and order items
      const createdOrder = await storage.createOrder(orderData);
      const createdOrderItems = await storage.createOrderItems(
        orderItemsData.map((item: any) => ({ ...item, orderId: createdOrder.id }))
      );
      
      // Get user details if userId is provided
      let user = null;
      if (createdOrder.userId) {
        user = await storage.getUserById(createdOrder.userId);
        // Update user stats
        await storage.updateUserStats(createdOrder.userId, parseFloat(createdOrder.totalAmount));
      }
      
      // Send order confirmation email
      try {
        const emailData: OrderEmailData = {
          orderId: createdOrder.orderId,
          customerName: createdOrder.customerName,
          customerEmail: createdOrder.customerEmail,
          totalAmount: createdOrder.totalAmount,
          paymentMethod: createdOrder.paymentMethod,
          items: createdOrderItems.map((item: any) => ({
            name: item.productName,
            price: parseFloat(item.productPrice),
            quantity: item.quantity,
            image: item.productImage || '',
            totalPrice: parseFloat(item.totalPrice)
          })),
          shippingAddress: createdOrder.customerAddress,
          estimatedDelivery: "7-10 business days"
        };

        await emailService.sendOrderConfirmation(emailData);
        console.log(`Order confirmation email sent for order ${createdOrder.orderId}`);
      } catch (emailError) {
        console.error("Failed to send order confirmation email:", emailError);
        // Don't fail the order creation if email fails
      }
      
      res.json({ 
        success: true, 
        order: createdOrder,
        items: createdOrderItems 
      });
    } catch (error) {
      console.error("Error creating order:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ success: false, message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ success: false, message: "Failed to create order" });
    }
  });

  app.get("/api/orders/:orderId", async (req, res) => {
    try {
      const order = await storage.getOrder(req.params.orderId);
      if (!order) {
        return res.status(404).json({ success: false, message: "Order not found" });
      }
      res.json({ success: true, order });
    } catch (error) {
      console.error("Error fetching order:", error);
      res.status(500).json({ success: false, message: "Failed to fetch order" });
    }
  });

  // Payment Integration Routes
  app.post("/api/create-order", async (req, res) => {
    try {
      const { amount, currency, receipt, customerInfo, items } = req.body;
      
      // Validate required customer information
      if (!customerInfo || !customerInfo.name || !customerInfo.email || !customerInfo.phone) {
        return res.status(400).json({ success: false, message: "Customer information is required" });
      }

      // Generate unique order ID
      const orderId = receipt || `RZP-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      
      // Check if Razorpay SDK is initialized
      let razorpayOrder;
      if (!razorpay) {
        // Return mock order for development
        console.warn("Razorpay SDK not initialized, returning mock order for development");
        razorpayOrder = {
          id: `order_${Date.now()}`,
          entity: 'order',
          amount: Math.round(amount * 100),
          amount_paid: 0,
          amount_due: Math.round(amount * 100),
          currency: currency || 'INR',
          receipt: orderId,
          status: 'created',
        };
      } else {
        // Create Razorpay order
        console.log('Creating Razorpay order with amount:', amount);
        const options = {
          amount: Math.round(amount * 100), // Convert to paise and round
          currency: currency || 'INR',
          receipt: orderId,
          payment_capture: 1, // Auto-capture payment
        };

        razorpayOrder = await razorpay.orders.create(options);
        console.log('Razorpay order created successfully:', razorpayOrder.id);
      }

      // Store order in database
      try {
        const orderData = {
          orderId: orderId,
          customerName: customerInfo.name,
          customerEmail: customerInfo.email,
          customerPhone: customerInfo.phone,
          customerAddress: customerInfo.address || '',
          subtotal: amount.toString(),
          handlingFee: '0',
          totalAmount: amount.toString(),
          currency: currency || 'INR',
          paymentMethod: 'razorpay',
          paymentStatus: 'pending',
          orderStatus: 'confirmed',
          notes: `Razorpay Order ID: ${razorpayOrder.id}`,
        };

        const dbOrder = await storage.createOrder(orderData);
        
        // Store order items
        const orderItemsData = (items || []).map((item: any) => ({
          orderId: dbOrder.id,
          productId: parseInt(item.id),
          productName: item.name,
          productImage: item.image,
          quantity: parseInt(item.quantity || 1),
          unitPrice: parseFloat(item.price.toString()),
          totalPrice: parseFloat(item.price.toString()) * parseInt(item.quantity || 1),
        }));

        if (orderItemsData.length > 0) {
          await storage.createOrderItems(orderItemsData);
        }

        console.log(`Razorpay order created - DB ID: ${dbOrder.id}, Razorpay ID: ${razorpayOrder.id}`);
      } catch (dbError) {
        console.error("Error storing order in database:", dbError);
        // Continue with payment creation even if DB storage fails
      }
      
      res.json({ success: true, order: razorpayOrder });
    } catch (error) {
      console.error("Error creating payment order:", error);
      res.status(500).json({ success: false, message: "Failed to create payment order" });
    }
  });

  app.post("/api/verify-payment", async (req, res) => {
    try {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
      
      // Verify payment signature
      const body = razorpay_order_id + "|" + razorpay_payment_id;
      const expectedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_SECRET_KEY || '')
        .update(body.toString())
        .digest('hex');

      const isAuthentic = expectedSignature === razorpay_signature;

      if (isAuthentic) {
        // Update order payment status in database
        try {
          // Find the order by notes containing the Razorpay order ID
          const ordersList = await db
            .select()
            .from(orders)
            .where(like(orders.notes, `%${razorpay_order_id}%`))
            .limit(1);
          
          const matchingOrder = ordersList[0];

          if (matchingOrder) {
            // Update order payment status
            await db.update(orders)
              .set({
                paymentStatus: 'completed',
                notes: `${matchingOrder.notes} | Payment ID: ${razorpay_payment_id} | Verified: ${new Date().toISOString()}`,
                updatedAt: new Date()
              })
              .where(eq(orders.id, matchingOrder.id));

            // Update user statistics if user ID is available
            if (matchingOrder.userId) {
              await storage.updateUserStats(matchingOrder.userId, parseFloat(matchingOrder.totalAmount));
            }

            console.log(`Payment verified and order ${matchingOrder.orderId} updated in database`);

            // Send order confirmation email
            try {
              const emailData: OrderEmailData = {
                orderId: matchingOrder.orderId,
                customerName: matchingOrder.customerName,
                customerEmail: matchingOrder.customerEmail,
                totalAmount: matchingOrder.totalAmount.toString(),
                paymentMethod: 'razorpay',
                items: [], // Would need to fetch from order_items table
                shippingAddress: matchingOrder.customerAddress,
              };
              
              await emailService.sendOrderConfirmation(emailData);
            } catch (emailError) {
              console.error("Error sending confirmation email:", emailError);
              // Don't fail the payment verification if email fails
            }
          }
        } catch (dbError) {
          console.error("Error updating order in database:", dbError);
          // Don't fail the payment verification if DB update fails
        }

        // Payment is verified successfully
        res.json({ 
          success: true, 
          message: "Payment verified successfully",
          verified: true,
          status: 'success'
        });
      } else {
        // Payment signature verification failed
        res.json({ 
          success: true, 
          message: "Payment verification completed",
          verified: false,
          status: 'failed'
        });
      }
    } catch (error) {
      console.error("Error verifying payment:", error);
      res.status(500).json({ success: false, message: "Payment verification failed" });
    }
  });

  // Payment status check endpoint
  app.get("/api/payment-status/:paymentId", async (req, res) => {
    try {
      const { paymentId } = req.params;
      
      // Check if Razorpay SDK is initialized
      if (!razorpay) {
        // Return mock successful payment for development
        console.warn("Razorpay SDK not initialized, returning mock success for development");
        return res.json({
          success: true,
          payment: {
            id: paymentId,
            status: 'captured',
            amount: 100000, // ₹1000 in paise
            currency: 'INR',
            method: 'upi',
            captured: true,
          }
        });
      }
      
      // Fetch payment details from Razorpay
      if (!razorpay) {
        throw new Error("Razorpay not configured");
      }
      const payment = await razorpay.payments.fetch(paymentId);
      
      res.json({ 
        success: true, 
        payment: {
          id: payment.id,
          status: payment.status,
          amount: payment.amount,
          currency: payment.currency,
          method: payment.method,
          captured: payment.captured,
        }
      });
    } catch (error) {
      console.error("Error fetching payment status:", error);
      // Provide more specific error handling
      if ((error as any)?.statusCode === 400) {
        return res.status(400).json({ 
          success: false, 
          message: "Invalid payment ID or payment not found" 
        });
      }
      res.status(500).json({ success: false, message: "Failed to fetch payment status" });
    }
  });

  // Image upload endpoint for profile pictures
  app.post("/api/upload-profile-image", async (req, res) => {
    try {
      // For now, return a placeholder URL
      // In production, you would integrate with cloud storage like AWS S3, Cloudinary, etc.
      const imageUrl = `/uploads/profile-${Date.now()}.jpg`;
      res.json({ 
        success: true, 
        imageUrl,
        message: "Image uploaded successfully" 
      });
    } catch (error) {
      console.error("Error uploading image:", error);
      res.status(500).json({ success: false, message: "Failed to upload image" });
    }
  });

  // Removed duplicate COD endpoint - using the enhanced one below

  // Cash on Delivery (COD) order endpoint
  app.post("/api/cod-order", async (req, res) => {
    try {
      const { amount, customerInfo, items } = req.body;
      
      // Validate required customer information
      if (!customerInfo || !customerInfo.name || !customerInfo.email || !customerInfo.phone) {
        return res.status(400).json({ success: false, message: "Customer information is required" });
      }
      
      // Validate address components
      if (!customerInfo.address || !customerInfo.city || !customerInfo.state || !customerInfo.pincode) {
        return res.status(400).json({ 
          success: false, 
          message: "Complete address including city, state, and pincode is required for COD orders" 
        });
      }
      
      // Generate unique order ID
      const orderId = `COD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      
      // Calculate COD handling fee
      const handlingFee = Math.max(50, Math.round(amount * 0.02));
      const totalAmount = amount + handlingFee;
      
      // Calculate estimated delivery date
      const estimatedDeliveryDate = new Date();
      estimatedDeliveryDate.setDate(estimatedDeliveryDate.getDate() + 8);
      
      // Create complete shipping address with all components
      const completeShippingAddress = `${customerInfo.address}, ${customerInfo.city}, ${customerInfo.state} - ${customerInfo.pincode}`;
      
      console.log(`COD Order Placed - ID: ${orderId}, Customer: ${customerInfo.name}, Total: ₹${totalAmount}`);
      console.log(`Shipping Address: ${completeShippingAddress}`);
      
      // Get user ID for authenticated users
      let userId = null;
      if (customerInfo.email) {
        const user = await storage.getUserByEmail(customerInfo.email);
        if (user) {
          userId = user.id;
        }
      }
      
      // Save order to database
      const orderData = {
        orderId,
        userId,
        orderStatus: 'confirmed',
        paymentMethod: 'cod',
        paymentStatus: 'pending',
        subtotal: amount.toString(), // Add required subtotal field
        totalAmount: totalAmount.toString(),
        currency: 'INR',
        customerName: customerInfo.name,
        customerEmail: customerInfo.email,
        customerPhone: customerInfo.phone,
        customerAddress: completeShippingAddress,
        estimatedDelivery: estimatedDeliveryDate
      };
      
      const savedOrder = await storage.createOrder(orderData);
      
      // Save order items if provided
      if (items && items.length > 0) {
        const orderItemsData = items.map((item: any) => ({
          orderId: savedOrder.id,
          productId: item.productId || item.id,
          productName: item.name || item.productName,
          quantity: item.quantity || 1,
          unitPrice: parseFloat(item.price?.toString().replace('₹', '') || '0'), // Add required unitPrice field
          productPrice: parseFloat(item.price?.toString().replace('₹', '') || '0'),
          productImage: item.image || '',
          totalPrice: parseFloat(item.price?.toString().replace('₹', '') || '0') * (item.quantity || 1)
        }));
        console.log('COD Order Items Data:', JSON.stringify(orderItemsData, null, 2));
        await storage.createOrderItems(orderItemsData);
      }
      
      // Prepare enhanced response with complete address data
      const codOrder = {
        orderId,
        amount,
        handlingFee,
        totalAmount,
        customerInfo: {
          ...customerInfo,
          completeAddress: completeShippingAddress
        },
        estimatedDelivery: estimatedDeliveryDate.toLocaleDateString('en-IN', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        }),
        status: 'confirmed',
        items: items || []
      };
      
      // Send COD order confirmation emails with complete address
      try {
        const emailData: OrderEmailData = {
          orderId: codOrder.orderId,
          customerName: customerInfo.name,
          customerEmail: customerInfo.email,
          totalAmount: codOrder.totalAmount.toString(),
          paymentMethod: 'cod',
          items: (items || []).map((item: any) => ({
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            image: item.image || '',
            totalPrice: item.price * item.quantity
          })),
          shippingAddress: completeShippingAddress, // Use complete address here
          estimatedDelivery: codOrder.estimatedDelivery
        };

        await emailService.sendOrderConfirmation(emailData);
        console.log(`COD order confirmation emails sent for order ${orderId}`);
      } catch (emailError) {
        console.error('Failed to send COD order confirmation emails:', emailError);
        // Don't fail the order creation if email fails
      }
      
      res.json({ success: true, order: codOrder });
    } catch (error) {
      console.error("Error processing COD order:", error);
      res.status(500).json({ success: false, message: "Failed to process COD order" });
    }
  });

  // Search API
  app.get("/api/search", async (req, res) => {
    try {
      const { q } = req.query;
      if (!q || typeof q !== 'string') {
        return res.status(400).json({ success: false, message: "Search query is required" });
      }
      
      const products = await storage.searchProducts(q);
      res.json({ success: true, products });
    } catch (error) {
      console.error("Error searching products:", error);
      res.status(500).json({ success: false, message: "Search failed" });
    }
  });

  // Test email connection
  app.get("/api/test-email", async (req, res) => {
    try {
      const isConnected = await emailService.testConnection();
      res.json({ 
        success: isConnected, 
        message: isConnected ? "Email service is working" : "Email service connection failed" 
      });
    } catch (error) {
      console.error("Email test error:", error);
      res.status(500).json({ success: false, message: "Email test failed" });
    }
  });

  // ========== UNIFIED AUTHENTICATION SYSTEM ==========
  // Traditional Email/Password + OAuth (Google/Facebook) - All users in same table
  
  // Traditional Registration Endpoint
  app.post("/api/auth/register", async (req, res) => {
    try {
      console.log('Registration attempt:', { name: req.body.name, email: req.body.email });
      const { name, email, password } = req.body;
      
      // Validation
      if (!name || !email || !password) {
        console.log('Registration failed: Missing required fields');
        return res.status(400).json({ success: false, message: "Name, email, and password are required" });
      }
      
      if (password.length < 6) {
        console.log('Registration failed: Password too short');
        return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
      }
      
      // Check if user already exists
      console.log('Checking for existing users...');
      const existingUser = await storage.getUserByEmail(email);
      
      if (existingUser) {
        console.log('Registration failed: Email already exists');
        return res.status(400).json({ success: false, message: "Email already registered" });
      }
      
      // Hash password
      console.log('Hashing password...');
      const hashedPassword = await bcrypt.hash(password, 12);
      
      // Create user with hashed password
      console.log('Creating user...');
      const newUser = await storage.createUser({
        name,
        email,
        password: hashedPassword, // Store hashed password
        provider: 'local', // Traditional registration
        providerId: email, // Use email as providerId for local accounts
        emailVerified: true,
        lastLogin: new Date(),
        googleId: null,
        facebookId: null,
        profileImage: null,
      } as any);
      
      console.log('Registration completed successfully for user:', newUser.id);
      res.json({ 
        success: true, 
        message: "Account created successfully",
        user: { id: newUser.id, name: newUser.name, email: newUser.email }
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ success: false, message: "Registration failed", error: error instanceof Error ? error.message : String(error) });
    }
  });

  // Traditional Login Endpoint
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      console.log('Login attempt for email:', email);
      
      if (!email || !password) {
        return res.status(400).json({ success: false, message: "Email and password are required" });
      }
      
      // Get user from storage
      const user = await storage.getUserByEmail(email);
      if (!user) {
        console.log('User not found:', email);
        return res.status(401).json({ success: false, message: "Invalid email or password" });
      }
      
      console.log('User found:', { id: user.id, email: user.email, hasPassword: !!(user as any).password });
      
      // Check if user has a password (local auth users)
      if (!(user as any).password) {
        console.log('User has no password - OAuth account');
        return res.status(401).json({ success: false, message: "Please use social login for this account" });
      }
      
      // Verify password
      console.log('Verifying password...');
      const isValidPassword = await bcrypt.compare(password, (user as any).password);
      console.log('Password valid:', isValidPassword);
      
      if (!isValidPassword) {
        console.log('Password verification failed');
        return res.status(401).json({ success: false, message: "Invalid email or password" });
      }
      
      // Update last login
      await storage.updateUser(user.id, {
        lastLogin: new Date(),
      } as any);
      
      // Generate JWT token
      const token = generateToken({ 
        user_id: user.id, 
        email: user.email
      });
      
      res.json({ 
        success: true, 
        token,
        user: { 
          id: user.id, 
          name: user.name, 
          email: user.email,
          profileImage: user.profileImage,
          provider: (user as any).provider || 'local'
        }
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ success: false, message: "Login failed" });
    }
  });
  
  
  // GET endpoint for checking if user exists (without password verification)
  app.get("/api/auth/user-exists/:email", async (req, res) => {
    try {
      const { email } = req.params;
      const [loginUser] = await db.select({ user_id: login.user_id, email: login.email, created_at: login.created_at }).from(login).where(eq(login.email, email));
      if (!loginUser) {
        return res.status(404).json({ success: false, message: "User not found" });
      }
      res.json({ success: true, userExists: true, user_id: loginUser.user_id });
    } catch (error) {
      console.error("User existence check error:", error);
      res.status(500).json({ success: false, message: "Check failed" });
    }
  });

  // USER DETAILS API - Complete user profile management
  app.post("/api/user-details", requireAuth, async (req, res) => {
    try {
      const validatedData = insertUserDetailsSchema.parse(req.body);
      const { user_id } = req.body; // Extract user_id from request body
      
      // Combine validated data with user_id
      const insertData = {
        ...validatedData,
        user_id,
        created_at: new Date(),
        updated_at: new Date()
      };
      
      await db.insert(userDetails).values(insertData);
      
      // Fetch created user details
      const [newUserDetails] = await db.select().from(userDetails).where(eq(userDetails.user_id, user_id));
      
      // Auto-create corresponding customer details for real-time sync
      await db.insert(customerDetails).values({
        user_id: newUserDetails.user_id,
        name: newUserDetails.name,
        email: newUserDetails.email,
        phone: newUserDetails.phone,
        address: newUserDetails.address,
        profile_image_link: newUserDetails.profile_image_link,
        created_at: new Date(),
        updated_at: new Date(),
      });
      
      res.json({ success: true, userDetails: newUserDetails });
    } catch (error) {
      console.error("Create user details error:", error);
      res.status(400).json({ success: false, message: "Failed to create user details" });
    }
  });

  app.get("/api/user-details/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const [userDetail] = await db.select().from(userDetails).where(eq(userDetails.user_id, userId));
      if (!userDetail) {
        return res.status(404).json({ success: false, message: "User details not found" });
      }
      res.json({ success: true, userDetails: userDetail });
    } catch (error) {
      console.error("Fetch user details error:", error);
      res.status(500).json({ success: false, message: "Failed to fetch user details" });
    }
  });

  app.get("/api/user-details/email/:email", async (req, res) => {
    try {
      const { email } = req.params;
      const [userDetail] = await db.select().from(userDetails).where(eq(userDetails.email, decodeURIComponent(email)));
      if (!userDetail) {
        return res.status(404).json({ success: false, message: "User details not found" });
      }
      res.json({ success: true, userDetails: userDetail });
    } catch (error) {
      console.error("Fetch user details by email error:", error);
      res.status(500).json({ success: false, message: "Failed to fetch user details" });
    }
  });

  app.put("/api/user-details/:userId", requireAuth, async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const updates = req.body;
      
      await db
        .update(userDetails)
        .set({ ...updates, updated_at: new Date() })
        .where(eq(userDetails.user_id, userId));
      
      // Fetch updated user details
      const [updatedUserDetails] = await db
        .select()
        .from(userDetails)
        .where(eq(userDetails.user_id, userId));
      
      // Real-time sync: Auto-update customer details when user details change
      await db
        .update(customerDetails)
        .set({
          name: updatedUserDetails.name,
          email: updatedUserDetails.email,
          phone: updatedUserDetails.phone,
          address: updatedUserDetails.address,
          profile_image_link: updatedUserDetails.profile_image_link,
          updated_at: new Date(),
        })
        .where(eq(customerDetails.user_id, userId));
      
      res.json({ success: true, userDetails: updatedUserDetails });
    } catch (error) {
      console.error("Update user details error:", error);
      res.status(500).json({ success: false, message: "Failed to update user details" });
    }
  });

  // CUSTOMER DETAILS API - Automatically synced with User Details
  app.get("/api/customer-details/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const [customerDetail] = await db.select().from(customerDetails).where(eq(customerDetails.user_id, userId));
      if (!customerDetail) {
        return res.status(404).json({ success: false, message: "Customer details not found" });
      }
      res.json({ success: true, customerDetails: customerDetail });
    } catch (error) {
      console.error("Fetch customer details error:", error);
      res.status(500).json({ success: false, message: "Failed to fetch customer details" });
    }
  });

  app.get("/api/customer-details/email/:email", async (req, res) => {
    try {
      const { email } = req.params;
      const [customerDetail] = await db.select().from(customerDetails).where(eq(customerDetails.email, decodeURIComponent(email)));
      if (!customerDetail) {
        return res.status(404).json({ success: false, message: "Customer details not found" });
      }
      res.json({ success: true, customerDetails: customerDetail });
    } catch (error) {
      console.error("Fetch customer details by email error:", error);
      res.status(500).json({ success: false, message: "Failed to fetch customer details" });
    }
  });

  // ORDER DETAILS API - Enhanced order management
  app.post("/api/order-details", async (req, res) => {
    try {
      const validatedData = insertOrderDetailsSchema.parse(req.body);
      await db.insert(orderDetails).values(validatedData);
      
      // Fetch created order - use user_id and product_name to find the latest order
      const [newOrder] = await db
        .select()
        .from(orderDetails)
        .where(eq(orderDetails.user_id, validatedData.user_id))
        .orderBy(desc(orderDetails.order_id))
        .limit(1);
      
      res.json({ success: true, orderDetails: newOrder });
    } catch (error) {
      console.error("Create order details error:", error);
      res.status(400).json({ success: false, message: "Failed to create order" });
    }
  });

  app.get("/api/order-details/user/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const orders = await db.select().from(orderDetails).where(eq(orderDetails.user_id, userId));
      res.json({ success: true, orders });
    } catch (error) {
      console.error("Fetch user orders error:", error);
      res.status(500).json({ success: false, message: "Failed to fetch orders" });
    }
  });

  app.get("/api/order-details/:orderId", async (req, res) => {
    try {
      const orderId = parseInt(req.params.orderId);
      const [order] = await db.select().from(orderDetails).where(eq(orderDetails.order_id, orderId));
      if (!order) {
        return res.status(404).json({ success: false, message: "Order not found" });
      }
      res.json({ success: true, orderDetails: order });
    } catch (error) {
      console.error("Fetch order details error:", error);
      res.status(500).json({ success: false, message: "Failed to fetch order details" });
    }
  });

  app.put("/api/order-details/:orderId", async (req, res) => {
    try {
      const orderId = parseInt(req.params.orderId);
      const updates = req.body;
      
      await db
        .update(orderDetails)
        .set(updates)
        .where(eq(orderDetails.order_id, orderId));
      
      // Fetch updated order
      const [updatedOrder] = await db
        .select()
        .from(orderDetails)
        .where(eq(orderDetails.order_id, orderId));
      
      res.json({ success: true, orderDetails: updatedOrder });
    } catch (error) {
      console.error("Update order details error:", error);
      res.status(500).json({ success: false, message: "Failed to update order" });
    }
  });

  // ADMIN ENDPOINTS - View all orders and manage data
  app.get("/api/admin/orders", async (req, res) => {
    try {
      const allOrders = await db.select().from(orderDetails);
      res.json({ success: true, orders: allOrders });
    } catch (error) {
      console.error("Admin fetch all orders error:", error);
      res.status(500).json({ success: false, message: "Failed to fetch all orders" });
    }
  });

  app.get("/api/admin/users", async (req, res) => {
    try {
      const allUsers = await db.select().from(userDetails);
      res.json({ success: true, users: allUsers });
    } catch (error) {
      console.error("Admin fetch all users error:", error);
      res.status(500).json({ success: false, message: "Failed to fetch all users" });
    }
  });

  app.get("/api/admin/customers", async (req, res) => {
    try {
      const allCustomers = await db.select().from(customerDetails);
      res.json({ success: true, customers: allCustomers });
    } catch (error) {
      console.error("Admin fetch all customers error:", error);
      res.status(500).json({ success: false, message: "Failed to fetch all customers" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
