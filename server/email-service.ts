import nodemailer from 'nodemailer';

export interface OrderEmailData {
  orderId: string;
  customerName: string;
  customerEmail: string;
  totalAmount: string;
  paymentMethod: string;
  items: Array<{
    name: string;
    price: number;
    quantity: number;
    image: string;
    totalPrice: number;
  }>;
  shippingAddress: string;
  estimatedDelivery?: string;
}

class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    // Configure email transporter
    this.transporter = nodemailer.createTransport({
      service: 'gmail', // or your preferred email service
      auth: {
        user: process.env.EMAIL_USER || 'ganeshkale030303@gmail.com',
        pass: process.env.EMAIL_PASSWORD || 'bahovstyhdcqvaqn'
      }
    });
  }

  private generateOrderEmailHTML(data: OrderEmailData, isAdmin: boolean = false): string {
    const recipient = isAdmin ? 'Admin' : data.customerName;
    const subject = isAdmin ? 'New Order Received' : 'Order Confirmation';
    
    return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${subject} - Mrugaya Jewelry</title>
        <style>
            body { font-family: 'Arial', sans-serif; margin: 0; padding: 0; background-color: #f8f9fa; }
            .container { max-width: 600px; margin: 0 auto; background-color: white; }
            .header { background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%); color: white; padding: 30px 20px; text-align: center; }
            .header h1 { margin: 0; font-size: 28px; font-weight: bold; }
            .header p { margin: 10px 0 0 0; opacity: 0.9; }
            .content { padding: 30px 20px; }
            .greeting { background-color: #f0f9ff; border-left: 4px solid #3b82f6; padding: 15px; margin-bottom: 25px; }
            .order-summary { background-color: #fef3c7; border: 1px solid #f59e0b; border-radius: 8px; padding: 20px; margin: 20px 0; }
            .product-item { display: flex; align-items: center; padding: 15px 0; border-bottom: 1px solid #e5e7eb; }
            .product-item:last-child { border-bottom: none; }
            .product-image { width: 80px; height: 80px; object-fit: cover; border-radius: 8px; margin-right: 15px; }
            .product-details { flex: 1; }
            .product-name { font-weight: bold; color: #1f2937; margin-bottom: 5px; }
            .product-price { color: #dc2626; font-weight: 600; }
            .total-section { background-color: #f9fafb; padding: 20px; margin: 20px 0; border-radius: 8px; text-align: right; }
            .total-amount { font-size: 24px; font-weight: bold; color: #dc2626; }
            .shipping-info { background-color: #f0f9ff; padding: 20px; margin: 20px 0; border-radius: 8px; }
            .footer { background-color: #1f2937; color: white; padding: 20px; text-align: center; }
            .footer a { color: #fbbf24; text-decoration: none; }
            .status-badge { display: inline-block; padding: 6px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; text-transform: uppercase; }
            .status-confirmed { background-color: #dcfce7; color: #166534; }
            .status-cod { background-color: #fef3c7; color: #92400e; }
            .status-online { background-color: #dbeafe; color: #1e40af; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>Mrugaya Jewelry</h1>
                <p>Traditional Maharashtrian Jewelry</p>
            </div>
            
            <div class="content">
                <div class="greeting">
                    <h2 style="margin: 0 0 10px 0; color: #1f2937;">Hello ${recipient}!</h2>
                    <p style="margin: 0; color: #6b7280;">
                        ${isAdmin 
                          ? `You have received a new order from ${data.customerName}.`
                          : `Thank you for your order! We're excited to craft your beautiful jewelry pieces.`
                        }
                    </p>
                </div>
                
                <div class="order-summary">
                    <h3 style="margin: 0 0 15px 0; color: #1f2937;">Order Details</h3>
                    <p><strong>Order ID:</strong> ${data.orderId}</p>
                    <p><strong>Payment Method:</strong> 
                        <span class="status-badge ${data.paymentMethod === 'cod' ? 'status-cod' : 'status-online'}">
                            ${data.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment'}
                        </span>
                    </p>
                    <p><strong>Status:</strong> 
                        <span class="status-badge status-confirmed">Confirmed</span>
                    </p>
                    ${data.estimatedDelivery ? `<p><strong>Estimated Delivery:</strong> ${data.estimatedDelivery}</p>` : ''}
                </div>
                
                <h3 style="color: #1f2937; margin: 25px 0 15px 0;">Ordered Items</h3>
                <div style="border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
                    ${data.items.map(item => `
                        <div class="product-item">
                            <img src="${item.image}" alt="${item.name}" class="product-image" onerror="this.src='https://via.placeholder.com/80x80?text=Jewelry'">
                            <div class="product-details">
                                <div class="product-name">${item.name}</div>
                                <p style="margin: 5px 0; color: #6b7280;">Quantity: ${item.quantity}</p>
                                <div class="product-price">₹${item.price.toLocaleString('en-IN')} × ${item.quantity} = ₹${item.totalPrice.toLocaleString('en-IN')}</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
                
                <div class="total-section">
                    <p style="margin: 0 0 10px 0; color: #6b7280;">Total Amount</p>
                    <div class="total-amount">₹${parseFloat(data.totalAmount).toLocaleString('en-IN')}</div>
                </div>
                
                <div class="shipping-info">
                    <h3 style="margin: 0 0 15px 0; color: #1f2937;">Shipping Information</h3>
                    <p style="margin: 0; color: #6b7280;"><strong>Customer:</strong> ${data.customerName}</p>
                    <p style="margin: 5px 0 0 0; color: #6b7280;"><strong>Email:</strong> ${data.customerEmail}</p>
                    <p style="margin: 5px 0 0 0; color: #6b7280;"><strong>Address:</strong> ${data.shippingAddress}</p>
                </div>
                
                ${!isAdmin ? `
                <div style="background-color: #fef3c7; padding: 20px; margin: 20px 0; border-radius: 8px; text-align: center;">
                    <h3 style="margin: 0 0 10px 0; color: #92400e;">What's Next?</h3>
                    <p style="margin: 0; color: #78350f;">
                        ${data.paymentMethod === 'cod' 
                          ? 'Our team will contact you within 24 hours to confirm your order. Payment will be collected upon delivery.'
                          : 'Your payment has been processed successfully. We will start crafting your jewelry and notify you once it\'s ready for shipping.'
                        }
                    </p>
                </div>
                ` : ''}
            </div>
            
            <div class="footer">
                <p style="margin: 0 0 10px 0;">Thank you for choosing Mrugaya Jewelry!</p>
                <p style="margin: 0; font-size: 14px; opacity: 0.8;">
                    For any queries, contact us at <a href="mailto:support@mrugaya.com">support@mrugaya.com</a>
                </p>
                <p style="margin: 10px 0 0 0; font-size: 12px; opacity: 0.6;">
                    © ${new Date().getFullYear()} Mrugaya Jewelry. All rights reserved.
                </p>
            </div>
        </div>
    </body>
    </html>`;
  }

  async sendOrderConfirmation(orderData: OrderEmailData): Promise<boolean> {
    try {
      // Configure email addresses
      const emailUser = process.env.EMAIL_USER || 'ganeshkale030303@gmail.com';
      const adminEmail = 'ganeshkale030303@gmail.com'; // Always send admin emails here
      
      console.log(`Sending order confirmation emails for order ${orderData.orderId}`);
      console.log(`Customer email: ${orderData.customerEmail}`);
      console.log(`Admin email: ${adminEmail}`);

      // Send email to customer (Auth0 user email)
      const customerEmailOptions = {
        from: `"Mrugaya Jewelry" <${emailUser}>`,
        to: orderData.customerEmail, // This will be the Auth0 user's email
        subject: `Order Confirmation - ${orderData.orderId} | Mrugaya Jewelry`,
        html: this.generateOrderEmailHTML(orderData, false)
      };

      // Send email to admin
      const adminEmailOptions = {
        from: `"Mrugaya Jewelry" <${emailUser}>`,
        to: adminEmail,
        subject: `New Order Received - ${orderData.orderId} | Mrugaya Jewelry`,
        html: this.generateOrderEmailHTML(orderData, true)
      };

      // Send both emails simultaneously
      const emailPromises = [
        this.transporter.sendMail(customerEmailOptions),
        this.transporter.sendMail(adminEmailOptions)
      ];

      const results = await Promise.allSettled(emailPromises);
      
      console.log('Customer email result:', results[0].status === 'fulfilled' ? 'Success' : 'Failed');
      console.log('Admin email result:', results[1].status === 'fulfilled' ? 'Success' : 'Failed');

      // Log any errors
      if (results[0].status === 'rejected') {
        console.error('Customer email error:', results[0].reason);
      }
      if (results[1].status === 'rejected') {
        console.error('Admin email error:', results[1].reason);
      }

      // Return true if at least one email was sent successfully
      return results[0].status === 'fulfilled' || results[1].status === 'fulfilled';
    } catch (error) {
      console.error('Error sending order confirmation emails:', error);
      return false;
    }
  }

  async testConnection(): Promise<boolean> {
    try {
      await this.transporter.verify();
      console.log('Email service connection verified successfully');
      return true;
    } catch (error) {
      console.error('Email service connection failed:', error);
      return false;
    }
  }
}

export const emailService = new EmailService();