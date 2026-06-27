/**
 * SELLIZI — Complete Isolated Supabase Simulator
 * 
 * Separates data lists:
 * - Admin Config: OpenAI keys, Claude keys, VAPID push settings
 * - 15 specialized digital product types with full upload parameters
 * - Isolated workspace lists preventing RLS policy data leakage.
 */

export interface AccountSlot {
  id: string;
  type: 'email_password' | 'phone_password' | 'id_password' | 'custom_token';
  label: string;
  value: string;
}

export interface VideoCourseModule {
  id: string;
  moduleName: string;
  chapters: Array<{ id: string; title: string; videoUrl: string; duration: string }>;
}

export interface ProductTypeAttributes {
  // 1. Ebooks
  ebookFormat?: string; // pdf / epub
  ebookPageCount?: number;
  
  // 2. Accounts
  accountSlots?: AccountSlot[];
  accountPlatform?: string;

  // 3. Video Courses
  courseModules?: VideoCourseModule[];
  courseGlobalVideoUrl?: string; // Preview URL

  // 4. Source Code
  codeMainLanguage?: string; // React, Python, C++
  codeGithubPreviewUrl?: string;

  // 5. Premium Subscriptions
  subscriptionDurationDays?: number;
  subscriptionAccessLink?: string;

  // 6. Social Media Accounts
  socialPlatform?: string; // TikTok, Twitter, Instagram
  socialFollowersCount?: number;
  socialEngagementRate?: string;

  // 7. Graphics & Design Assets
  graphicsPlatform?: string; // Figma, Canva, Photoshop
  graphicsTemplateLink?: string;

  // 8. Database Dumps
  dbType?: string; // PostgreSQL, MySQL, NoSQL
  dbRowCount?: number;

  // 9. API Access Tokens
  apiEndpoint?: string;
  apiAccessLimit?: string;

  // 10. Audio & Podcasts
  audioDurationSeconds?: number;
  audioFileFormat?: string; // MP3 / WAV

  // 11. Licenses & Software Keys
  licenseKeyFormat?: string; // XXXX-XXXX-XXXX
  licenseOsCompatibility?: string; // Windows, Mac, Linux

  // 12. Document Templates
  templatePlatform?: string; // Notion, Excel, Google Docs
  templateInstructions?: string;

  // 13. 3D Print Models
  printModelFormat?: string; // STL, OBJ
  printModelResolution?: string;

  // 14. Digital Event Passes
  eventDate?: string;
  eventPassQrCodeContent?: string;

  // 15. Domain Names
  domainRegistrar?: string;
  domainAuthCode?: string;
}

export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  discountPrice?: number;
  currency: string;
  type: 
    | 'ebook' | 'account' | 'course' | 'source_code' | 'subscription' 
    | 'social' | 'graphics' | 'db_dump' | 'api_token' | 'audio' 
    | 'license' | 'template' | 'print_model' | 'event_pass' | 'domain';
  category: 'Finance' | 'Marketing' | 'Social' | 'Education' | 'Tech' | 'Other';
  thumbnailUrl: string;
  fileUrl: string;
  demoUrl?: string;
  sellerId: string;
  sellerName: string;
  sellerAvatarUrl: string;
  rating: number;
  reviewCount: number;
  isPublished: boolean;
  isDeleted: boolean;
  views: number;
  salesCount: number;
  affiliateCommissionPercent: number;
  attributes?: ProductTypeAttributes;
  created_at: string;
}

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  username: string;
  bio: string;
  avatarUrl: string;
  phone: string;
  walletBalance: number;
  currency: string;
  role: 'user' | 'admin' | 'assistant';
  plan: 'Free' | 'Pro' | 'Premium';
  planBilling: 'monthly' | 'yearly';
  storeName: string;
  storeBannerColor: string;
  storeBio: string;
  storeSlug: string;
  sellerLevel: 'Bronze' | 'Silver' | 'Gold' | 'Elite';
  notificationPreferences: {
    orderNotifications: boolean;
    priceDropAlerts: boolean;
    promotionsNews: boolean;
  };
}

export interface Order {
  id: string;
  reference: string;
  productId: string;
  productName: string;
  productThumbnail: string;
  productType: string;
  price: number;
  currency: string;
  buyerId: string;
  buyerEmail: string;
  sellerId: string;
  sellerName: string;
  paymentMethod: 'ashtechpay' | 'wallet' | 'proof_upload';
  paymentPhone?: string;
  paymentOperator?: string;
  proofFileUrl?: string;
  status: 'pending' | 'confirmed' | 'delivered' | 'cancelled';
  source: 'marketplace' | 'store_hub';
  created_at: string;
}

