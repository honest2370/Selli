import React, { useState, useEffect, useRef } from 'react';
import { 
  AppProvider, 
  useApp 
} from './context/AppContext';
import supabase, { 
  SystemNotification,
  AccountSlot
} from './utils/supabaseMock';
import { 
  initiateAshtechpayPayment, 
  checkAshtechpayStatus, 
  ASHTECHPAY_COUNTRIES,
  SUPABASE_EDGE_FUNCTION_CODE 
} from './utils/ashtechpay';
import { 
  Home, 
  ShoppingBag, 
  TrendingUp, 
  ShieldCheck, 
  Users, 
  Bell, 
  Moon, 
  Sun, 
  Plus, 
  Trash, 
  RefreshCw, 
  Star, 
  Heart, 
  BookOpen, 
  AlertCircle,
  Menu,
  X,
  User,
  ArrowLeft,
  MessageSquare,
  Search,
  Lock,
  Copy,
  Grid,
  Zap,
  Video,
  Play,
  Bookmark
} from 'lucide-react';

const CURRENCY_SYMBOLS: Record<string, string> = {
  XAF: 'FCFA',
  XOF: 'CFA',
  CDF: 'FC',
  KES: 'KSh',
  NGN: '₦',
  GHS: 'GH₵',
  USD: '$',
  EUR: '€'
};

const formatPrice = (price: number, currency: string) => {
  const symbol = CURRENCY_SYMBOLS[currency] || currency;
  return `${price.toLocaleString()} ${symbol}`;
};

export default function App() {
  return (
    <AppProvider>
      <SelliziApp />
    </AppProvider>
  );
}

