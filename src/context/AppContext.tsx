import React, { createContext, useContext, useState, useEffect } from 'react';
import supabase, { UserProfile, Product } from '../utils/supabaseMock';
import { ASHTECHPAY_DEFAULT_CONFIG, AshtechpayConfig } from '../utils/ashtechpay';

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

export interface AppContextType {
  language: 'en' | 'fr';
  setLanguage: (lang: 'en' | 'fr') => void;
  toggleLanguage: () => void;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  user: UserProfile | null;
  setUser: React.Dispatch<React.SetStateAction<UserProfile | null>>;
  refreshSession: () => void;
  toasts: Toast[];
  addToast: (type: 'success' | 'error' | 'info', message: string) => void;
  removeToast: (id: string) => void;
  currentHash: string;
  historyStack: string[];
  navTo: (hash: string) => void;
  navBack: () => void;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  cartProduct: Product | null;
  setCartProduct: (p: Product | null) => void;
  appliedDiscount: { code: string; percent?: number; flat?: number } | null;
  applyDiscountCode: (code: string) => boolean;
  clearDiscount: () => void;
  walletBalance: number;
  incrementWallet: (amount: number, currency: string, description: string) => void;
  withdrawWallet: (amount: number, currency: string, phone: string, operator: string) => boolean;
  pullToRefreshActive: boolean;
  triggerPullToRefresh: () => void;
  transitionProgress: number;
  setTransitionProgress: React.Dispatch<React.SetStateAction<number>>;
  adminSupportEmail: string;
  setAdminSupportEmail: (email: string) => void;
  ashtechConfig: AshtechpayConfig;
  setAshtechConfig: React.Dispatch<React.SetStateAction<AshtechpayConfig>>;
  
  // Buyer / Seller Space Toggle
  space: 'buyer' | 'seller';
  setSpace: (space: 'buyer' | 'seller') => void;
  
  // Custom VAPID for standalone push
  vapidPublicKey: string;
  setVapidPublicKey: (key: string) => void;

  t: (key: string) => string;
}