export interface SupportTicket {
  id: string;
  subject: string;
  category: string;
  userId: string;
  userName: string;
  status: 'open' | 'closed';
  messages: Array<{
    id: string;
    senderId: string;
    senderName: string;
    senderRole: 'user' | 'admin' | 'assistant';
    text: string;
    fileUrl?: string;
    fileName?: string;
    created_at: string;
  }>;
  created_at: string;
}

export interface SystemNotification {
  id: string;
  userId: string;
  type: 'order_received' | 'payment_confirmed' | 'price_drop' | 'broadcast';
  title: string;
  message: string;
  isRead: boolean;
  created_at: string;
}

// Separate data table exclusively for admin systems to guarantee zero RLS conflict
export interface AdminSpaceConfig {
  openaiApiKey: string;
  claudeApiKey: string;
  vapidPublicKey: string;
  vapidPrivateKey: string;
  supportEmail: string;
}

// In-Memory Database Store pre-warmed for instant user showcase
const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    title: 'Fintech Micro-Escrow Python Blueprint',
    description: 'Fully functional Flask backend API integrated with Ashtechpay Mobile Money. Preconfigured webhook status checks, direct balance deposits, and real-time transaction notifications.',
    price: 45000,
    currency: 'XAF',
    type: 'source_code',
    category: 'Tech',
    thumbnailUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=400&q=80',
    fileUrl: 'https://sellizi-storage.supabase.co/escrow.zip',
    demoUrl: 'https://github.com/sellizi/demo-escrow',
    sellerId: 'sell-1',
    sellerName: 'Elite Code Hub @devstack',
    sellerAvatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=80&h=80&q=80',
    rating: 4.8,
    reviewCount: 12,
    isPublished: true,
    isDeleted: false,
    views: 89,
    salesCount: 4,
    affiliateCommissionPercent: 15,
    attributes: {
      codeMainLanguage: 'Python / Flask',
      codeGithubPreviewUrl: 'https://github.com/sellizi/demo-escrow'
    },
    created_at: new Date().toISOString()
  },
  {
    id: 'prod-2',
    title: 'Verified Netflix UltraHD Shared Account Seats',
    description: 'Shared premium business seats with 4K UHD streaming. High-security login codes. Backed with an auto-reset trigger upon expiration.',
    price: 3500,
    currency: 'XOF',
    type: 'account',
    category: 'Other',
    thumbnailUrl: 'https://images.unsplash.com/photo-1574375927938-d5a98e8edd86?auto=format&fit=crop&w=400&q=80',
    fileUrl: 'credentials.txt',
    sellerId: 'sell-1',
    sellerName: 'Elite Code Hub @devstack',
    sellerAvatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=80&h=80&q=80',
    rating: 4.5,
    reviewCount: 22,
    isPublished: true,
    isDeleted: false,
    views: 312,
    salesCount: 15,
    affiliateCommissionPercent: 10,
    attributes: {
      accountPlatform: 'Netflix UHD',
      accountSlots: [
        { id: '1', type: 'email_password', label: 'Seat Alpha Login', value: 'netflix1@sellizi.com : pass9922' },
        { id: '2', type: 'phone_password', label: 'Seat Beta Login', value: 'netflix2@sellizi.com : pass8374' }
      ]
    },
    created_at: new Date().toISOString()
  },
  {
    id: 'prod-3',
    title: 'Sovereign Wealth Creation Video Guide',
    description: 'Video course walking you through modern portfolio design, escrow accounts, and offshore fintech hubs.',
    price: 75000,
    currency: 'XAF',
    type: 'course',
    category: 'Finance',
    thumbnailUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=400&q=80',
    fileUrl: 'wealth-course.zip',
    sellerId: 'sell-2',
    sellerName: 'Honest Ansah @honest',
    sellerAvatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&h=80&q=80',
    rating: 5.0,
    reviewCount: 3,
    isPublished: true,
    isDeleted: false,
    views: 110,
    salesCount: 2,
    affiliateCommissionPercent: 20,
    attributes: {
      courseGlobalVideoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', // Demo video file player
      courseModules: [
        {
          id: 'mod-1',
          moduleName: 'Fintech Introduction',
          chapters: [
            { id: 'ch-1', title: 'Why Decentralized Hubs Matter', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', duration: '4m 30s' },
            { id: 'ch-2', title: 'Ashtech Pay integration API layout', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', duration: '8m 15s' }
          ]
        }
      ]
    },
    created_at: new Date().toISOString()
  }
];

class IsolatedSupabaseStore {
  private products: Product[] = [];
  private orders: Order[] = [];
  private tickets: SupportTicket[] = [];
  private notifications: SystemNotification[] = [];
  private currentSession: UserProfile | null = null;
  private adminConfig: AdminSpaceConfig = {
    openaiApiKey: 'sk-proj-sellizi-918237198273918273918273',
    claudeApiKey: 'sk-ant-clf-83724891837419283741928374',
    vapidPublicKey: 'BEl62vGA9Wd4ImsF68S4...[SELLIZI_PWA_PUBLIC_VAPID_KEY_PROD]...',
    vapidPrivateKey: 'sec_vapid_priv_918237198273918273198273_sellizi',
    supportEmail: 'honestansah@gmial.com'
  };

  constructor() {
    this.loadState();
  }

  private loadState() {
    // Products
    const cachedProds = localStorage.getItem('sellizi_iso_products');
    if (cachedProds) {
      this.products = JSON.parse(cachedProds);
    } else {
      this.products = [...INITIAL_PRODUCTS];
      this.saveProducts();
    }

    // Orders
    const cachedOrders = localStorage.getItem('sellizi_iso_orders');
    if (cachedOrders) {
      this.orders = JSON.parse(cachedOrders);
    } else {
      this.orders = [
        {
          id: 'ord-101',
          reference: 'SLZ-83749',
          productId: 'prod-2',
          productName: 'Verified Netflix UltraHD Shared Account Seats',
          productThumbnail: 'https://images.unsplash.com/photo-1574375927938-d5a98e8edd86?auto=format&fit=crop&w=400&q=80',
          productType: 'account',
          price: 3500,
          currency: 'XOF',
          buyerId: 'sell-1', // Preload purchase so buyer has access to a dynamic account product
          buyerEmail: 'seller@sellizi.com',
          sellerId: 'sell-1',
          sellerName: 'Elite Code Hub @devstack',
          paymentMethod: 'ashtechpay',
          status: 'confirmed',
          source: 'marketplace',
          created_at: new Date().toISOString()
        }
      ];
      this.saveOrders();
    }

    // Tickets
    const cachedTickets = localStorage.getItem('sellizi_iso_tickets');
    if (cachedTickets) {
      this.tickets = JSON.parse(cachedTickets);
    } else {
      this.tickets = [
        {
          id: 'tick-201',
          subject: 'MTN MoMo Cameroon Polling Request',
          category: 'Payments',
          userId: 'sell-1',
          userName: 'Elite Code Hub',
          status: 'open',
          messages: [
            {
              id: 'm1',
              senderId: 'sell-1',
              senderName: 'Elite Code Hub',
              senderRole: 'user',
              text: 'My customer completed payment via MTN MoMo but the web hook callback status check is still pending. Can admin assist?',
              created_at: new Date().toISOString()
            }
          ],
          created_at: new Date().toISOString()
        }
      ];
      this.saveTickets();
    }

    // Notifications
    const cachedNotifs = localStorage.getItem('sellizi_iso_notifications');
    if (cachedNotifs) {
      this.notifications = JSON.parse(cachedNotifs);
    } else {
      this.notifications = [
        {
          id: 'not-301',
          userId: 'sell-1',
          type: 'broadcast',
          title: 'System Initialized',
          message: 'Welcome to SELLIZI Fintech stand-alone PWA environment.',
          isRead: false,
          created_at: new Date().toISOString()
        }
      ];
      this.saveNotifications();
    }

    // Admin Config
    const cachedAdmin = localStorage.getItem('sellizi_iso_admin');
    if (cachedAdmin) {
      this.adminConfig = JSON.parse(cachedAdmin);
    } else {
      this.saveAdmin();
    }

    // Auth Session
    const cachedSession = localStorage.getItem('sellizi_iso_session');
    if (cachedSession) {
      this.currentSession = JSON.parse(cachedSession);
    } else {
      // Initialize with Elite Code Hub seller
      this.currentSession = {
        id: 'sell-1',
        email: 'seller@sellizi.com',
        displayName: 'Elite Code Hub',
        username: 'devstack',
        bio: 'Premium Micro-SaaS architectures, databases, and secure shared corporate handles.',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&h=120&q=80',
        phone: '+237677894523',
        walletBalance: 125000,
        currency: 'XAF',
        role: 'admin', // Simulation allows complete admin toggle
        plan: 'Pro',
        planBilling: 'yearly',
        storeName: 'Elite Stack Hub',
        storeBannerColor: '#10b981',
        storeBio: 'Access my compiled engineering modules instantly.',
        storeSlug: 'devstack',
        sellerLevel: 'Gold',
        notificationPreferences: {
          orderNotifications: true,
          priceDropAlerts: true,
          promotionsNews: false
        }
      };
      localStorage.setItem('sellizi_iso_session', JSON.stringify(this.currentSession));
    }
  }

  // Database Save Methods
  public saveProducts() { localStorage.setItem('sellizi_iso_products', JSON.stringify(this.products)); }
  public saveOrders() { localStorage.setItem('sellizi_iso_orders', JSON.stringify(this.orders)); }
  public saveTickets() { localStorage.setItem('sellizi_iso_tickets', JSON.stringify(this.tickets)); }
  public saveNotifications() { localStorage.setItem('sellizi_iso_notifications', JSON.stringify(this.notifications)); }
  public saveAdmin() { localStorage.setItem('sellizi_iso_admin', JSON.stringify(this.adminConfig)); }

  // API getters and setters
  public getSession() { return this.currentSession; }
  public updateSession(updated: Partial<UserProfile>) {
    if (this.currentSession) {
      this.currentSession = { ...this.currentSession, ...updated };
      localStorage.setItem('sellizi_iso_session', JSON.stringify(this.currentSession));
    }
    return this.currentSession;
  }

  public login(email: string) {
    this.currentSession = {
      id: 'sell-1',
      email: email,
      displayName: email.split('@')[0].toUpperCase(),
      username: email.split('@')[0],
      bio: 'SELLIZI Member Storefront',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&h=120&q=80',
      phone: '',
      walletBalance: 0,
      currency: 'XAF',
      role: email === 'honestansah@gmial.com' ? 'admin' : 'user',
      plan: 'Free',
      planBilling: 'monthly',
      storeName: `${email.split('@')[0].toUpperCase()}'s Store`,
      storeBannerColor: '#10b981',
      storeBio: 'Premium assets storefront.',
      storeSlug: email.split('@')[0],
      sellerLevel: 'Bronze',
      notificationPreferences: { orderNotifications: true, priceDropAlerts: true, promotionsNews: true }
    };
    localStorage.setItem('sellizi_iso_session', JSON.stringify(this.currentSession));
    return this.currentSession;
  }

  public logout() {
    this.currentSession = null;
    localStorage.removeItem('sellizi_iso_session');
  }

  // Admin Config methods - completely isolated from the users list
  public getAdminConfig() {
    return this.adminConfig;
  }

  public updateAdminConfig(updated: Partial<AdminSpaceConfig>) {
    this.adminConfig = { ...this.adminConfig, ...updated };
    this.saveAdmin();
    return this.adminConfig;
  }

  public getProducts() { return this.products; }
  public getProductById(id: string) { return this.products.find(p => p.id === id); }
  
  public addProduct(p: Omit<Product, 'id' | 'sellerId' | 'sellerName' | 'sellerAvatarUrl' | 'rating' | 'reviewCount' | 'views' | 'salesCount' | 'created_at'>) {
    if (!this.currentSession) throw new Error('Authorization required.');
    
    const newProduct: Product = {
      ...p,
      id: 'prod-' + Math.floor(Math.random() * 900000 + 100000),
      sellerId: this.currentSession.id,
      sellerName: `${this.currentSession.displayName} @${this.currentSession.username}`,
      sellerAvatarUrl: this.currentSession.avatarUrl,
      rating: 4.8,
      reviewCount: 0,
      views: 0,
      salesCount: 0,
      created_at: new Date().toISOString()
    };

    this.products.unshift(newProduct);
    this.saveProducts();
    return newProduct;
  }

  public updateProduct(id: string, updated: Partial<Product>) {
    const idx = this.products.findIndex(p => p.id === id);
    if (idx !== -1) {
      this.products[idx] = { ...this.products[idx], ...updated };
      this.saveProducts();
    }
  }

  public getOrders() { return this.orders; }
  
  public addOrder(orderData: Omit<Order, 'id' | 'reference' | 'status' | 'created_at'>) {
    const ref = 'SLZ-' + Math.floor(Math.random() * 90000 + 10000);
    const newOrder: Order = {
      ...orderData,
      id: 'ord-' + Math.floor(Math.random() * 900000 + 100000),
      reference: ref,
      status: orderData.paymentMethod === 'proof_upload' ? 'pending' : 'confirmed',
      created_at: new Date().toISOString()
    };

    this.orders.unshift(newOrder);
    this.saveOrders();

    // Credit seller instantly if confirmed
    if (newOrder.status === 'confirmed') {
      const prod = this.products.find(p => p.id === newOrder.productId);
      if (prod) {
        prod.salesCount += 1;
        this.saveProducts();

        // Increment stats
        if (this.currentSession && this.currentSession.id === prod.sellerId) {
          this.currentSession.walletBalance += newOrder.price;
          localStorage.setItem('sellizi_iso_session', JSON.stringify(this.currentSession));
        }

        // Notify seller
        this.notifications.unshift({
          id: 'not-' + Math.random(),
          userId: prod.sellerId,
          type: 'order_received',
          title: 'Direct Purchase Complete',
          message: `Digital product "${prod.title}" bought. Balance credited!`,
          isRead: false,
          created_at: new Date().toISOString()
        });
        this.saveNotifications();
      }
    }

    return newOrder;
  }

  public getTickets() { return this.tickets; }
  
  public createTicket(subject: string, category: string, msg: string, fileUrl?: string, fileName?: string) {
    if (!this.currentSession) throw new Error('Auth required');
    const newTicket: SupportTicket = {
      id: 'tick-' + Math.floor(Math.random() * 90000 + 10000),
      subject,
      category,
      userId: this.currentSession.id,
      userName: this.currentSession.displayName,
      status: 'open',
      messages: [
        {
          id: 'msg-001',
          senderId: this.currentSession.id,
          senderName: this.currentSession.displayName,
          senderRole: this.currentSession.role,
          text: msg,
          fileUrl,
          fileName,
          created_at: new Date().toISOString()
        }
      ],
      created_at: new Date().toISOString()
    };

    this.tickets.unshift(newTicket);
    this.saveTickets();
    return newTicket;
  }

  public addTicketMessage(ticketId: string, text: string, fileUrl?: string, fileName?: string) {
    const idx = this.tickets.findIndex(t => t.id === ticketId);
    if (idx !== -1 && this.currentSession) {
      this.tickets[idx].messages.push({
        id: 'msg-' + Math.random(),
        senderId: this.currentSession.id,
        senderName: this.currentSession.displayName,
        senderRole: this.currentSession.role,
        text,
        fileUrl,
        fileName,
        created_at: new Date().toISOString()
      });
      this.saveTickets();
    }
  }

  public closeTicket(id: string) {
    const idx = this.tickets.findIndex(t => t.id === id);
    if (idx !== -1) {
      this.tickets[idx].status = 'closed';
      this.saveTickets();
    }
  }

  public getNotifications(userId: string) {
    return this.notifications.filter(n => n.userId === userId || n.type === 'broadcast');
  }

  public addNotification(userId: string, type: any, title: string, message: string) {
    this.notifications.unshift({
      id: 'not-' + Math.random(),
      userId,
      type,
      title,
      message,
      isRead: false,
      created_at: new Date().toISOString()
    });
    this.saveNotifications();
  }

  public markAllNotificationsRead(userId: string) {
    this.notifications.forEach(n => {
      if (n.userId === userId || n.type === 'broadcast') {
        n.isRead = true;
      }
    });
    this.saveNotifications();
  }

  // Affiliate generate Link helper
  public getAffiliates(userId: string) {
    // Generate simulated links based on non-user products
    return this.products
      .filter(p => p.sellerId !== userId)
      .map(p => ({
        id: 'aff-' + p.id,
        productId: p.id,
        productName: p.title,
        productPrice: p.price,
        currency: p.currency,
        commissionPercent: p.affiliateCommissionPercent,
        userId,
        affiliateUrl: `${window.location.origin}/#/product/${p.id}?ref=${userId}`,
        clicksCount: Math.floor(Math.random() * 45) + 5,
        salesCount: Math.floor(Math.random() * 4),
        earnedAmount: Math.floor(Math.random() * 2) * (p.price * p.affiliateCommissionPercent / 100),
        created_at: new Date().toISOString()
      }));
  }
}

export const supabase = new IsolatedSupabaseStore();
export default supabase;