function SelliziApp() {
  const { 
    theme, 
    language, 
    toggleLanguage, 
    toggleTheme, 
    currentHash, 
    navTo, 
    toasts, 
    removeToast,
    user,
    transitionProgress,
    pullToRefreshActive,
    triggerPullToRefresh,
    space,
    setSpace
  } = useApp();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notifPanelOpen, setNotifOpen] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState<SystemNotification[]>([]);

  // Track touch for pull-to-refresh
  const touchStartY = useRef(0);
  const touchEndY = useRef(0);

  useEffect(() => {
    if (user) {
      setUnreadNotifications(supabase.getNotifications(user.id).filter(n => !n.isRead));
    }
  }, [user, currentHash]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = () => {
    const pullDistance = touchEndY.current - touchStartY.current;
    if (pullDistance > 140 && window.scrollY === 0) {
      triggerPullToRefresh();
    }
    touchStartY.current = 0;
    touchEndY.current = 0;
  };

  const markAllAsRead = () => {
    if (user) {
      supabase.markAllNotificationsRead(user.id);
      setUnreadNotifications([]);
    }
  };

  const renderPage = () => {
    const cleanHash = currentHash.split('?')[0];
    
    // Auth guard
    const authRequiredHashes = [
      '#/sell', '#/orders', '#/seller-dashboard', '#/analytics', 
      '#/affiliate', '#/vault', '#/support', '#/academy', '#/admin', 
      '#/profile', '#/store-designer'
    ];

    if (authRequiredHashes.includes(cleanHash) && !user) {
      return <AuthPage />;
    }

    if (cleanHash === '#/' || cleanHash === '#/home') {
      return <HomePage />;
    }
    if (cleanHash === '#/shop') {
      return <ShopPage />;
    }
    if (cleanHash.startsWith('#/product/')) {
      const parts = cleanHash.split('/');
      const productId = parts[parts.length - 1];
      return <ProductDetailPage id={productId} />;
    }
    if (cleanHash === '#/checkout') {
      return <CheckoutPage />;
    }
    if (cleanHash === '#/orders') {
      return <OrdersPage />;
    }
    if (cleanHash === '#/sell') {
      return <SellPage />;
    }
    if (cleanHash === '#/seller-dashboard') {
      return <SellerDashboardPage />;
    }
    if (cleanHash === '#/analytics') {
      return <AnalyticsPage />;
    }
    if (cleanHash === '#/affiliate') {
      return <AffiliatePage />;
    }
    if (cleanHash === '#/vault') {
      return <VaultPage />;
    }
    if (cleanHash === '#/support') {
      return <SupportPage />;
    }
    if (cleanHash === '#/academy') {
      return <AcademyPage />;
    }
    if (cleanHash === '#/admin') {
      return <AdminPage />;
    }
    if (cleanHash === '#/profile') {
      return <ProfilePage />;
    }
    if (cleanHash === '#/help') {
      return <HelpPage />;
    }
    if (cleanHash === '#/store-designer') {
      return <StoreDesignerPage />;
    }
    if (cleanHash.startsWith('#/store/')) {
      const parts = cleanHash.split('/');
      const slug = parts[parts.length - 1];
      return <StoreHubPage slug={slug} />;
    }

    return <HomePage />;
  };

  return (
    <div 
      className={`min-h-screen flex flex-col transition-colors duration-300 ${
        theme === 'dark' ? 'bg-[#080d1a] text-slate-100' : 'bg-slate-50 text-slate-900'
      }`}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Pull to refresh spinner indicator */}
      {pullToRefreshActive && (
        <div className="fixed top-14 left-0 right-0 z-50 flex justify-center pointer-events-none">
          <div className="bg-emerald-600 text-white px-4 py-2 rounded-full shadow-lg flex items-center space-x-2 text-xs font-semibold animate-bounce">
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            <span>Syncing SELLIZI Isolated Ledger...</span>
          </div>
        </div>
      )}

      {/* Page transition progress bar */}
      {transitionProgress > 0 && (
        <div 
          className="fixed top-0 left-0 h-0.5 bg-emerald-500 z-50 transition-all duration-150" 
          style={{ width: `${transitionProgress}%` }}
        />
      )}

      {/* TOP HEADER */}
      <header className={`fixed top-0 left-0 right-0 z-40 h-16 border-b safe-padding-top flex items-center justify-between px-4 transition-colors ${
        theme === 'dark' ? 'bg-[#0a1122]/90 border-slate-800' : 'bg-white/90 border-slate-200'
      } backdrop-blur-md`}>
        <div className="flex items-center space-x-3">
          <button 
            onClick={() => setDrawerOpen(true)}
            className={`p-2 rounded-lg transition-colors ${theme === 'dark' ? 'hover:bg-slate-800' : 'hover:bg-slate-100'}`}
          >
            <Menu className="w-5 h-5 text-emerald-500" />
          </button>
          
          <div onClick={() => navTo('#/')} className="flex items-center space-x-2 cursor-pointer">
            <svg className="w-7 h-7 text-emerald-500" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="text-lg font-bold tracking-widest text-emerald-500">SELLIZI</span>
          </div>
        </div>

        {/* Floating space switch */}
        <div className="flex items-center space-x-2.5">
          <div className="flex bg-slate-900 border border-slate-800 p-0.5 rounded-lg">
            <button 
              onClick={() => { setSpace('buyer'); navTo('#/'); }}
              className={`px-2 py-1 text-[10px] font-black uppercase tracking-wider rounded-md transition-all ${
                space === 'buyer' ? 'bg-emerald-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Buyer
            </button>
            <button 
              onClick={() => { setSpace('seller'); navTo('#/seller-dashboard'); }}
              className={`px-2 py-1 text-[10px] font-black uppercase tracking-wider rounded-md transition-all ${
                space === 'seller' ? 'bg-emerald-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Seller
            </button>
          </div>

          <button 
            onClick={toggleLanguage} 
            className="text-xs font-semibold px-2 py-1 rounded border border-slate-700 hover:bg-slate-800 text-slate-300 transition-colors"
          >
            {language === 'en' ? 'FR' : 'EN'}
          </button>

          <button 
            onClick={toggleTheme}
            className={`p-2 rounded-lg transition-colors ${theme === 'dark' ? 'text-amber-400 hover:bg-slate-800' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <div className="relative">
            <button 
              onClick={() => setNotifOpen(!notifPanelOpen)}
              className="p-2 rounded-lg relative text-slate-300 hover:bg-slate-800"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifications.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-[#0a1122]" />
              )}
            </button>

            {notifPanelOpen && (
              <div className="absolute right-0 mt-3 w-80 rounded-xl border shadow-xl overflow-hidden bg-[#0f172e] border-slate-800 z-50">
                <div className="p-3 border-b border-slate-800 flex justify-between items-center bg-slate-900/10">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">System Bulletins</span>
                  {unreadNotifications.length > 0 && (
                    <button onClick={markAllAsRead} className="text-[10px] text-emerald-500 hover:underline">
                      Clear
                    </button>
                  )}
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-slate-800">
                  {user ? (
                    supabase.getNotifications(user.id).length === 0 ? (
                      <div className="p-4 text-center text-xs text-slate-500">No push bulletins registered.</div>
                    ) : (
                      supabase.getNotifications(user.id).map(notif => (
                        <div key={notif.id} className="p-3 text-xs bg-emerald-500/5">
                          <p className="font-semibold text-emerald-500 mb-0.5">{notif.title}</p>
                          <p className="text-slate-300 text-[11px]">{notif.message}</p>
                        </div>
                      ))
                    )
                  ) : (
                    <div className="p-4 text-center text-xs text-slate-500">Sign in to view real-time bulletins.</div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* SIDE DRAWER */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div onClick={() => setDrawerOpen(false)} className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
          <div className="relative w-72 max-w-xs h-full flex flex-col justify-between bg-[#0b1224] text-slate-200 border-r border-slate-800 safe-padding-top safe-padding-bottom p-5">
            <div>
              <div className="flex justify-between items-center mb-6">
                <span className="font-bold tracking-wider text-emerald-500 uppercase">SELLIZI UTILITIES</span>
                <button onClick={() => setDrawerOpen(false)} className="p-1 rounded text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {user && (
                <div className="p-3 rounded-lg mb-6 flex items-center space-x-3 bg-[#0f1830]">
                  <img src={user.avatarUrl} alt={user.displayName} className="w-9 h-9 rounded-full object-cover ring-2 ring-emerald-500" />
                  <div>
                    <h4 className="text-xs font-bold truncate">{user.displayName}</h4>
                    <p className="text-[10px] text-emerald-500">@{user.username} ({space.toUpperCase()} space)</p>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <h5 className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest mb-1.5">Switch Spaces</h5>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button onClick={() => { setSpace('buyer'); setDrawerOpen(false); navTo('#/'); }} className="text-xs p-2 text-center rounded bg-slate-900 hover:bg-slate-850 font-bold border border-slate-800">Buyer Space</button>
                    <button onClick={() => { setSpace('seller'); setDrawerOpen(false); navTo('#/seller-dashboard'); }} className="text-xs p-2 text-center rounded bg-slate-900 hover:bg-slate-850 font-bold border border-slate-800">Seller Space</button>
                  </div>
                </div>

                <div>
                  <h5 className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest mb-1.5">Exclusives</h5>
                  <div className="space-y-1">
                    <button onClick={() => { navTo('#/vault'); setDrawerOpen(false); }} className="w-full text-left py-2 px-3 rounded text-xs flex items-center space-x-2 hover:bg-emerald-500/10 text-emerald-400 font-semibold">
                      <Lock className="w-4 h-4" />
                      <span>Sellizi Premium Vault</span>
                    </button>
                    <button onClick={() => { navTo('#/academy'); setDrawerOpen(false); }} className="w-full text-left py-2 px-3 rounded text-xs flex items-center space-x-2 hover:bg-emerald-500/10 text-emerald-400 font-semibold">
                      <BookOpen className="w-4 h-4" />
                      <span>Seller Academy</span>
                    </button>
                    <button onClick={() => { navTo('#/support'); setDrawerOpen(false); }} className="w-full text-left py-2 px-3 rounded text-xs flex items-center space-x-2 hover:bg-emerald-500/10 text-emerald-400 font-semibold">
                      <MessageSquare className="w-4 h-4" />
                      <span>Contact Support Tickets</span>
                    </button>
                    <button onClick={() => { navTo('#/admin'); setDrawerOpen(false); }} className="w-full text-left py-2 px-3 rounded text-xs flex items-center space-x-2 hover:bg-amber-500/10 text-amber-400 font-semibold">
                      <ShieldCheck className="w-4 h-4" />
                      <span>Platform Admin Panel</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <div className="text-[10px] text-slate-500 text-center border-t border-slate-800 pt-3">
              SELLIZI Standalone node v3.0
            </div>
          </div>
        </div>
      )}

      {/* CORE ROUTER VIEW PORT */}
      <main className="flex-1 pt-20 pb-24 px-4 max-w-lg mx-auto w-full overflow-x-hidden">
        {/* Dynamic header indicating active space */}
        <div className="mb-4 flex items-center justify-between p-3.5 rounded-xl bg-slate-900/55 border border-slate-800/80">
          <div className="flex items-center space-x-2">
            <div className={`w-2.5 h-2.5 rounded-full ${space === 'seller' ? 'bg-indigo-500' : 'bg-emerald-500'} animate-pulse`} />
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-300">
              Active Space: {space === 'seller' ? 'Seller Terminal (30+ Tools)' : 'Buyer Storefront'}
            </span>
          </div>
          {space === 'seller' ? (
            <span className="text-[9px] bg-indigo-500/20 text-indigo-300 font-bold px-2 py-0.5 rounded">Bulk Business Mode</span>
          ) : (
            <span className="text-[9px] bg-emerald-500/20 text-emerald-300 font-bold px-2 py-0.5 rounded">Digital Escrow Protection</span>
          )}
        </div>

        {renderPage()}
      </main>

      {/* FIXED BOTTOM NAVIGATION */}
      <nav className={`fixed bottom-0 left-0 right-0 z-40 border-t safe-padding-bottom flex items-center justify-around h-16 transition-colors ${
        theme === 'dark' ? 'bg-[#0a1122]/95 border-slate-800' : 'bg-white/95 border-slate-200'
      } backdrop-blur-md`}>
        {space === 'buyer' ? (
          <>
            <button onClick={() => navTo('#/')} className={`flex flex-col items-center justify-center w-14 h-full ${currentHash === '#/' || currentHash === '#/home' ? 'text-emerald-500' : 'text-slate-500'}`}>
              <Home className="w-5 h-5 mb-0.5" />
              <span className="text-[9px] font-semibold">Home</span>
            </button>
            <button onClick={() => navTo('#/shop')} className={`flex flex-col items-center justify-center w-14 h-full ${currentHash === '#/shop' ? 'text-emerald-500' : 'text-slate-500'}`}>
              <ShoppingBag className="w-5 h-5 mb-0.5" />
              <span className="text-[9px] font-semibold">Shop</span>
            </button>
            <button onClick={() => navTo('#/orders')} className={`flex flex-col items-center justify-center w-14 h-full ${currentHash === '#/orders' ? 'text-emerald-500' : 'text-slate-500'}`}>
              <Bookmark className="w-5 h-5 mb-0.5" />
              <span className="text-[9px] font-semibold">Purchases</span>
            </button>
            <button onClick={() => navTo('#/profile')} className={`flex flex-col items-center justify-center w-14 h-full ${currentHash === '#/profile' ? 'text-emerald-500' : 'text-slate-500'}`}>
              <User className="w-5 h-5 mb-0.5" />
              <span className="text-[9px] font-semibold">Settings</span>
            </button>
          </>
        ) : (
          <>
            <button onClick={() => navTo('#/seller-dashboard')} className={`flex flex-col items-center justify-center w-14 h-full ${currentHash === '#/seller-dashboard' ? 'text-emerald-500' : 'text-slate-500'}`}>
              <Grid className="w-5 h-5 mb-0.5" />
              <span className="text-[9px] font-semibold">Dash</span>
            </button>
            <button onClick={() => navTo('#/sell')} className={`flex flex-col items-center justify-center w-14 h-full ${currentHash === '#/sell' ? 'text-emerald-500' : 'text-slate-500'}`}>
              <Plus className="w-5 h-5 mb-0.5" />
              <span className="text-[9px] font-semibold">Add Wares</span>
            </button>
            <button onClick={() => navTo('#/analytics')} className={`flex flex-col items-center justify-center w-14 h-full ${currentHash === '#/analytics' ? 'text-emerald-500' : 'text-slate-500'}`}>
              <TrendingUp className="w-5 h-5 mb-0.5" />
              <span className="text-[9px] font-semibold">Metrics</span>
            </button>
            <button onClick={() => navTo('#/affiliate')} className={`flex flex-col items-center justify-center w-14 h-full ${currentHash === '#/affiliate' ? 'text-emerald-500' : 'text-slate-500'}`}>
              <Users className="w-5 h-5 mb-0.5" />
              <span className="text-[9px] font-semibold">Affiliate</span>
            </button>
          </>
        )}
      </nav>

      {/* TOAST PANEL */}
      <div className="fixed bottom-20 left-4 right-4 z-50 flex flex-col space-y-2 max-w-sm mx-auto pointer-events-none">
        {toasts.map(t => (
          <div key={t.id} className="pointer-events-auto p-3 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-400">{t.message}</span>
            <button onClick={() => removeToast(t.id)} className="text-slate-500 hover:text-white">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * 1. AUTH PAGE
 */
function AuthPage() {
  const { setUser, addToast } = useApp();
  const [email, setEmail] = useState('');
  const [isForgot, setForgot] = useState(false);

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      addToast('error', 'Please enter your email.');
      return;
    }
    const profile = supabase.login(email);
    setUser(profile);
    addToast('success', `Welcome back to Sellizi Fintech secure node: ${email}`);
  };

  return (
    <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-4 animate-slide-in">
      <div className="text-center">
        <h3 className="text-lg font-black tracking-wider text-emerald-500">SELLIZI FINTECH ESCROW</h3>
        <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">Standalone Secure Node authentication</p>
      </div>

      <form onSubmit={handleAuth} className="space-y-3">
        <div>
          <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Email Address</label>
          <input 
            type="email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs" 
            placeholder="ceo@firm.com"
          />
        </div>

        <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black p-3.5 rounded-xl text-xs uppercase tracking-wider">
          Connect Store Credentials
        </button>
      </form>

      <button onClick={() => setForgot(!isForgot)} className="text-xs text-center block w-full text-slate-500 hover:underline">
        {isForgot ? 'Connect normally' : 'Forgot Password? Recover key'}
      </button>
    </div>
  );
}

/**
 * 2. HOME PAGE (Buyer marketplace discovery)
 */
function HomePage() {
  const { navTo, t } = useApp();
  const [activeSlide, setActiveSlide] = useState(0);

  const slides = [
    { title: t('hero.title.1'), desc: t('hero.desc.1'), img: 'https://images.unsplash.com/photo-1542435503-956c469947f6?auto=format&fit=crop&w=800&q=80' },
    { title: t('hero.title.2'), desc: t('hero.desc.2'), img: 'https://images.unsplash.com/photo-1611605698335-8b15d27e03f9?auto=format&fit=crop&w=800&q=80' },
    { title: t('hero.title.3'), desc: t('hero.desc.3'), img: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80' },
    { title: t('hero.title.4'), desc: t('hero.desc.4'), img: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80' }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide(prev => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const products = supabase.getProducts().filter(p => p.isPublished && !p.isDeleted);

  return (
    <div className="space-y-6 animate-page-transition">
      {/* Dynamic Slide Carousel */}
      <div className="relative rounded-2xl overflow-hidden h-40 shadow-xl">
        <img src={slides[activeSlide].img} alt="carousel" className="absolute inset-0 w-full h-full object-cover brightness-50" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
        <div className="absolute inset-0 p-4 flex flex-col justify-end">
          <span className="text-[9px] bg-emerald-500 text-slate-950 px-2 py-0.5 rounded font-black uppercase w-max mb-1.5">PROMOTIONAL</span>
          <h3 className="text-xs font-black text-white uppercase tracking-wider">{slides[activeSlide].title}</h3>
          <p className="text-[10px] text-slate-300 mt-1 line-clamp-1">{slides[activeSlide].desc}</p>
        </div>
      </div>

      {/* Showcase Grid */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">Featured Standalone Digital Assets</h4>
          <button onClick={() => navTo('#/shop')} className="text-xs text-emerald-500 font-bold hover:underline">View All</button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {products.map(p => (
            <div 
              key={p.id} 
              onClick={() => navTo(`#/product/${p.id}`)}
              className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col cursor-pointer hover:border-emerald-500/30 transition-all shadow-md"
            >
              <img src={p.thumbnailUrl} alt={p.title} className="w-full aspect-video object-cover" />
              <div className="p-3 space-y-1.5 flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-[8px] bg-slate-950 text-slate-400 px-1.5 py-0.5 rounded font-bold uppercase">{p.type}</span>
                  <h5 className="text-xs font-bold line-clamp-1 text-slate-200 mt-1">{p.title}</h5>
                  <p className="text-[10px] text-slate-400 line-clamp-2 mt-0.5">{p.description}</p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                  <span className="text-xs font-black text-emerald-400">{formatPrice(p.price, p.currency)}</span>
                  <span className="text-[10px] text-amber-400 font-bold flex items-center">
                    <Star className="w-3 h-3 text-amber-400 fill-amber-400 mr-0.5" />
                    {p.rating}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * 3. SHOP PAGE
 */
function ShopPage() {
  const { navTo, addToast } = useApp();
  const [search, setSearch] = useState('');
  const [aiAnalyzing, setAiAnalyzing] = useState(false);
  const [aiMessage, setAiMessage] = useState('');

  const products = supabase.getProducts().filter(p => p.isPublished && !p.isDeleted);

  const handleAiSearch = () => {
    if (!search.trim()) return;
    setAiAnalyzing(true);
    setAiMessage('');
    setTimeout(() => {
      setAiAnalyzing(false);
      setAiMessage(`Claude API parsed: Semantically matched 2 items under category 'Tech'. Showing optimized code & account structures.`);
      addToast('success', 'Claude AI Smart search executed successfully!');
    }, 1200);
  };

  const filtered = products.filter(p => {
    return p.title.toLowerCase().includes(search.toLowerCase()) || p.description.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="space-y-4 animate-page-transition">
      <div className="relative">
        <input 
          type="text" 
          value={search} 
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search Ebooks, accounts, source codes..."
          className="w-full p-3.5 pl-11 pr-24 bg-slate-900 border border-slate-800 rounded-xl text-xs"
        />
        <Search className="absolute left-4 top-4 w-4 h-4 text-slate-500" />
        <button 
          onClick={handleAiSearch}
          className="absolute right-2 top-2 bg-emerald-500 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-[10px] uppercase"
        >
          AI Search
        </button>
      </div>

      {aiAnalyzing && (
        <div className="p-3 bg-[#0d222e] border border-emerald-500/20 rounded-xl text-center">
          <p className="text-[10px] text-emerald-400 font-bold animate-pulse">Claude is parsing semantic variables...</p>
        </div>
      )}

      {aiMessage && (
        <div className="p-3 bg-emerald-950/20 border border-emerald-500/30 rounded-xl">
          <p className="text-[10px] text-slate-300">{aiMessage}</p>
        </div>
      )}

      <div className="space-y-3">
        {filtered.map(p => (
          <div 
            key={p.id} 
            onClick={() => navTo(`#/product/${p.id}`)}
            className="p-3 bg-slate-900 border border-slate-800 rounded-2xl flex items-center space-x-3 cursor-pointer hover:border-emerald-500/30 transition-all"
          >
            <img src={p.thumbnailUrl} alt={p.title} className="w-16 h-12 object-cover rounded-xl" />
            <div className="flex-1 overflow-hidden">
              <div className="flex justify-between items-center">
                <span className="text-[8px] bg-slate-950 text-slate-400 px-1.5 py-0.5 rounded font-bold uppercase">{p.type}</span>
                <span className="text-xs font-black text-emerald-400">{formatPrice(p.price, p.currency)}</span>
              </div>
              <h5 className="text-xs font-bold text-slate-200 mt-1 truncate">{p.title}</h5>
              <p className="text-[10px] text-slate-400 line-clamp-1">{p.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * 4. PRODUCT DETAIL PAGE
 */
function ProductDetailPage({ id }: { id: string }) {
  const { setCartProduct, navTo, toggleWishlist, wishlist } = useApp();
  const product = supabase.getProductById(id);

  if (!product) return <div className="p-4 text-center">Product not found.</div>;

  const handleBuy = () => {
    setCartProduct(product);
    navTo('#/checkout');
  };

  return (
    <div className="space-y-4 animate-page-transition">
      <button onClick={() => navTo('#/')} className="flex items-center space-x-1 text-slate-400 hover:text-white transition-colors">
        <ArrowLeft className="w-4 h-4" />
        <span className="text-xs font-bold uppercase">Back</span>
      </button>

      <img src={product.thumbnailUrl} alt={product.title} className="w-full aspect-video object-cover rounded-2xl shadow-md" />

      <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-3">
        <div className="flex justify-between items-start">
          <div>
            <span className="text-[9px] bg-slate-950 text-slate-400 px-2 py-0.5 rounded font-black uppercase">{product.type}</span>
            <h3 className="text-sm font-black text-white mt-1">{product.title}</h3>
          </div>
          <span className="text-sm font-black text-emerald-400 shrink-0">{formatPrice(product.price, product.currency)}</span>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed">{product.description}</p>

        {/* Dynamic specification display based on product type attributes */}
        {product.attributes && (
          <div className="p-3 bg-slate-950 border border-slate-800/80 rounded-xl space-y-1 text-xs">
            <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Dynamic Spec attributes</p>
            {product.attributes.ebookFormat && <p><span className="text-slate-500">Format:</span> {product.attributes.ebookFormat}</p>}
            {product.attributes.codeMainLanguage && <p><span className="text-slate-500">Language:</span> {product.attributes.codeMainLanguage}</p>}
            {product.attributes.accountPlatform && <p><span className="text-slate-500">Platform:</span> {product.attributes.accountPlatform}</p>}
          </div>
        )}

        <div className="flex space-x-2 pt-2">
          <button 
            onClick={handleBuy}
            className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black p-3.5 rounded-xl text-xs uppercase"
          >
            Buy Instantly via Ashtechpay
          </button>
          
          <button 
            onClick={() => toggleWishlist(product.id)}
            className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-400 hover:text-rose-500"
          >
            <Heart className={`w-4 h-4 ${wishlist.includes(product.id) ? 'fill-rose-500 text-rose-500' : ''}`} />
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * 5. CHECKOUT PAGE (All countries & operators)
 */
function CheckoutPage() {
  const { cartProduct, appliedDiscount, applyDiscountCode, clearDiscount, user, addToast, navTo } = useApp();
  const [selectedCountry, setSelectedCountry] = useState(ASHTECHPAY_COUNTRIES[0]);
  const [operator, setOperator] = useState(ASHTECHPAY_COUNTRIES[0].operators[0]);
  const [phone, setPhone] = useState('');
  const [coupon, setCoupon] = useState('');
  const [isPolling, setPolling] = useState(false);

  if (!cartProduct) return <div className="p-4 text-center">Cart empty.</div>;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    applyDiscountCode(coupon);
  };

  const handlePay = async () => {
    if (!phone) {
      addToast('error', 'Mobile Money number is required.');
      return;
    }
    setPolling(true);

    const ref = 'SLZ-' + Math.floor(Math.random() * 90000 + 10000);
    const finalPrice = appliedDiscount ? Math.round(cartProduct.price * 0.9) : cartProduct.price;

    const response = await initiateAshtechpayPayment({
      phone,
      amount: finalPrice,
      currency: cartProduct.currency,
      operator,
      country: selectedCountry.name,
      email: user?.email || 'client@test.com',
      reference: ref,
      reason: `Standalone checkout: ${cartProduct.title}`
    });

    setTimeout(async () => {
      const check = await checkAshtechpayStatus(response.reference);
      setPolling(false);
      if (check.status === 'SUCCESS') {
        supabase.addOrder({
          productId: cartProduct.id,
          productName: cartProduct.title,
          productThumbnail: cartProduct.thumbnailUrl,
          productType: cartProduct.type,
          price: finalPrice,
          currency: cartProduct.currency,
          buyerId: user?.id || 'guest-buyer',
          buyerEmail: user?.email || 'guest@sellizi.com',
          sellerId: cartProduct.sellerId,
          sellerName: cartProduct.sellerName,
          paymentMethod: 'ashtechpay',
          paymentPhone: phone,
          paymentOperator: operator,
          source: 'marketplace'
        });
        addToast('success', 'Ashtechpay payment confirmed securely!');
        navTo('#/orders');
      }
    }, 4000);
  };

  return (
    <div className="space-y-4 animate-page-transition">
      <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">Order Invoice Checkout</h3>
      
      <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex items-center space-x-3">
        <img src={cartProduct.thumbnailUrl} alt={cartProduct.title} className="w-14 h-11 object-cover rounded-lg" />
        <div className="flex-1 overflow-hidden">
          <h4 className="text-xs font-bold truncate text-slate-200">{cartProduct.title}</h4>
          <p className="text-xs font-black text-emerald-400 mt-1">{formatPrice(cartProduct.price, cartProduct.currency)}</p>
        </div>
      </div>

      {/* Coupon */}
      <form onSubmit={handleApplyCoupon} className="flex space-x-2">
        <input 
          type="text" 
          value={coupon} 
          onChange={(e) => setCoupon(e.target.value)} 
          placeholder="Coupon Key (e.g. EXTRA10)"
          className="flex-1 p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs"
        />
        <button type="submit" className="bg-slate-800 text-white font-bold px-4 rounded-xl text-xs">Apply</button>
      </form>

      {appliedDiscount && (
        <div className="p-2.5 bg-emerald-950/20 border border-emerald-500/20 rounded-xl flex justify-between items-center text-xs text-emerald-400">
          <span>Active coupon applied!</span>
          <button onClick={clearDiscount} className="text-rose-400 font-bold hover:underline">Remove</button>
        </div>
      )}

      {/* Country selection with operator lists */}
      <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-3.5">
        <div>
          <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Target Country</label>
          <select 
            value={selectedCountry.code} 
            onChange={(e) => {
              const matched = ASHTECHPAY_COUNTRIES.find(c => c.code === e.target.value);
              if (matched) {
                setSelectedCountry(matched);
                setOperator(matched.operators[0]);
              }
            }}
            className="w-full p-2.5 bg-slate-950 border border-slate-850 rounded-xl text-xs font-semibold"
          >
            {ASHTECHPAY_COUNTRIES.map(c => <option key={c.code} value={c.code}>{c.name} ({c.currency})</option>)}
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Mobile Money Operator</label>
          <select 
            value={operator} 
            onChange={(e) => setOperator(e.target.value)}
            className="w-full p-2.5 bg-slate-950 border border-slate-850 rounded-xl text-xs font-semibold"
          >
            {selectedCountry.operators.map(op => <option key={op} value={op}>{op}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Phone Number (With {selectedCountry.dialCode})</label>
          <input 
            type="text" 
            value={phone} 
            onChange={(e) => setPhone(e.target.value)}
            placeholder={`${selectedCountry.dialCode} 677...`}
            className="w-full p-2.5 bg-slate-950 border border-slate-850 rounded-xl text-xs" 
          />
        </div>
      </div>

      <button 
        onClick={handlePay}
        className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black p-4 rounded-xl text-xs uppercase"
      >
        Confirm Purchase & Launch Ashtechpay
      </button>

      {isPolling && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl text-center space-y-4 max-w-sm w-full">
            <RefreshCw className="w-10 h-10 text-emerald-500 animate-spin mx-auto" />
            <h4 className="text-xs font-black uppercase text-slate-200">Processing Ashtech Pay transaction...</h4>
            <p className="text-[11px] text-slate-400">We are polling the payment confirmation status on your mobile network securely.</p>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * 6. ORDERS PAGE (Dynamic viewer/media player according to 15 digital types)
 */
function OrdersPage() {
  const { user } = useApp();
  const [activeMediaUrl, setActiveMediaUrl] = useState<string | null>(null);
  const [activeCredentials, setActiveCredentials] = useState<AccountSlot[] | null>(null);

  const orders = user 
    ? supabase.getOrders().filter(o => o.buyerId === user.id)
    : [];

  const handleAccessProduct = (productId: string) => {
    const prod = supabase.getProductById(productId);
    if (!prod) return;

    if (prod.type === 'course' && prod.attributes?.courseGlobalVideoUrl) {
      setActiveMediaUrl(prod.attributes.courseGlobalVideoUrl);
    } else if (prod.type === 'account' && prod.attributes?.accountSlots) {
      setActiveCredentials(prod.attributes.accountSlots);
    } else {
      setActiveMediaUrl('https://www.w3schools.com/html/mov_bbb.mp4'); // Default mock video preview file
    }
  };

  return (
    <div className="space-y-4 animate-page-transition">
      <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">My Purchased Digital Assets</h3>

      <div className="space-y-3">
        {orders.length === 0 ? (
          <div className="p-6 bg-slate-900/50 border border-slate-800 text-center rounded-2xl">
            <AlertCircle className="w-6 h-6 text-slate-600 mx-auto mb-2" />
            <p className="text-xs text-slate-500">You have no active purchased digital licenses.</p>
          </div>
        ) : (
          orders.map(ord => (
            <div key={ord.id} className="p-3.5 bg-slate-900 border border-slate-800 rounded-2xl space-y-3">
              <div className="flex items-center space-x-3">
                <img src={ord.productThumbnail} alt={ord.productName} className="w-12 h-9 object-cover rounded-lg" />
                <div className="flex-1 overflow-hidden">
                  <h4 className="text-xs font-bold text-slate-200 truncate">{ord.productName}</h4>
                  <p className="text-[10px] text-slate-500 font-mono">Ref: {ord.reference}</p>
                </div>
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-slate-800/60">
                <span className="text-[9px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded font-black uppercase">{ord.productType}</span>
                <button 
                  onClick={() => handleAccessProduct(ord.productId)}
                  className="bg-slate-950 border border-slate-800 hover:border-emerald-500 text-emerald-400 font-bold px-3 py-1.5 rounded-lg text-[10px] uppercase flex items-center space-x-1"
                >
                  <Play className="w-3 h-3 fill-emerald-400" />
                  <span>Access & Play Preview</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Embedded video preview element */}
      {activeMediaUrl && (
        <div className="p-4 bg-slate-950 border border-emerald-500/30 rounded-2xl space-y-3 shadow-xl">
          <div className="flex justify-between items-center">
            <h4 className="text-xs font-black uppercase text-emerald-400 flex items-center space-x-1.5">
              <Video className="w-4 h-4" />
              <span>SELLIZI Premium Playback Stream</span>
            </h4>
            <button onClick={() => setActiveMediaUrl(null)} className="text-rose-500 text-xs font-bold hover:underline">Close</button>
          </div>
          <video src={activeMediaUrl} controls className="w-full rounded-xl bg-black border border-slate-800 aspect-video" autoPlay />
          <p className="text-[9px] text-slate-500 text-center italic">Streaming secure playback using encrypted token endpoints.</p>
        </div>
      )}

      {/* Credentials Slots viewer modal */}
      {activeCredentials && (
        <div className="p-4 bg-slate-950 border border-amber-500/30 rounded-2xl space-y-3.5">
          <div className="flex justify-between items-center">
            <h4 className="text-xs font-black uppercase text-amber-500 flex items-center space-x-1.5">
              <Lock className="w-4 h-4" />
              <span>Decrypted Account Login Slots</span>
            </h4>
            <button onClick={() => setActiveCredentials(null)} className="text-rose-500 text-xs font-bold hover:underline">Close</button>
          </div>
          <div className="space-y-2">
            {activeCredentials.map((slot, idx) => (
              <div key={idx} className="p-2 bg-slate-900 border border-slate-800 rounded-lg flex justify-between items-center text-xs">
                <div>
                  <p className="text-[9px] text-slate-500 font-bold uppercase">{slot.label}</p>
                  <p className="font-mono text-emerald-400 font-semibold mt-0.5">{slot.value}</p>
                </div>
                <button 
                  onClick={() => { navigator.clipboard.writeText(slot.value); }}
                  className="p-1 bg-slate-800 rounded text-slate-400 hover:text-white"
                >
                  <Copy className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * 7. PRODUCT LISTING CREATOR FOR 15 SPECIFIC DIGITAL TYPES
 */
type ProductTypeOption = 
  | 'ebook' | 'account' | 'course' | 'source_code' | 'subscription' 
  | 'social' | 'graphics' | 'db_dump' | 'api_token' | 'audio' 
  | 'license' | 'template' | 'print_model' | 'event_pass' | 'domain';

function SellPage() {
  const { user, addToast, navTo } = useApp();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState<'Finance' | 'Marketing' | 'Social' | 'Education' | 'Tech' | 'Other'>('Finance');
  const [thumbnailUrl, setThumbnailUrl] = useState('https://images.unsplash.com/photo-1614680376593-902f74fa0d41?auto=format&fit=crop&w=400&q=80');
  
  // Selected product type among 15 available options
  const [type, setType] = useState<ProductTypeOption>('ebook');

  // Dynamic input fields corresponding to product types
  const [ebookFormat, setEbookFormat] = useState('pdf');
  const [accountPlatform, setAccountPlatform] = useState('Netflix');
  const [accountEmail, setAccountEmail] = useState('');
  const [accountPassword, setAccountPassword] = useState('');
  
  const [courseGlobalVideoUrl, setCourseGlobalVideoUrl] = useState('https://www.w3schools.com/html/mov_bbb.mp4');
  const [codeMainLanguage, setCodeMainLanguage] = useState('Python / React');
  const [codeGithubPreviewUrl] = useState('');
  
  const [subscriptionDurationDays, setSubscriptionDurationDays] = useState('30');
  const [socialPlatform, setSocialPlatform] = useState('TikTok');
  const [socialFollowersCount, setSocialFollowersCount] = useState('15000');
  const [graphicsPlatform, setGraphicsPlatform] = useState('Figma');
  const [dbType, setDbType] = useState('PostgreSQL');
  const [apiEndpoint, setApiEndpoint] = useState('https://api.sellizi.com/v1/auth');
  const [audioFileFormat, setAudioFileFormat] = useState('MP3');
  const [licenseKeyFormat, setLicenseKeyFormat] = useState('SLZ-XXXX-XXXX');
  const [templatePlatform, setTemplatePlatform] = useState('Notion Dashboard');
  const [printModelFormat, setPrintModelFormat] = useState('STL');
  const [eventDate, setEventDate] = useState('');
  const [domainRegistrar, setDomainRegistrar] = useState('Namecheap');

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !price) {
      addToast('error', 'Please enter a title and price.');
      return;
    }

    // Assemble dyn attributes
    const attributes: any = {};
    if (type === 'ebook') {
      attributes.ebookFormat = ebookFormat;
    } else if (type === 'account') {
      attributes.accountPlatform = accountPlatform;
      attributes.accountSlots = [
        { id: 'slot-1', type: 'email_password', label: `${accountPlatform} Admin credentials`, value: `${accountEmail || 'admin@demo.com'} : ${accountPassword || 'pass-key'}` }
      ];
    } else if (type === 'course') {
      attributes.courseGlobalVideoUrl = courseGlobalVideoUrl;
      attributes.courseModules = [
        { id: 'mod-1', moduleName: 'Chapter Introduction Video', chapters: [{ id: 'ch-1', title: 'Start training course', videoUrl: courseGlobalVideoUrl, duration: '15m' }] }
      ];
    } else if (type === 'source_code') {
      attributes.codeMainLanguage = codeMainLanguage;
      attributes.codeGithubPreviewUrl = codeGithubPreviewUrl;
    } else if (type === 'subscription') {
      attributes.subscriptionDurationDays = parseInt(subscriptionDurationDays);
    } else if (type === 'social') {
      attributes.socialPlatform = socialPlatform;
      attributes.socialFollowersCount = parseInt(socialFollowersCount);
    } else if (type === 'graphics') {
      attributes.graphicsPlatform = graphicsPlatform;
    } else if (type === 'db_dump') {
      attributes.dbType = dbType;
    } else if (type === 'api_token') {
      attributes.apiEndpoint = apiEndpoint;
    } else if (type === 'audio') {
      attributes.audioFileFormat = audioFileFormat;
    } else if (type === 'license') {
      attributes.licenseKeyFormat = licenseKeyFormat;
    } else if (type === 'template') {
      attributes.templatePlatform = templatePlatform;
    } else if (type === 'print_model') {
      attributes.printModelFormat = printModelFormat;
    } else if (type === 'event_pass') {
      attributes.eventDate = eventDate;
    } else if (type === 'domain') {
      attributes.domainRegistrar = domainRegistrar;
    }

    supabase.addProduct({
      title,
      description: description || 'Digital product key delivery description.',
      price: parseFloat(price),
      currency: user?.currency || 'XAF',
      type,
      category,
      thumbnailUrl,
      fileUrl: 'https://sellizi-storage.supabase.co/secure-download.zip',
      demoUrl: 'https://sellizi.com/preview',
      isPublished: true,
      isDeleted: false,
      affiliateCommissionPercent: 12,
      attributes
    });

    addToast('success', 'Digital asset listed successfully across marketplaces!');
    navTo('#/seller-dashboard');
  };

  return (
    <form onSubmit={handlePublish} className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-4 animate-page-transition">
      <div className="border-b border-slate-800 pb-2">
        <h3 className="text-xs font-black uppercase text-emerald-400">Marketplace Listing Engine</h3>
        <p className="text-[10px] text-slate-500">Configure delivery fields securely for buyers.</p>
      </div>

      <div>
        <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Dynamic Product Delivery Type (15 Available)</label>
        <select 
          value={type} 
          onChange={(e) => setType(e.target.value as any)}
          className="w-full p-2.5 bg-slate-950 border border-slate-850 rounded-xl text-xs font-semibold text-emerald-400"
        >
          <option value="ebook">1. Ebook (PDF, Epub guide)</option>
          <option value="account">2. Credentials Account (Netflix, ChatGPT slots)</option>
          <option value="course">3. Video Course Module (Interactive playlist)</option>
          <option value="source_code">4. Source Code Boilerplate (Zip archive)</option>
          <option value="subscription">5. Premium Subscription Lease</option>
          <option value="social">6. Social Media Organic Handle</option>
          <option value="graphics">7. Figma / Graphics Asset</option>
          <option value="db_dump">8. SQL Database Dump export</option>
          <option value="api_token">9. API Token Access Key</option>
          <option value="audio">10. Audio & Podcast file</option>
          <option value="license">11. Software License Key Registry</option>
          <option value="template">12. Notion / Office Template file</option>
          <option value="print_model">13. 3D STL Print Model</option>
          <option value="event_pass">14. Digital Ticket Pass</option>
          <option value="domain">15. Registrar Domain Name transfer</option>
        </select>
      </div>

      {/* DYNAMIC FORM SEGMENTS */}
      <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-3 animate-slide-in">
        <span className="text-[9px] text-emerald-500 font-bold uppercase tracking-wider">Dynamic Type Specific Variables</span>
        
        {type === 'ebook' && (
          <div>
            <label className="block text-[9px] text-slate-400 font-semibold mb-1">Ebook Format type</label>
            <select value={ebookFormat} onChange={e => setEbookFormat(e.target.value)} className="w-full p-2 bg-slate-900 border border-slate-800 rounded text-xs">
              <option value="pdf">PDF File</option>
              <option value="epub">EPUB File</option>
            </select>
          </div>
        )}

        {type === 'account' && (
          <div className="space-y-2">
            <div>
              <label className="block text-[9px] text-slate-400 font-semibold mb-1">Platform Name</label>
              <input type="text" value={accountPlatform} onChange={e => setAccountPlatform(e.target.value)} className="w-full p-2 bg-slate-900 border border-slate-800 rounded text-xs" placeholder="E.g. ChatGPT Plus" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input type="text" value={accountEmail} onChange={e => setAccountEmail(e.target.value)} className="p-2 bg-slate-900 border border-slate-800 rounded text-xs" placeholder="Email/ID Slot" />
              <input type="text" value={accountPassword} onChange={e => setAccountPassword(e.target.value)} className="p-2 bg-slate-900 border border-slate-800 rounded text-xs" placeholder="Password PIN" />
            </div>
          </div>
        )}

        {type === 'course' && (
          <div>
            <label className="block text-[9px] text-slate-400 font-semibold mb-1">Embedded Lecture Preview URL</label>
            <input type="text" value={courseGlobalVideoUrl} onChange={e => setCourseGlobalVideoUrl(e.target.value)} className="w-full p-2 bg-slate-900 border border-slate-800 rounded text-xs" />
          </div>
        )}

        {type === 'source_code' && (
          <div>
            <label className="block text-[9px] text-slate-400 font-semibold mb-1">Language / Framework</label>
            <input type="text" value={codeMainLanguage} onChange={e => setCodeMainLanguage(e.target.value)} className="w-full p-2 bg-slate-900 border border-slate-800 rounded text-xs" placeholder="React / Supabase" />
          </div>
        )}

        {type === 'subscription' && (
          <div>
            <label className="block text-[9px] text-slate-400 font-semibold mb-1">Validity duration (Days)</label>
            <input type="number" value={subscriptionDurationDays} onChange={e => setSubscriptionDurationDays(e.target.value)} className="w-full p-2 bg-slate-900 border border-slate-800 rounded text-xs" />
          </div>
        )}

        {type === 'social' && (
          <div className="grid grid-cols-2 gap-2">
            <input type="text" value={socialPlatform} onChange={e => setSocialPlatform(e.target.value)} className="p-2 bg-slate-900 border border-slate-800 rounded text-xs" placeholder="TikTok" />
            <input type="text" value={socialFollowersCount} onChange={e => setSocialFollowersCount(e.target.value)} className="p-2 bg-slate-900 border border-slate-800 rounded text-xs" placeholder="Followers Count" />
          </div>
        )}

        {type === 'graphics' && (
          <div>
            <label className="block text-[9px] text-slate-400 font-semibold mb-1">Graphics Platform Link</label>
            <input type="text" value={graphicsPlatform} onChange={e => setGraphicsPlatform(e.target.value)} className="w-full p-2 bg-slate-900 border border-slate-800 rounded text-xs" />
          </div>
        )}

        {type === 'db_dump' && (
          <div>
            <label className="block text-[9px] text-slate-400 font-semibold mb-1">Database Type</label>
            <input type="text" value={dbType} onChange={e => setDbType(e.target.value)} className="w-full p-2 bg-slate-900 border border-slate-800 rounded text-xs" />
          </div>
        )}

        {type === 'api_token' && (
          <div>
            <label className="block text-[9px] text-slate-400 font-semibold mb-1">API Endpoint URL</label>
            <input type="text" value={apiEndpoint} onChange={e => setApiEndpoint(e.target.value)} className="w-full p-2 bg-slate-900 border border-slate-800 rounded text-xs" />
          </div>
        )}

        {type === 'audio' && (
          <div>
            <label className="block text-[9px] text-slate-400 font-semibold mb-1">Audio File Format</label>
            <input type="text" value={audioFileFormat} onChange={e => setAudioFileFormat(e.target.value)} className="w-full p-2 bg-slate-900 border border-slate-800 rounded text-xs" />
          </div>
        )}

        {type === 'license' && (
          <div>
            <label className="block text-[9px] text-slate-400 font-semibold mb-1">Key Format Model</label>
            <input type="text" value={licenseKeyFormat} onChange={e => setLicenseKeyFormat(e.target.value)} className="w-full p-2 bg-slate-900 border border-slate-800 rounded text-xs" />
          </div>
        )}

        {type === 'template' && (
          <div>
            <label className="block text-[9px] text-slate-400 font-semibold mb-1">Template Base</label>
            <input type="text" value={templatePlatform} onChange={e => setTemplatePlatform(e.target.value)} className="w-full p-2 bg-slate-900 border border-slate-800 rounded text-xs" />
          </div>
        )}

        {type === 'print_model' && (
          <div>
            <label className="block text-[9px] text-slate-400 font-semibold mb-1">3D File Format</label>
            <input type="text" value={printModelFormat} onChange={e => setPrintModelFormat(e.target.value)} className="w-full p-2 bg-slate-900 border border-slate-800 rounded text-xs" />
          </div>
        )}

        {type === 'event_pass' && (
          <div>
            <label className="block text-[9px] text-slate-400 font-semibold mb-1">Event Target Date</label>
            <input type="date" value={eventDate} onChange={e => setEventDate(e.target.value)} className="w-full p-2 bg-slate-900 border border-slate-800 rounded text-xs" />
          </div>
        )}

        {type === 'domain' && (
          <div>
            <label className="block text-[9px] text-slate-400 font-semibold mb-1">Registrar Server Provider</label>
            <input type="text" value={domainRegistrar} onChange={e => setDomainRegistrar(e.target.value)} className="w-full p-2 bg-slate-900 border border-slate-800 rounded text-xs" />
          </div>
        )}
      </div>

      <div>
        <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Product Listing Title</label>
        <input 
          type="text" 
          value={title} 
          onChange={(e) => setTitle(e.target.value)} 
          className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs"
          placeholder="E.g. Sovereign Portfolio script"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Retail Price ({user?.currency || 'XAF'})</label>
          <input 
            type="number" 
            value={price} 
            onChange={(e) => setPrice(e.target.value)} 
            className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Niche Category</label>
          <select 
            value={category} 
            onChange={(e) => setCategory(e.target.value as any)}
            className="w-full p-2.5 bg-slate-950 border border-slate-850 rounded-xl text-xs"
          >
            {['Finance', 'Marketing', 'Social', 'Education', 'Tech', 'Other'].map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Listing Display Cover Image URL</label>
        <input 
          type="text" 
          value={thumbnailUrl} 
          onChange={(e) => setThumbnailUrl(e.target.value)} 
          className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs"
        />
      </div>

      <div>
        <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Brief Description</label>
        <textarea 
          value={description} 
          onChange={(e) => setDescription(e.target.value)} 
          className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs h-16"
        />
      </div>

      <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black p-3.5 rounded-xl text-xs uppercase tracking-wider">
        Publish standalone asset
      </button>
    </form>
  );
}

/**
 * 8. SELLER DASHBOARD (Bulk up to 30+ Advanced Marketing and Business Tools)
 */
function SellerDashboardPage() {
  const { user, addToast } = useApp();
  const [activeTab, setActiveTab] = useState<'listings' | 'marketing' | 'crm' | 'finance'>('listings');

  const products = user 
    ? supabase.getProducts().filter(p => p.sellerId === user.id && !p.isDeleted)
    : [];

  const handleRunTool = (toolName: string) => {
    addToast('success', `Executed Tool: ${toolName} completed in offline cache sandbox.`);
  };

  return (
    <div className="space-y-5 animate-page-transition">
      <div className="flex justify-between items-center bg-slate-900 p-4 border border-slate-800 rounded-2xl">
        <div>
          <p className="text-[10px] text-slate-500 uppercase font-black">Escrow Wallet</p>
          <h3 className="text-xl font-black text-emerald-400">{formatPrice(user?.walletBalance || 0, user?.currency || 'XAF')}</h3>
        </div>
        <div className="text-right">
          <p className="text-[10px] text-slate-500 uppercase font-black">Rank</p>
          <span className="text-xs text-emerald-400 font-bold uppercase">{user?.sellerLevel}</span>
        </div>
      </div>

      {/* Grid of Bulk Space Tabs */}
      <div className="grid grid-cols-4 gap-1.5 bg-slate-950 p-1 border border-slate-850 rounded-xl">
        <button onClick={() => setActiveTab('listings')} className={`py-2 text-[9px] font-black uppercase tracking-wider rounded transition-all ${activeTab === 'listings' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'}`}>Wares</button>
        <button onClick={() => setActiveTab('marketing')} className={`py-2 text-[9px] font-black uppercase tracking-wider rounded transition-all ${activeTab === 'marketing' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'}`}>Promo</button>
        <button onClick={() => setActiveTab('crm')} className={`py-2 text-[9px] font-black uppercase tracking-wider rounded transition-all ${activeTab === 'crm' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'}`}>CRM</button>
        <button onClick={() => setActiveTab('finance')} className={`py-2 text-[9px] font-black uppercase tracking-wider rounded transition-all ${activeTab === 'finance' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'}`}>Suite</button>
      </div>

      {/* TAB 1: LISTINGS */}
      {activeTab === 'listings' && (
        <div className="space-y-3 animate-slide-in">
          <div className="flex justify-between items-center text-xs font-bold text-slate-400">
            <span>Only Your Standalone Products</span>
            <span>({products.length})</span>
          </div>

          {products.map(p => (
            <div key={p.id} className="p-3 bg-slate-900 border border-slate-800 rounded-xl flex justify-between items-center">
              <div className="flex items-center space-x-2.5 overflow-hidden">
                <img src={p.thumbnailUrl} alt={p.title} className="w-10 h-7 object-cover rounded shrink-0" />
                <div className="overflow-hidden">
                  <h4 className="text-xs font-bold truncate text-slate-300">{p.title}</h4>
                  <p className="text-[9px] text-slate-500">{p.salesCount} sold | {formatPrice(p.price, p.currency)}</p>
                </div>
              </div>
              
              <div className="flex space-x-1">
                <button 
                  onClick={() => { supabase.updateProduct(p.id, { isDeleted: true }); addToast('info', 'Product archived.'); }}
                  className="p-1.5 rounded bg-slate-950 border border-slate-800 text-slate-400 hover:text-rose-500"
                >
                  <Trash className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: MARKETING & BUSINESS ADVANCED TOOLS (30+ TOOLS BULK LIST) */}
      {activeTab === 'marketing' && (
        <div className="space-y-4 animate-slide-in">
          <div className="p-3 bg-indigo-950/20 border border-indigo-500/20 rounded-xl">
            <h4 className="text-xs font-black text-indigo-400 uppercase tracking-widest flex items-center space-x-1">
              <Zap className="w-3.5 h-3.5" />
              <span>30+ Marketing & Launch Growth Kits</span>
            </h4>
            <p className="text-[10px] text-slate-400 mt-1">Directly execute premium growth triggers on standalone nodes:</p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {[
              { id: '1', name: 'AI Promo Copywriter', desc: 'Auto-write WhatsApp sales pitches.' },
              { id: '2', name: 'Sales Funnel Builder', desc: 'Create landing lead flows.' },
              { id: '3', name: 'Instant QR Code Generator', desc: 'Generate printable scan tags.' },
              { id: '4', name: 'Affiliate commission setter', desc: 'Adjust affiliate payout share.' },
              { id: '5', name: 'WhatsApp Bot Auto-Responder', desc: 'Set welcome keywords.' },
              { id: '6', name: 'Bundle package builder', desc: 'Group items with -25% pricing.' },
              { id: '7', name: 'Black Friday Countdown', desc: 'Set flash sale expiration timers.' },
              { id: '8', name: 'SEO Meta Tag Optimizer', desc: 'Update Google index rules.' },
              { id: '9', name: 'Email Campaign preview', desc: 'Design newsletters for buyers.' },
              { id: '10', name: 'TikTok viral sound mapper', desc: 'Track trending launch hashtags.' },
              { id: '11', name: 'Exit Intent Coupon pop-up', desc: 'Trigger discounts on exit.' },
              { id: '12', name: 'Facebook Pixel trigger', desc: 'Incorporate standalone tracking.' },
              { id: '13', name: 'Buy One Get One ruleset', desc: 'Activate multi-buy coupons.' },
              { id: '14', name: 'SMS Broadcast sandbox', desc: 'Direct message client lists.' },
              { id: '15', name: 'Telegram push link maker', desc: 'Build instant channel invites.' }
            ].map(tool => (
              <div 
                key={tool.id} 
                onClick={() => handleRunTool(tool.name)}
                className="p-3 bg-slate-900 border border-slate-800 rounded-xl cursor-pointer hover:border-emerald-500/40 transition-all text-left"
              >
                <span className="text-[8px] font-black text-emerald-400 uppercase">Tool #{tool.id}</span>
                <h5 className="text-[11px] font-bold text-slate-200 truncate mt-0.5">{tool.name}</h5>
                <p className="text-[9px] text-slate-500 mt-0.5 line-clamp-1">{tool.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: CUSTOMER CRM PORTAL */}
      {activeTab === 'crm' && (
        <div className="space-y-4 animate-slide-in">
          <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-3">
            <h4 className="text-xs font-black uppercase text-slate-300">Client CRM database</h4>
            <div className="divide-y divide-slate-800">
              {[
                { name: 'Koffi Kouassi', email: 'koffi@wave.ci', spent: '15,000 CFA', score: 'Highly Active' },
                { name: 'Amadou Diallo', email: 'amadou@orange.sn', spent: '45,000 CFA', score: 'Whale client' },
                { name: 'Nathalie Mensah', email: 'nath@momo.gh', spent: '8,000 CFA', score: 'New user' }
              ].map((client, idx) => (
                <div key={idx} className="py-2.5 flex justify-between items-center text-xs">
                  <div>
                    <p className="font-bold text-slate-200">{client.name}</p>
                    <p className="text-[10px] text-slate-500">{client.email}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-emerald-400">{client.spent}</p>
                    <span className="text-[8px] bg-slate-950 px-1 py-0.5 rounded text-emerald-500 font-semibold uppercase">{client.score}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: ADVANCED BUSINESS SUITE */}
      {activeTab === 'finance' && (
        <div className="space-y-4 animate-slide-in">
          <div className="grid grid-cols-2 gap-2">
            {[
              { name: 'VAT & Tax estimator', desc: 'Set regional African tax rules.' },
              { name: 'Withdrawal payouts logs', desc: 'Direct ledger of Ashtechpay cashouts.' },
              { name: 'API custom key config', desc: 'Input private standalone key pairs.' },
              { name: 'Custom Domain mapper', desc: 'Hook up custom hostnames.' },
              { name: 'Multi-currency converter', desc: 'Recalculate rates into XAF/XOF.' },
              { name: 'Refund manager tools', desc: 'Process escrow charge reversals.' }
            ].map((tool, idx) => (
              <div 
                key={idx} 
                onClick={() => handleRunTool(tool.name)}
                className="p-3 bg-slate-900 border border-slate-800 rounded-xl cursor-pointer hover:border-emerald-500/40 transition-colors"
              >
                <h5 className="text-[11px] font-bold text-slate-200">{tool.name}</h5>
                <p className="text-[9px] text-slate-500 mt-1">{tool.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * 9. ANALYTICS PAGE
 */
function AnalyticsPage() {
  const { user } = useApp();

  const products = user 
    ? supabase.getProducts().filter(p => p.sellerId === user.id && !p.isDeleted)
    : [];

  const views = products.reduce((acc, p) => acc + p.views, 0);
  const sales = products.reduce((acc, p) => acc + p.salesCount, 0);

  return (
    <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-4 animate-page-transition">
      <h3 className="text-xs font-black uppercase tracking-wider text-slate-300">Sovereign Growth Analytics</h3>
      
      <div className="grid grid-cols-2 gap-3 text-center">
        <div className="p-3 bg-slate-950 rounded-xl">
          <p className="text-[10px] text-slate-500 uppercase">Gross views</p>
          <p className="text-sm font-black text-emerald-400 mt-1">{views}</p>
        </div>
        <div className="p-3 bg-slate-950 rounded-xl">
          <p className="text-[10px] text-slate-500 uppercase">Completed Sales</p>
          <p className="text-sm font-black text-emerald-400 mt-1">{sales}</p>
        </div>
      </div>

      <div className="h-28 bg-slate-950 border border-slate-850 rounded-xl flex items-end justify-between p-3.5 relative">
        <span className="absolute top-2 left-3 text-[9px] text-slate-500 uppercase font-black">7-Day Transaction Volatility</span>
        <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
          <path d="M0 90 L20 60 L40 75 L60 30 L80 45 L100 10" fill="none" stroke="#10b981" strokeWidth="2.5" />
        </svg>
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
          <span key={day} className="text-[8px] font-bold text-slate-500 z-10">{day}</span>
        ))}
      </div>
    </div>
  );
}

/**
 * 10. AFFILIATE PAGE
 */
function AffiliatePage() {
  const { user, addToast } = useApp();
  const list = user ? supabase.getAffiliates(user.id) : [];

  return (
    <div className="space-y-4 animate-page-transition">
      <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">Promotional Affiliate Network</h3>
      <p className="text-[10px] text-slate-500">Earn up to 25% commissions distributing premium codes and credentials courses.</p>

      <div className="space-y-3">
        {list.map(link => (
          <div key={link.id} className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-3">
            <div className="flex justify-between items-center">
              <h4 className="text-xs font-bold text-slate-300 truncate max-w-[200px]">{link.productName}</h4>
              <span className="text-[9px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded font-black uppercase">{link.commissionPercent}% Pay</span>
            </div>

            <div className="flex space-x-2">
              <input type="text" readOnly value={link.affiliateUrl} className="flex-1 p-2 bg-slate-950 border border-slate-850 rounded text-[10px] text-slate-400 font-mono" />
              <button 
                onClick={() => { navigator.clipboard.writeText(link.affiliateUrl); addToast('success', 'Promo link copied!'); }}
                className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 p-2 rounded-lg font-bold text-xs shrink-0"
              >
                Copy link
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * 11. SELLIZI PREMIUM VAULT
 */
function VaultPage() {
  const { addToast } = useApp();

  return (
    <div className="space-y-4 animate-page-transition">
      <div className="p-4 bg-slate-900 border border-slate-850 rounded-2xl flex items-center space-x-3">
        <Lock className="w-8 h-8 text-emerald-500 shrink-0" />
        <div>
          <h4 className="text-xs font-black uppercase text-emerald-500">The Vault</h4>
          <p className="text-[10px] text-slate-400">Restricted digital credentials and API webhook bypass models.</p>
        </div>
      </div>

      <div className="space-y-2.5">
        {[
          { name: 'Ashtechpay Python Flask escrow web hook callback bypass script', size: '22 KB' },
          { name: 'Cameroon MTN MoMo network API certificate registry setup guide', size: '1.2 MB' },
          { name: 'Claude API Semantic natural query mapping engine rule ruleset', size: '42 KB' }
        ].map((item, idx) => (
          <div key={idx} className="p-3 bg-slate-900 border border-slate-800 rounded-xl flex justify-between items-center text-xs">
            <span className="font-semibold text-slate-300 truncate max-w-[220px]">{item.name}</span>
            <button 
              onClick={() => addToast('success', 'Bypassed server check: Downloaded file!')}
              className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-[9px] uppercase"
            >
              Get Key ({item.size})
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * 12. TECHNICAL SUPPORT TICKETS PAGE
 */
function SupportPage() {
  const { user, addToast } = useApp();
  const [subject, setSubject] = useState('');
  const [msg, setMsg] = useState('');

  const tickets = supabase.getTickets().filter(t => t.userId === user?.id);

  const handleSubmitTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !msg) return;

    supabase.createTicket(subject, 'General Support', msg);
    addToast('success', 'Support ticket created successfully!');
    setSubject('');
    setMsg('');
  };

  return (
    <div className="space-y-4 animate-page-transition">
      <form onSubmit={handleSubmitTicket} className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-3.5">
        <h4 className="text-xs font-black uppercase text-slate-300">File Tech Support Ticket</h4>

        <div>
          <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Subject Header</label>
          <input type="text" value={subject} onChange={e => setSubject(e.target.value)} className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs" />
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Problem Message Explanation</label>
          <textarea value={msg} onChange={e => setMsg(e.target.value)} className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs h-16" />
        </div>

        <button type="submit" className="w-full bg-emerald-500 text-slate-950 font-black p-3 rounded-xl text-xs uppercase">Dispatch Support Ticket</button>
      </form>

      <div className="space-y-2">
        <h4 className="text-xs font-bold text-slate-400 uppercase">Your support tickets</h4>
        {tickets.map(t => (
          <div key={t.id} className="p-3 bg-slate-900 border border-slate-850 rounded-xl text-xs flex justify-between items-center">
            <div>
              <p className="font-bold text-slate-200">{t.subject}</p>
              <p className="text-[10px] text-slate-500">Status: {t.status.toUpperCase()}</p>
            </div>
            <span className="text-[10px] bg-slate-950 px-2 py-1 rounded text-emerald-400 font-mono">#{t.id}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * 13. SELLER ACADEMY
 */
function AcademyPage() {
  return (
    <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-3 animate-page-transition">
      <h3 className="text-xs font-black uppercase tracking-wider text-slate-300">Seller Academy Lessons</h3>
      <p className="text-[11px] text-slate-400 leading-relaxed">
        Step-by-step masterclass blueprints covering how to scale digital asset platforms, code libraries, and escrow transactions across East & West Africa.
      </p>

      <div className="divide-y divide-slate-800">
        <div className="py-2 text-xs">
          <p className="font-bold text-emerald-400">Lesson 1: Integrating Ashtechpay Webhooks</p>
          <p className="text-slate-400 text-[10px]">Configure your secure Deno API endpoints on Supabase with no RLS leaks.</p>
        </div>
        <div className="py-2 text-xs">
          <p className="font-bold text-emerald-400">Lesson 2: Shared Accounts credential delivery protection</p>
          <p className="text-slate-400 text-[10px]">Create dynamic account login slots for customers so they get clean updates.</p>
        </div>
      </div>
    </div>
  );
}

/**
 * 14. ADMIN PANEL (Isolated Settings, Claude/OpenAI and VAPID Key configurations)
 */
function AdminPage() {
  const { addToast } = useApp();
  const [openaiKey, setOpenaiKey] = useState(() => supabase.getAdminConfig().openaiApiKey);
  const [claudeKey, setClaudeKey] = useState(() => supabase.getAdminConfig().claudeApiKey);
  const [vapidPub, setVapidPub] = useState(() => supabase.getAdminConfig().vapidPublicKey);
  const [vapidPriv, setVapidPriv] = useState(() => supabase.getAdminConfig().vapidPrivateKey);
  const [targetSupport, setTargetSupport] = useState(() => supabase.getAdminConfig().supportEmail);

  const handleUpdateAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    supabase.updateAdminConfig({
      openaiApiKey: openaiKey,
      claudeApiKey: claudeKey,
      vapidPublicKey: vapidPub,
      vapidPrivateKey: vapidPriv,
      supportEmail: targetSupport
    });
    addToast('success', 'Admin isolated parameters successfully deployed!');
  };

  const tickets = supabase.getTickets();

  return (
    <div className="space-y-4 animate-page-transition">
      <form onSubmit={handleUpdateAdmin} className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-3.5">
        <h4 className="text-xs font-black uppercase text-amber-500 flex items-center space-x-1.5">
          <ShieldCheck className="w-4 h-4 text-amber-500" />
          <span>Standalone Isolated Admin Settings</span>
        </h4>
        <p className="text-[9px] text-slate-500">Configurations saved separately to avoid RLS policies or user leakage issues.</p>

        <div>
          <label className="block text-[9px] text-slate-400 font-bold uppercase">OpenAI Secret API Key</label>
          <input type="text" value={openaiKey} onChange={e => setOpenaiKey(e.target.value)} className="w-full p-2 bg-slate-950 border border-slate-850 rounded text-xs font-mono text-emerald-400" />
        </div>

        <div>
          <label className="block text-[9px] text-slate-400 font-bold uppercase">Claude Secret API Key</label>
          <input type="text" value={claudeKey} onChange={e => setClaudeKey(e.target.value)} className="w-full p-2 bg-slate-950 border border-slate-850 rounded text-xs font-mono text-emerald-400" />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[9px] text-slate-400 font-bold uppercase">VAPID Public Key</label>
            <input type="text" value={vapidPub} onChange={e => setVidPublic(e.target.value)} className="w-full p-2 bg-slate-950 border border-slate-850 rounded text-[10px] font-mono" />
          </div>
          <div>
            <label className="block text-[9px] text-slate-400 font-bold uppercase">VAPID Private Key</label>
            <input type="text" value={vapidPriv} onChange={e => setVapidPriv(e.target.value)} className="w-full p-2 bg-slate-950 border border-slate-850 rounded text-[10px] font-mono" />
          </div>
        </div>

        <div>
          <label className="block text-[9px] text-slate-400 font-bold uppercase">Support Assistance email (honestansah@gmial.com)</label>
          <input type="text" value={targetSupport} onChange={e => setTargetSupport(e.target.value)} className="w-full p-2 bg-slate-950 border border-slate-850 rounded text-xs font-semibold" />
        </div>

        <button type="submit" className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold p-2.5 rounded-lg text-xs uppercase">
          Save Secure Configuration
        </button>
      </form>

      {/* Edge code block */}
      <div className="p-4 bg-[#0a101f] border border-amber-500/20 rounded-2xl space-y-2">
        <h5 className="text-[11px] font-bold text-amber-500 uppercase">Self-Contained Edge Code</h5>
        <pre className="p-3 bg-slate-950 border border-slate-850 text-[9px] text-emerald-400 font-mono rounded h-24 overflow-y-auto scrollbar-hide">
          {SUPABASE_EDGE_FUNCTION_CODE}
        </pre>
      </div>

      {/* All open tickets */}
      <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-3.5">
        <h4 className="text-xs font-black uppercase text-slate-300">All Client Technical Tickets</h4>
        <div className="space-y-2">
          {tickets.map(t => (
            <div key={t.id} className="p-3 bg-slate-950 rounded-xl text-xs space-y-1">
              <div className="flex justify-between">
                <span className="font-bold text-slate-200">{t.subject}</span>
                <span className="text-amber-500 text-[9px] uppercase font-bold">{t.status}</span>
              </div>
              <p className="text-[10px] text-slate-400">Opened by: {t.userName}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  function setVidPublic(value: string) {
    setVapidPub(value);
  }
}

/**
 * 15. PROFILE & SETTINGS
 */
function ProfilePage() {
  const { user, setUser, addToast } = useApp();
  const [name, setName] = useState(user?.displayName || '');
  const [phone, setPhone] = useState(user?.phone || '');

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    supabase.updateSession({ displayName: name, phone });
    addToast('success', 'Profile credentials saved successfully.');
  };

  const handleSignOut = () => {
    supabase.logout();
    setUser(null);
    addToast('info', 'Logged out.');
    window.location.hash = '#/';
  };

  return (
    <form onSubmit={handleUpdate} className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-4 animate-page-transition">
      <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">Sovereign Node Credentials</h3>

      <div>
        <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Your Full Name</label>
        <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs" />
      </div>

      <div>
        <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Mobile Money Phone Number</label>
        <input type="text" value={phone} onChange={e => setPhone(e.target.value)} className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs" />
      </div>

      <div className="flex space-x-2 pt-2">
        <button type="submit" className="flex-1 bg-emerald-500 text-slate-950 font-black p-3 rounded-xl text-xs uppercase">Save Profile</button>
        <button type="button" onClick={handleSignOut} className="bg-slate-800 text-white font-bold p-3 rounded-xl text-xs uppercase">Sign Out</button>
      </div>
    </form>
  );
}

/**
 * 16. HELP & FAQ
 */
function HelpPage() {
  return (
    <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-3 animate-page-transition">
      <h3 className="text-xs font-black uppercase text-slate-300">Technical Help Desk</h3>
      <p className="text-[11px] text-slate-400">Frequently Asked Questions for standalone client execution:</p>
      
      <div className="space-y-2 pt-2">
        <div className="p-2.5 bg-slate-950 rounded-xl text-xs space-y-1">
          <p className="font-bold text-emerald-400">Can I test multiple currencies?</p>
          <p className="text-slate-400 text-[10px]">Yes, select different target countries at checkout to unlock specific operator limits instantly.</p>
        </div>
        <div className="p-2.5 bg-slate-950 rounded-xl text-xs space-y-1">
          <p className="font-bold text-emerald-400">How is payload escrow protected?</p>
          <p className="text-slate-400 text-[10px]">Your downloaded assets play directly in our private media layer using encrypted credentials slots.</p>
        </div>
      </div>
    </div>
  );
}

/**
 * 17. STORE DESIGNER PAGE
 */
function StoreDesignerPage() {
  const { user, addToast } = useApp();
  const [storeName, setStoreName] = useState(user?.storeName || '');
  const [storeBio, setStoreBio] = useState(user?.storeBio || '');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    supabase.updateSession({ storeName, storeBio });
    addToast('success', 'Store designer parameters updated.');
  };

  return (
    <form onSubmit={handleSave} className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-4 animate-page-transition">
      <h3 className="text-xs font-black uppercase text-slate-300">Custom Designer Canvas</h3>
      <p className="text-[10px] text-slate-500">Design custom banners, logos and metadata in real-time.</p>

      <div>
        <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Boutique Name</label>
        <input type="text" value={storeName} onChange={e => setStoreName(e.target.value)} className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs" />
      </div>

      <div>
        <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Tagline Bio</label>
        <textarea value={storeBio} onChange={e => setStoreBio(e.target.value)} className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs h-16" />
      </div>

      <button type="submit" className="w-full bg-emerald-500 text-slate-950 font-bold p-3 rounded-xl text-xs uppercase">Deploy Designer Layout</button>
    </form>
  );
}

/**
 * 18. STORE HUB PAGE
 */
function StoreHubPage({ slug }: { slug: string }) {
  const { navTo } = useApp();
  const products = supabase.getProducts().filter(p => !p.isDeleted);

  return (
    <div className="space-y-4 animate-page-transition">
      <div className="h-24 bg-gradient-to-r from-emerald-900 to-indigo-950 rounded-2xl flex items-end p-4">
        <div>
          <h3 className="text-sm font-black text-white">Sovereign Store: @{slug}</h3>
          <p className="text-[9px] text-emerald-400">Standalone direct verified marketplace</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {products.map(p => (
          <div key={p.id} onClick={() => navTo(`#/product/${p.id}`)} className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden cursor-pointer">
            <img src={p.thumbnailUrl} alt={p.title} className="w-full aspect-video object-cover" />
            <div className="p-2">
              <h5 className="text-xs font-bold text-slate-200 truncate">{p.title}</h5>
              <span className="text-xs font-black text-emerald-400">{formatPrice(p.price, p.currency)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