const TRANSLATIONS = {
  en: {
    'app.name': 'SELLIZI',
    'nav.home': 'Home',
    'nav.shop': 'Shop',
    'nav.orders': 'My Purchases',
    'nav.sell': 'Add Product',
    'nav.account': 'Profile Settings',
    'nav.tools': 'Tools',
    'nav.settings': 'Settings',
    'nav.help': 'FAQ Help',
    'nav.vault': 'Vault',
    'nav.admin': 'Admin System',
    'nav.affiliate': 'Affiliates',
    'nav.support': 'Contact Support',
    'nav.academy': 'Seller Academy',
    'nav.analytics': 'Analytics Tool',
    'hero.title.1': 'Sell Ebooks & Guides',
    'hero.desc.1': 'Upload PDFs, EPUBs, or text guides with auto Mobile Money checkout.',
    'hero.title.2': 'Rent Premium Accounts',
    'hero.desc.2': 'List credential slots, email password combos, and custom ID slots.',
    'hero.title.3': 'Deliver Video Courses',
    'hero.desc.3': 'Host step-by-step masterclasses with embedded preview links.',
    'hero.title.4': 'Market Source Code Boilerplates',
    'hero.desc.4': 'Sell scripts, widgets, web templates, and software licensing codes.',
    'home.welcome': 'Welcome',
    'home.featured': 'Featured Digital Assets',
    'home.trending': 'Hot Deals',
    'home.sellers': 'Discover Verified Hubs',
    'home.category': 'Filter Category',
    'home.sort': 'Sort',
    'home.popular': 'Popular',
    'home.newest': 'Newest',
    'home.top_rated': 'Highest Rated',
    'home.cta_shop': 'Enter Storefront',
    'shop.search_placeholder': 'Type to search digital resources...',
    'shop.ai_hint': 'AI Search: Ask "verified credentials account under 5000" or "flask API template"',
    'shop.ai_success': 'Claude Semantic Search processed natural language filter query successfully!',
    'shop.infinite_load': 'Show More Results',
    'shop.no_results': 'No products found matching criteria.',
    'prod.seller': 'Seller Handle',
    'prod.reviews': 'verified feedback',
    'prod.buy_now': 'Unlock Instantly via Ashtechpay',
    'prod.wishlist_save': 'Add to Wishlist',
    'prod.wishlist_unsave': 'Wishlisted',
    'prod.share': 'Copy Link',
    'prod.related': 'Recommended Add-ons',
    'prod.description': 'Product Description',
    'prod.type': 'Product Type',
    'prod.category': 'Sovereign Niche',
    'prod.download': 'Get Resource Key',
    'auth.signin': 'Connect Credentials',
    'auth.signup': 'Register Account',
    'auth.forgot_password': 'Recover Account',
    'auth.email': 'Email address',
    'auth.password': 'Password pin',
    'auth.name': 'Your Full Name',
    'auth.username': 'Store URL slug (e.g. @capitalist)',
    'auth.no_account': 'Register store',
    'auth.have_account': 'Sign in instead',
    'auth.forgot_cta': 'Recover',
    'auth.forgot_desc': 'We will email a login link using isolated credentials manager.',
    'auth.validation_email': 'Enter valid email.',
    'auth.validation_password': 'Password must exceed 5 characters.',
    'auth.validation_name': 'Name is required.',
    'auth.validation_username': 'Provide handle starting with @',
    'auth.signout': 'Sign Out',
    'pay.order_summary': 'Pay Invoice',
    'pay.discount': 'Discount Amount',
    'pay.total': 'Final Payment',
    'pay.operator': 'Select Local Operator',
    'pay.phone': 'Mobile Money Number',
    'pay.country': 'Payment Country',
    'pay.email_receipt': 'Delivery receipt email',
    'pay.button_mobile': 'Secure Checkout via Ashtech Pay',
    'pay.button_wallet': 'Pay using Wallet Balance',
    'pay.button_proof': 'Upload receipt snapshot',
    'pay.proof_preview': 'Receipt Image',
    'pay.reference': 'Fintech Ref',
    'pay.promo_code': 'Coupon Key',
    'pay.promo_placeholder': 'E.g. NEWYEAR',
    'pay.apply': 'Apply coupon',
    'pay.deposit_title': 'Deposit Funds',
    'pay.deposit_amount': 'Deposit amount',
    'pay.deposit_cta': 'Load balance',
    'pay.status_polling': 'Calling Ashtech API network...',
    'pay.status_waiting': 'Approve prompt on mobile screen.',
    'support.title': 'Technical Support Dispatch',
    'support.create_ticket': 'Open New Ticket',
    'support.subject': 'Issue Header',
    'support.category': 'Context Department',
    'support.message': 'Detailed explanation of payment reference or bug...',
    'support.attachment': 'Attach receipt or screenshot',
    'support.submit': 'Dispatch Ticket',
    'support.active_tickets': 'Active Support Tickets',
    'support.open': 'Open State',
    'support.closed': 'Resolved State',
    'support.admin_note': 'Monitored support email:',
    'wallet.balance': 'Escrow Balance',
    'wallet.deposit': 'Fund Wallet',
    'wallet.withdraw': 'Payout Request',
    'wallet.transactions': 'Security Ledger',
    'wallet.empty': 'No transactions made on this standalone node.',
    'seller.dashboard': 'Seller Terminal',
    'seller.my_sales': 'Gross Sales',
    'seller.discount_mgr': 'Marketing Coupons',
    'seller.total_sales': 'Total Sales volume',
    'seller.revenue': 'Net Revenue',
    'seller.products': 'Listed digital wares',
    'seller.rating': 'Reputation score',
    'seller.level': 'Seller tier badge',
    'seller.create_discount': 'Create active promo',
    'seller.code': 'Promo coupon code',
    'seller.expiry': 'Expiration target',
    'seller.percent': 'Rate percentage',
    'seller.save': 'Deploy coupon',
    'analytics.overview': 'Analytics Center',
    'analytics.visitors': 'Traffic visits',
    'analytics.conversion': 'CR%',
    'analytics.goal': 'Sales milestone target',
    'analytics.set_goal': 'Set milestones',
    'common.success': 'Operational Success',
    'common.error': 'System Error',
    'common.info': 'System Alert',
    'common.save_changes': 'Update Profile',
    'common.loading': 'Synching servers...',
    'common.price': 'Price'
  },
  fr: {
    'app.name': 'SELLIZI',
    'nav.home': 'Accueil',
    'nav.shop': 'Marché',
    'nav.orders': 'Mes Achats',
    'nav.sell': 'Ajouter Produit',
    'nav.account': 'Mon Profil',
    'nav.tools': 'Outils',
    'nav.settings': 'Réglages',
    'nav.help': 'Aide',
    'nav.vault': 'Coffre-fort',
    'nav.admin': 'Panneau Admin',
    'nav.affiliate': 'Affiliés',
    'nav.support': 'Contacter Support',
    'nav.academy': 'Académie Vendeur',
    'nav.analytics': 'Statistiques',
    'hero.title.1': 'Vendez des Ebooks & Guides',
    'hero.desc.1': 'Téléversez des fichiers PDF, EPUB avec encaissement Mobile Money automatisé.',
    'hero.title.2': 'Louez des Comptes Premium',
    'hero.desc.2': 'Listez des identifiants sécurisés (email/password ou ID uniques).',
    'hero.title.3': 'Cours Vidéos interactifs',
    'hero.desc.3': 'Diffusez vos formations avec liens de lecture de démonstration.',
    'hero.title.4': 'Fichiers Code Source & scripts',
    'hero.desc.4': 'Vendez des extensions, scripts Python ou frameworks de développement.',
    'home.welcome': 'Bienvenue',
    'home.featured': 'Actifs Numériques Vedettes',
    'home.trending': 'Offres Chaudes',
    'home.sellers': 'Boutiques Vérifiées',
    'home.category': 'Trier par catégorie',
    'home.sort': 'Trier',
    'home.popular': 'Populaires',
    'home.newest': 'Récents',
    'home.top_rated': 'Mieux Notés',
    'home.cta_shop': 'Entrer dans la Boutique',
    'shop.search_placeholder': 'Rechercher des ressources numériques...',
    'shop.ai_hint': 'Recherche IA: Saisissez "Identifiants Netflix" ou "script d\'automation"',
    'shop.ai_success': 'L\'IA sémantique Claude a traité votre filtre sémantique avec succès !',
    'shop.infinite_load': 'Afficher Plus de Résultats',
    'shop.no_results': 'Aucune ressource ne correspond aux critères.',
    'prod.seller': 'Handle Vendeur',
    'prod.reviews': 'retours d\'expérience',
    'prod.buy_now': 'Débloquer via Ashtechpay',
    'prod.wishlist_save': 'Ajouter aux Favoris',
    'prod.wishlist_unsave': 'Favoris Enregistré',
    'prod.share': 'Copier Lien',
    'prod.related': 'Recommandations complémentaires',
    'prod.description': 'Description détaillée',
    'prod.type': 'Type de Produit',
    'prod.category': 'Catégorie Niche',
    'prod.download': 'Accéder au Fichier',
    'auth.signin': 'Se Connecter',
    'auth.signup': 'S\'Inscrire',
    'auth.forgot_password': 'Récupération',
    'auth.email': 'Adresse email',
    'auth.password': 'Code PIN de passe',
    'auth.name': 'Nom et Prénoms',
    'auth.username': 'Identifiant boutique (ex: @capitalist)',
    'auth.no_account': 'Enregistrer boutique',
    'auth.have_account': 'Déjà un compte ? Se connecter',
    'auth.forgot_cta': 'Récupérer',
    'auth.forgot_desc': 'Nous enverrons un lien d\'accès via le gestionnaire d\'authentification isolé.',
    'auth.validation_email': 'Saisissez un email valide.',
    'auth.validation_password': 'Le mot de passe doit comporter au moins 5 caractères.',
    'auth.validation_name': 'Nom requis.',
    'auth.validation_username': 'Commencez votre handle par @',
    'auth.signout': 'Se Déconnecter',
    'pay.order_summary': 'Payer Facture',
    'pay.discount': 'Remise appliquée',
    'pay.total': 'Total à Payer',
    'pay.operator': 'Choisir l\'Opérateur Local',
    'pay.phone': 'Numéro de Mobile Money',
    'pay.country': 'Pays de paiement',
    'pay.email_receipt': 'Email de réception',
    'pay.button_mobile': 'Paiement Sécurisé via Ashtech Pay',
    'pay.button_wallet': 'Payer avec le Portefeuille',
    'pay.button_proof': 'Joindre capture de reçu',
    'pay.proof_preview': 'Aperçu Reçu',
    'pay.reference': 'Réf Fintech',
    'pay.promo_code': 'Code Promo',
    'pay.promo_placeholder': 'Ex: SOLDE2026',
    'pay.apply': 'Appliquer code',
    'pay.deposit_title': 'Recharger Compte',
    'pay.deposit_amount': 'Montant du rechargement',
    'pay.deposit_cta': 'Créditer solde',
    'pay.status_polling': 'Appel réseau API Ashtech...',
    'pay.status_waiting': 'Validez la demande sur l\'écran de votre téléphone.',
    'support.title': 'Assistance Clientèle Dédiée',
    'support.create_ticket': 'Créer un Nouveau Ticket',
    'support.subject': 'Sujet du problème',
    'support.category': 'Département assigné',
    'support.message': 'Expliquez en détail votre situation...',
    'support.attachment': 'Joindre une capture',
    'support.submit': 'Expédier Ticket',
    'support.active_tickets': 'Vos Tickets Ouverts',
    'support.open': 'En Cours',
    'support.closed': 'Résolu',
    'support.admin_note': 'Email de support technique :',
    'wallet.balance': 'Fonds Sous Séquestre',
    'wallet.deposit': 'Alimenter Portefeuille',
    'wallet.withdraw': 'Demander Virement',
    'wallet.transactions': 'Grand Livre Financier',
    'wallet.empty': 'Aucune transaction répertoriée.',
    'seller.dashboard': 'Terminal de Vente',
    'seller.my_sales': 'Ventes Brutes',
    'seller.discount_mgr': 'Outils Marketing',
    'seller.total_sales': 'Volume total des ventes',
    'seller.revenue': 'Chiffre d\'Affaires Net',
    'seller.products': 'Ressources répertoriées',
    'seller.rating': 'Score de confiance',
    'seller.level': 'Palier Vendeur',
    'seller.create_discount': 'Créer un coupon actif',
    'seller.code': 'Code de coupon',
    'seller.expiry': 'Échéance du coupon',
    'seller.percent': 'Taux de réduction',
    'seller.save': 'Déployer coupon',
    'analytics.overview': 'Centre de Statistiques',
    'analytics.visitors': 'Trafic de visites',
    'analytics.conversion': 'Taux conversion %',
    'analytics.goal': 'Objectif de ventes mensuel',
    'analytics.set_goal': 'Enregistrer objectif',
    'common.success': 'Opération Réussie',
    'common.error': 'Erreur Système',
    'common.info': 'Notification',
    'common.save_changes': 'Mettre à jour le Profil',
    'common.loading': 'Synchronisation...',
    'common.price': 'Prix'
  }
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<'en' | 'fr'>(() => {
    return (localStorage.getItem('sellizi_lang') as 'en' | 'fr') || 'en';
  });
  
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    return (localStorage.getItem('sellizi_theme') as 'dark' | 'light') || 'dark';
  });

  const [space, setSpace] = useState<'buyer' | 'seller'>(() => {
    return (localStorage.getItem('sellizi_active_space') as 'buyer' | 'seller') || 'buyer';
  });

  const [vapidPublicKey, setVapidPublicKey] = useState(() => {
    return localStorage.getItem('sellizi_vapid_pub') || 'BEl62vGA9Wd4ImsF68S4...[SELLIZI_PWA_PUBLIC_VAPID_KEY_PROD]...';
  });

  const [currentHash, setCurrentHash] = useState<string>(window.location.hash || '#/');
  const [historyStack, setHistoryStack] = useState<string[]>(['#/']);
  const [transitionProgress, setTransitionProgress] = useState<number>(0);
  const [user, setUser] = useState<UserProfile | null>(() => supabase.getSession());
  const [toasts, setToasts] = useState<Toast[]>([]);

  const [wishlist, setWishlist] = useState<string[]>(() => {
    const saved = localStorage.getItem('sellizi_wishlist');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [cartProduct, setCartProduct] = useState<Product | null>(null);
  const [appliedDiscount, setAppliedDiscount] = useState<{ code: string; percent?: number; flat?: number } | null>(null);

  const [adminSupportEmail, setAdminSupportEmail] = useState(() => {
    return supabase.getAdminConfig().supportEmail;
  });
  
  const [ashtechConfig, setAshtechConfig] = useState<AshtechpayConfig>(ASHTECHPAY_DEFAULT_CONFIG);
  const [pullToRefreshActive, setPullToRefreshActive] = useState<boolean>(false);

  useEffect(() => {
    localStorage.setItem('sellizi_lang', language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem('sellizi_active_space', space);
  }, [space]);

  useEffect(() => {
    localStorage.setItem('sellizi_vapid_pub', vapidPublicKey);
  }, [vapidPublicKey]);

  useEffect(() => {
    localStorage.setItem('sellizi_theme', theme);
    const root = window.document.documentElement;
    if (theme === 'light') {
      root.classList.add('light-theme');
      root.classList.remove('dark');
    } else {
      root.classList.remove('light-theme');
      root.classList.add('dark');
    }
  }, [theme]);

  useEffect(() => {
    const handleHashChange = () => {
      const newHash = window.location.hash || '#/';
      setTransitionProgress(20);
      const timer = setTimeout(() => {
        setTransitionProgress(100);
        setCurrentHash(newHash);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setTimeout(() => setTransitionProgress(0), 150);
      }, 300);
      return () => clearTimeout(timer);
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const refreshSession = () => {
    setUser(supabase.getSession());
  };

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'fr' : 'en');
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const addToast = (type: 'success' | 'error' | 'info', message: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, type, message }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const navTo = (hash: string) => {
    setHistoryStack(prev => [...prev, currentHash]);
    window.location.hash = hash;
  };

  const navBack = () => {
    if (historyStack.length > 1) {
      const updated = [...historyStack];
      const target = updated.pop() || '#/';
      setHistoryStack(updated);
      window.location.hash = target;
    } else {
      window.location.hash = '#/';
    }
  };

  const toggleWishlist = (productId: string) => {
    let updated: string[];
    if (wishlist.includes(productId)) {
      updated = wishlist.filter(id => id !== productId);
      addToast('info', language === 'en' ? 'Removed from saved' : 'Retiré des favoris');
    } else {
      updated = [...wishlist, productId];
      addToast('success', language === 'en' ? 'Saved to wishlist!' : 'Enregistré dans vos favoris !');
    }
    setWishlist(updated);
    localStorage.setItem('sellizi_wishlist', JSON.stringify(updated));
  };

  const applyDiscountCode = (code: string): boolean => {
    const clean = code.trim().toUpperCase();
    if (!clean) return false;

    // Check standard or custom codes
    const codes = [
      { code: 'EXTRA10', percent: 10 },
      { code: 'VIP25', percent: 25 },
      { code: 'SAVE5000', flat: 5000 }
    ];

    const match = codes.find(c => c.code === clean);
    if (match) {
      setAppliedDiscount(match);
      addToast('success', `Coupon ${clean} applied!`);
      return true;
    }
    addToast('error', 'Coupon invalid on this storefront.');
    return false;
  };

  const clearDiscount = () => {
    setAppliedDiscount(null);
  };

  const incrementWallet = (amount: number, currency: string, description: string) => {
    if (!user) return;
    const updatedBalance = user.walletBalance + amount;
    supabase.updateSession({ walletBalance: updatedBalance });
    
    // Add completed order entry
    supabase.addOrder({
      productId: 'wallet-topup',
      productName: `Wallet Top Up Deposit: ${description}`,
      productThumbnail: 'https://images.unsplash.com/photo-1614680376593-902f74fa0d41?auto=format&fit=crop&w=120&h=120&q=80',
      productType: 'api_token',
      price: amount,
      currency,
      buyerId: user.id,
      buyerEmail: user.email,
      sellerId: 'admin',
      sellerName: 'SELLIZI Finance System',
      paymentMethod: 'ashtechpay',
      source: 'marketplace'
    });

    refreshSession();
    addToast('success', `Credited ${amount} ${currency} to secure escrow balance.`);
  };

  const withdrawWallet = (amount: number, currency: string, phone: string, operator: string): boolean => {
    if (!user || user.walletBalance < amount) {
      addToast('error', 'Insufficient escrow balance.');
      return false;
    }
    
    supabase.updateSession({ walletBalance: user.walletBalance - amount });
    supabase.addOrder({
      productId: 'wallet-payout',
      productName: `Earnings Payout to Mobile Money (${operator})`,
      productThumbnail: 'https://images.unsplash.com/photo-1614680376593-902f74fa0d41?auto=format&fit=crop&w=120&h=120&q=80',
      productType: 'api_token',
      price: amount,
      currency,
      buyerId: user.id,
      buyerEmail: user.email,
      sellerId: 'admin',
      sellerName: 'SELLIZI Outbound Bank Transfer',
      paymentMethod: 'wallet',
      source: 'marketplace'
    });

    refreshSession();
    addToast('success', `Payout requested securely! Transfer processing to ${phone} (${operator}).`);
    return true;
  };

  const triggerPullToRefresh = () => {
    setPullToRefreshActive(true);
    setTimeout(() => {
      setPullToRefreshActive(false);
      addToast('success', 'Standalone offline ledger and databases synced with Supabase.');
    }, 1200);
  };

  const updateSupportEmail = (email: string) => {
    setAdminSupportEmail(email);
    supabase.updateAdminConfig({ supportEmail: email });
    addToast('success', 'Platform main support email updated.');
  };

  const t = (key: string): string => {
    const dict = TRANSLATIONS[language] || TRANSLATIONS.en;
    return dict[key as keyof typeof dict] || key;
  };

  return (
    <AppContext.Provider value={{
      language,
      setLanguage,
      toggleLanguage,
      theme,
      toggleTheme,
      user,
      setUser,
      refreshSession,
      toasts,
      addToast,
      removeToast,
      currentHash,
      historyStack,
      navTo,
      navBack,
      wishlist,
      toggleWishlist,
      cartProduct,
      setCartProduct,
      appliedDiscount,
      applyDiscountCode,
      clearDiscount,
      walletBalance: user?.walletBalance || 0,
      incrementWallet,
      withdrawWallet,
      pullToRefreshActive,
      triggerPullToRefresh,
      transitionProgress,
      setTransitionProgress,
      adminSupportEmail,
      setAdminSupportEmail: updateSupportEmail,
      ashtechConfig,
      setAshtechConfig,
      space,
      setSpace,
      vapidPublicKey,
      setVapidPublicKey,
      t
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
