import React, { useState, useEffect } from 'react';
import AdminApp from './components/AdminApp';
import { subscribeToMenu } from './firebase';

// ===== DATA =====
const specialOffers = [
  {
    id: 'offer-1',
    title: 'Assorted Scoopable Cookie',
    badge: 'LAUNCH OFFER 🚀',
    desc: 'Belgian, Double Choco, Triple Choco, Nutella — all in one box!',
    oldPrice: '₹399',
    newPrice: '₹360',
    size: '250g',
    emoji: '🍪',
    bgColor: '#ffd6e4',
  },
  {
    id: 'offer-2',
    title: 'Brownie Bites + Nutella Dip',
    badge: 'FAN FAVOURITE ❤️',
    desc: 'Fudgy brownie bites served with rich Nutella dip. Pure indulgence.',
    oldPrice: null,
    newPrice: '₹150',
    size: '120g',
    emoji: '🍫',
    bgColor: '#f5e6d3',
  },
  {
    id: 'offer-3',
    title: 'Bento Cake',
    badge: 'TRENDING 🔥',
    desc: 'Cute mini cakes in 12+ flavours — perfect for gifting!',
    oldPrice: null,
    newPrice: '₹350',
    size: '300g',
    emoji: '🎂',
    bgColor: '#e8daf0',
  },
];

const categories = [
  { id: 'cookies', name: 'Scoopable Cookies', emoji: '🍪', color: '#ffe8ef', desc: 'Freshly baked, soft scoopable goodness' },
  { id: 'brownies', name: 'Brownie Slabs', emoji: '🍫', color: '#f5e6d3', desc: 'Rich, fudgy, pure butter brownies' },
  { id: 'blondies', name: 'Blondie Slabs', emoji: '🧁', color: '#fff8d5', desc: 'Golden, buttery white chocolate blondies' },
  { id: 'brookies', name: 'Brookies + Dip', emoji: '🥮', color: '#e8ffe8', desc: 'Half brownie, half cookie with dips' },
  { id: 'cakes', name: 'Artisan Cakes', emoji: '🎂', color: '#f0e6ff', desc: 'Made from scratch, zero premix' },
  { id: 'tresleches', name: 'Tres Leches', emoji: '🍰', color: '#ffe4e4', desc: 'Silky, milky melt-in-mouth cakes' },
  { id: 'dreamcake', name: 'Dream Cake', emoji: '✨', color: '#e8f4ff', desc: 'Cloud-like chocolate dream layers' },
  { id: 'cupcakes', name: 'Cupcakes', emoji: '🧁', color: '#fff0f4', desc: '90g of pure frosted delight' },
];

const products = {
  cookies: {
    title: 'Scoopable Cookies',
    subtitle: 'Freshly baked, impossibly soft & scoopable',
    items: [
      { name: 'Nutella Scoopable', prices: [{ size: '150g', price: '₹180' }, { size: '250g', price: '₹330' }, { size: '500g (Tin)', price: '₹650' }] },
      { name: 'Biscoff Scoopable', tag: 'PREMIUM', prices: [{ size: '150g', price: '₹199' }, { size: '250g', price: '₹399' }, { size: '500g (Tin)', price: '₹750' }] },
      { name: 'Belgian Chocolate', tag: 'PREMIUM', prices: [{ size: '150g', price: '₹199' }, { size: '250g', price: '₹399' }, { size: '500g (Tin)', price: '₹750' }] },
      { name: 'Triple Chocolate', tag: 'PREMIUM', prices: [{ size: '150g', price: '₹199' }, { size: '250g', price: '₹399' }, { size: '500g (Tin)', price: '₹750' }] },
    ],
  },
  brownies: {
    title: 'Brownie Slabs & Bites',
    subtitle: 'Rich, fudgy, made with 100% pure butter',
    items: [
      { name: 'Classic Fudge', prices: [{ size: '250g', price: '₹320' }, { size: '500g', price: '₹620' }, { size: '1kg', price: '₹1000' }] },
      { name: 'Dark Chocolate', prices: [{ size: '250g', price: '₹330' }, { size: '500g', price: '₹650' }, { size: '1kg', price: '₹1150' }] },
      { name: 'White Chocolate', prices: [{ size: '250g', price: '₹330' }, { size: '500g', price: '₹650' }, { size: '1kg', price: '₹1150' }] },
      { name: 'Nutella Brownie', prices: [{ size: '250g', price: '₹350' }, { size: '500g', price: '₹680' }, { size: '1kg', price: '₹1350' }] },
      { name: 'Red Velvet Brownie', prices: [{ size: '250g', price: '₹350' }, { size: '500g', price: '₹680' }, { size: '1kg', price: '₹1350' }] },
      { name: 'Triple Chocolate', prices: [{ size: '250g', price: '₹390' }, { size: '500g', price: '₹760' }, { size: '1kg', price: '₹1450' }] },
      { name: 'Biscoff Brownie', tag: 'PREMIUM', prices: [{ size: '250g', price: '₹440' }, { size: '500g', price: '₹860' }, { size: '1kg', price: '₹1650' }] },
      { name: 'Coverture Centre Filled', tag: 'PREMIUM', prices: [{ size: '250g', price: '₹440' }, { size: '500g', price: '₹860' }, { size: '1kg', price: '₹1600' }] },
      { name: 'Lava Brownie', tag: 'PREMIUM', prices: [{ size: '250g', price: '₹470' }, { size: '500g', price: '₹920' }, { size: '1kg', price: '₹1800' }] },
      { name: 'Ferrero Rocher', tag: 'PREMIUM', prices: [{ size: '250g', price: '₹470' }, { size: '500g', price: '₹920' }, { size: '1kg', price: '₹1750' }] },
      { name: 'Oreo Brownie', prices: [{ size: '250g', price: '₹340' }, { size: '500g', price: '₹660' }, { size: '1kg', price: '₹1250' }] },
      { name: 'Roasted Nuts', prices: [{ size: '250g', price: '₹350' }, { size: '500g', price: '₹680' }, { size: '1kg', price: '₹1350' }] },
    ],
  },
  blondies: {
    title: 'Blondie Slabs',
    subtitle: 'Buttery, golden white chocolate slabs',
    items: [
      { name: 'Classic Fudge Blondie', prices: [{ size: '250g', price: '₹350' }, { size: '500g', price: '₹670' }] },
      { name: 'Dark Chocolate Blondie', prices: [{ size: '250g', price: '₹360' }, { size: '500g', price: '₹680' }] },
      { name: 'Nutella Blondie', prices: [{ size: '250g', price: '₹380' }, { size: '500g', price: '₹720' }] },
      { name: 'Red Velvet Blondie', prices: [{ size: '250g', price: '₹380' }, { size: '500g', price: '₹720' }] },
      { name: 'Triple Chocolate Blondie', prices: [{ size: '250g', price: '₹430' }, { size: '500g', price: '₹820' }] },
      { name: 'Biscoff Blondie', tag: 'PREMIUM', prices: [{ size: '250g', price: '₹470' }, { size: '500g', price: '₹910' }] },
      { name: 'Ferrero Rocher Blondie', tag: 'PREMIUM', prices: [{ size: '250g', price: '₹490' }, { size: '500g', price: '₹950' }] },
    ],
  },
  brookies: {
    title: 'Brookies + Dip',
    subtitle: 'Half brownie, half cookie with gourmet dip',
    items: [
      { name: 'Belgian Dip Brookie', prices: [{ size: '250g', price: '₹360' }, { size: '500g', price: '₹699' }] },
      { name: 'Dark Chocolate Dip Brookie', prices: [{ size: '250g', price: '₹370' }, { size: '500g', price: '₹710' }] },
      { name: 'White Chocolate Dip Brookie', prices: [{ size: '250g', price: '₹380' }, { size: '500g', price: '₹720' }] },
    ],
  },
  cakes: {
    title: 'Artisan Cakes',
    subtitle: '100% Scratch made, pure butter, no premixes',
    items: [
      { name: 'Choco Truffle', prices: [{ size: 'Bento (300g)', price: '₹350' }, { size: '500g', price: '₹650' }, { size: '1kg', price: '₹1250' }] },
      { name: 'White Forest', prices: [{ size: 'Bento (300g)', price: '₹350' }, { size: '500g', price: '₹600' }, { size: '1kg', price: '₹1150' }] },
      { name: 'Black Forest', prices: [{ size: 'Bento (300g)', price: '₹350' }, { size: '500g', price: '₹600' }, { size: '1kg', price: '₹1150' }] },
      { name: 'Red Velvet', prices: [{ size: 'Bento (300g)', price: '₹350' }, { size: '500g', price: '₹600' }, { size: '1kg', price: '₹1150' }] },
      { name: 'Death by Chocolate', tag: 'PREMIUM', prices: [{ size: 'Bento (300g)', price: '₹450' }, { size: '500g', price: '₹750' }, { size: '1kg', price: '₹1400' }] },
      { name: 'Ferrero Rocher', tag: 'ELITE', prices: [{ size: 'Bento (350g)', price: '₹550' }, { size: '500g', price: '₹850' }, { size: '1kg', price: '₹1600' }] },
      { name: 'Biscoff Cake', tag: 'ELITE', prices: [{ size: 'Bento (350g)', price: '₹550' }, { size: '500g', price: '₹850' }, { size: '1kg', price: '₹1600' }] },
      { name: 'Butterscotch', prices: [{ size: 'Bento (300g)', price: '₹350' }, { size: '500g', price: '₹625' }, { size: '1kg', price: '₹1100' }] },
      { name: 'Caramel Cake', tag: 'ELITE', prices: [{ size: 'Bento (350g)', price: '₹550' }, { size: '500g', price: '₹800' }, { size: '1kg', price: '₹1350' }] },
    ],
  },
  tresleches: {
    title: 'Tres Leches',
    subtitle: 'Silky, three-milk soaked sponge cakes',
    items: [
      { name: 'Classic Tres Leches', prices: [{ size: '250g', price: '₹320' }, { size: '500g', price: '₹630' }] },
      { name: 'Rose Milk Tres Leches', prices: [{ size: '250g', price: '₹340' }, { size: '500g', price: '₹660' }] },
      { name: 'Rasmalai Tres Leches', tag: 'BESTSELLER', prices: [{ size: '250g', price: '₹350' }, { size: '500g', price: '₹680' }] },
      { name: 'Chocolate Tres Leches', prices: [{ size: '250g', price: '₹320' }, { size: '500g', price: '₹630' }] },
    ],
  },
  dreamcake: {
    title: 'Dream Cake',
    subtitle: 'Multi-layered chocolate dream tins',
    items: [
      { name: 'White Chocolate Dream', prices: [{ size: '250g', price: '₹345' }, { size: '500g', price: '₹670' }] },
      { name: 'Milk Chocolate Dream', prices: [{ size: '250g', price: '₹345' }, { size: '500g', price: '₹670' }] },
      { name: 'Dark Chocolate Dream', prices: [{ size: '250g', price: '₹330' }, { size: '500g', price: '₹650' }] },
      { name: 'Rose Milk Dream Cake', prices: [{ size: '250g', price: '₹340' }, { size: '500g', price: '₹660' }] },
    ],
  },
  cupcakes: {
    title: 'Gourmet Cupcakes',
    subtitle: 'Freshly baked 90g individual frosted treats',
    items: [
      { name: 'Choco Truffle', prices: [{ size: '90g', price: '₹75' }] },
      { name: 'Red Velvet', prices: [{ size: '90g', price: '₹75' }] },
      { name: 'Strawberry', prices: [{ size: '90g', price: '₹75' }] },
      { name: 'Cherry Squash', prices: [{ size: '90g', price: '₹75' }] },
      { name: 'Choco Mocha', prices: [{ size: '90g', price: '₹60' }] },
      { name: 'Nutella / Hazelnut', tag: 'PREMIUM', prices: [{ size: '90g', price: '₹80' }] },
      { name: 'Kitkat Cupcake', tag: 'PREMIUM', prices: [{ size: '90g', price: '₹80' }] },
      { name: 'Oreo Cupcake', tag: 'PREMIUM', prices: [{ size: '90g', price: '₹80' }] },
      { name: 'Caramel Cupcake', tag: 'PREMIUM', prices: [{ size: '90g', price: '₹80' }] },
    ],
  },
};

const shippingInfo = [
  { area: 'Within Chennai', price: '₹80', note: 'Self Pick-up / Porter / Courier', icon: '🏙️' },
  { area: 'Out of Chennai (Tamil Nadu)', price: '₹100', note: 'Fast Courier Delivery', icon: '📦' },
  { area: 'Rest of India', price: '₹110 – ₹120', note: 'State-wise Courier Shipping', icon: '🇮🇳' },
];

export default function App() {
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('cookies');
  
  // Real-time state driven by Firestore / Mobile Admin App
  const [offersData, setOffersData] = useState(specialOffers);
  const [categoriesData, setCategoriesData] = useState(categories);
  const [productsDataState, setProductsDataState] = useState(products);
  const [showAdmin, setShowAdmin] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 2200);

    // URL parameter check for admin portal ?admin=true
    if (window.location.search.includes('admin=true')) {
      setShowAdmin(true);
    }

    // Subscribe to Firebase Firestore real-time menu updates
    const unsubscribe = subscribeToMenu((data) => {
      if (data.offers) setOffersData(data.offers);
      if (data.categories) setCategoriesData(data.categories);
      if (data.products) setProductsDataState(data.products);
    });

    return () => {
      clearTimeout(timer);
      unsubscribe();
    };
  }, []);

  // Cart State
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '' });
  const [eggPreferences, setEggPreferences] = useState({}); // { [itemName/offerId]: 'Eggless' | 'With Egg' }

  // Toast Helper
  const showToastMsg = (msg) => {
    setToast({ show: true, message: msg });
    setTimeout(() => setToast({ show: false, message: '' }), 3000);
  };

  // Helper to parse price string like "₹360" or "₹1,250" to integer
  const parsePrice = (priceStr) => {
    if (!priceStr) return 0;
    const cleanStr = priceStr.replace(/[^0-9]/g, '');
    const val = parseInt(cleanStr, 10);
    return isNaN(val) ? 0 : val;
  };

  // Add item to cart
  const addToCart = (name, size, priceStr, preference = 'Eggless') => {
    const priceNum = parsePrice(priceStr);
    const cartItemId = `${name}-${size}-${preference}`;
    
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === cartItemId);
      if (existingItem) {
        showToastMsg(`Increased quantity of ${name} (${size}) [${preference}]! 🛒`);
        return prevCart.map((item) =>
          item.id === cartItemId ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      showToastMsg(`Added ${name} (${size}) [${preference}] to cart! 🛒`);
      return [...prevCart, { id: cartItemId, name, size, price: priceNum, priceString: priceStr, preference, quantity: 1 }];
    });
  };

  // Update item quantity
  const updateQuantity = (itemId, delta) => {
    setCart((prevCart) => {
      return prevCart.map((item) => {
        if (item.id === itemId) {
          const newQty = item.quantity + delta;
          return newQty > 0 ? { ...item, quantity: newQty } : item;
        }
        return item;
      }).filter((item) => item.quantity > 0);
    });
  };

  // Remove item from cart
  const removeFromCart = (itemId, name) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== itemId));
    showToastMsg(`Removed ${name} from cart.`);
  };

  // Redirect for single direct order
  const handleOrder = () => {
    window.open('https://ig.me/m/the_desato', '_blank');
  };

  // Generate clean invoice text and copy to clipboard
  const handleCheckout = () => {
    if (cart.length === 0) return;

    let invoice = `🍰 THE DESATO ORDER RECEIPT 🍰\n`;
    invoice += `------------------------------\n`;
    let total = 0;
    
    cart.forEach((item) => {
      const subtotal = item.price * item.quantity;
      total += subtotal;
      invoice += `• ${item.quantity}x ${item.name} (${item.size}) [${item.preference}] - ₹${subtotal}\n`;
    });
    
    invoice += `------------------------------\n`;
    invoice += `Total Amount: ₹${total}\n\n`;
    invoice += `Order Date: ${new Date().toLocaleDateString()}\n`;
    invoice += `Please paste this receipt in our DM to confirm your order! 🍪`;

    navigator.clipboard.writeText(invoice)
      .then(() => {
        showToastMsg("📋 Invoice Copied! Tap & hold in the Instagram chat box and select PASTE.");
        setTimeout(() => {
          window.open('https://ig.me/m/the_desato', '_blank');
        }, 2200);
      })
      .catch((err) => {
        console.error("Clipboard copy failed, redirecting anyway", err);
        window.open('https://ig.me/m/the_desato', '_blank');
      });
  };

  const scrollToCategory = (catId) => {
    setActiveCategory(catId);
    const el = document.getElementById(`cat-${catId}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleUpdateFromAdmin = (updated) => {
    if (updated.offers) setOffersData(updated.offers);
    if (updated.categories) setCategoriesData(updated.categories);
    if (updated.products) setProductsDataState(updated.products);
  };

  return (
    <div className="app">
      {/* ===== MOBILE ADMIN PORTAL MODAL ===== */}
      {showAdmin && (
        <AdminApp
          initialOffers={offersData}
          initialCategories={categoriesData}
          initialProducts={productsDataState}
          onUpdateData={handleUpdateFromAdmin}
          onClose={() => setShowAdmin(false)}
        />
      )}

      {/* ===== PRELOADER SCREEN ===== */}
      <div className={`preloader ${loading ? 'active' : 'loaded'}`}>
        <div className="preloader-content">
          <div className="preloader-cookie-spin">🧁</div>
          <div className="preloader-bar">
            <div className="preloader-progress" />
          </div>
          <p className="preloader-text">Baking something special...</p>
        </div>
      </div>

      {/* ===== NAVBAR ===== */}
      <nav className="nav">
        <div className="nav-brand-container" style={{ cursor: 'pointer' }} onClick={() => setShowAdmin(true)}>
          <img src="/logo.jpeg" alt="THE DESATO" className="nav-logo-img" />
          <span className="nav-brand-text">THE DESATO</span>
        </div>
        <div className="nav-links">
          <a href="#about">About</a>
          <a href="#offers">Offers</a>
          <a href="#menu">Menu</a>
          <a href="#shipping">Shipping</a>
          <button className="nav-admin-link" onClick={() => setShowAdmin(true)}>⚙️ Admin</button>
        </div>
        <button className="nav-cta" onClick={() => handleOrder()}>
          Order Now
        </button>
      </nav>

      {/* ===== HERO SECTION ===== */}
      <section className="hero">
        <div className="hero-content">
          <h1 className="hero-heading">
            FRESHLY <span className="highlight-gold">BAKED</span><br />
            GOODNESS EVERYDAY
          </h1>
          <p className="hero-tagline-text">INDULGE IN SWEET ECSTASY</p>

          {/* Floating Cupcake Centerpiece */}
          <div className="hero-cookie-center">
            <img src="/cupcake.png" alt="the_desato Cupcake" className="hero-cookie-img" />
          </div>

          {/* Floating Feature Cards */}
          <div className="hero-card-wrapper hero-card-left-1">
            <div className="hero-card" onClick={() => scrollToCategory('cookies')}>
              <span className="hero-card-emoji">🍪</span>
              <div className="hero-card-text">
                <h4>Scoopable Cookies</h4>
                <p>Soft, warm &amp; pure butter</p>
              </div>
            </div>
          </div>

          <div className="hero-card-wrapper hero-card-right-1">
            <div className="hero-card" onClick={() => scrollToCategory('brownies')}>
              <span className="hero-card-emoji">🍫</span>
              <div className="hero-card-text">
                <h4>Brownie Slabs</h4>
                <p>Egg &amp; Eggless with Nutella Dip</p>
              </div>
            </div>
          </div>

          <div className="hero-card-wrapper hero-card-left-2">
            <div className="hero-card" onClick={() => scrollToCategory('cakes')}>
              <span className="hero-card-emoji">🎂</span>
              <div className="hero-card-text">
                <h4>Artisan Cakes</h4>
                <p>Scratch made, zero premix</p>
              </div>
            </div>
          </div>

          <div className="hero-card-wrapper hero-card-right-2">
            <div className="hero-card" onClick={() => scrollToCategory('tresleches')}>
              <span className="hero-card-emoji">🍰</span>
              <div className="hero-card-text">
                <h4>Tres Leches</h4>
                <p>Silky, melt-in-mouth cakes</p>
              </div>
            </div>
          </div>
        </div>

        {/* Scalloped / Wavy Edge Divider */}
        <div className="wave-divider">
          <svg viewBox="0 0 1440 120" fill="none" preserveAspectRatio="none">
            <path d="M0,0 C150,90 350,-40 500,50 C650,140 900,0 1100,60 C1250,110 1380,20 1440,40 L1440,120 L0,120 Z" fill="var(--bg-blush)"></path>
          </svg>
        </div>
      </section>

      {/* ===== EXPLORE CATEGORIES SECTION ===== */}
      <section className="section explore-section" id="menu">
        <div className="section-header-split">
          <div className="section-title-box">
            <span className="tag-pill">EXPLORE</span>
            <h2 className="section-heading">OUR DELICIOUS CREATIONS</h2>
          </div>
          <p className="section-header-desc">
            Discover our wide range of freshly baked treats, prepared daily using 100% pure butter and coverture chocolate to satisfy every craving.
          </p>
        </div>

        <div className="explore-grid">
          {categoriesData.map((cat) => (
            <div
              key={cat.id}
              className={`explore-card ${activeCategory === cat.id ? 'active' : ''}`}
              onClick={() => scrollToCategory(cat.id)}
            >
              <div className="explore-card-icon" style={{ backgroundColor: cat.color }}>
                <span>{cat.emoji}</span>
              </div>
              <h3 className="explore-card-title">{cat.name}</h3>
              <p className="explore-card-desc">{cat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ===== OUR STORY / QUALITY HERO ===== */}
      <section className="story-section" id="about">
        <div className="story-container">
          <div className="story-header">
            <span className="tag-pill tag-dark">OUR STORY</span>
            <h2 className="story-heading">BAKED WITH <em>LOVE</em> &amp; PURE BUTTER</h2>
          </div>
          <div className="story-grid">
            <div className="story-box">
              <span className="story-icon">🌱</span>
              <h3>100% Eggless*</h3>
              <p>All bakes are strictly eggless, except for our fudgy brownies which are customizable with egg and eggless options!</p>
            </div>
            <div className="story-box">
              <span className="story-icon">🧈</span>
              <h3>Zero Margarine</h3>
              <p>We bake exclusively with premium quality pure butter. No vegetable hydrogenated fats or margarine ever!</p>
            </div>
            <div className="story-box">
              <span className="story-icon">🍫</span>
              <h3>Coverture Chocolate</h3>
              <p>Indulge in real Belgian, Nutella, Biscoff, and pure coverture chocolate crafted fresh for every single order.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== SPECIAL OFFERS SECTION ===== */}
      <section className="section offers-section" id="offers">
        <div className="section-header-center">
          <span className="tag-pill">SPECIAL OFFERS</span>
          <h2 className="section-heading">CRAFTED DEALS FOR EVERY MOMENT</h2>
          <p className="section-subdesc">Limited-time offers on our most loved bakery signature boxes.</p>
        </div>

        <div className="offers-container">
          {offersData.map((offer) => (
            <div key={offer.id} className="offer-premium-card" style={{ '--card-theme-color': offer.bgColor }}>
              {/* Sticker Badge */}
              <div className="offer-card-sticker-badge">
                <span className="offer-badge-emoji">{offer.emoji}</span>
              </div>
              
              <div className="offer-card-body">
                {/* Tagline Capsule */}
                <span className="offer-tagline-capsule">{offer.badge}</span>
                
                <h3 className="offer-card-title">{offer.title}</h3>
                <p className="offer-card-desc">{offer.desc}</p>
              </div>
              
              <div className="offer-card-footer">
                <div className="offer-price-container">
                  <div className="offer-price-row">
                    {offer.oldPrice && <span className="offer-old-price">{offer.oldPrice}</span>}
                    <span className="offer-new-price">{offer.newPrice}</span>
                    <span className="offer-price-unit">/ {offer.size}</span>
                  </div>
                </div>
                
                {offer.title.toLowerCase().includes('brownie') && (
                  <div className="egg-preference-selector" style={{ width: '100%' }}>
                    <button 
                      className={`preference-btn eggless ${eggPreferences[offer.id] !== 'With Egg' ? 'active' : ''}`}
                      onClick={() => setEggPreferences(prev => ({ ...prev, [offer.id]: 'Eggless' }))}
                    >
                      🥚 Eggless
                    </button>
                    <button 
                      className={`preference-btn withegg ${eggPreferences[offer.id] === 'With Egg' ? 'active' : ''}`}
                      onClick={() => setEggPreferences(prev => ({ ...prev, [offer.id]: 'With Egg' }))}
                    >
                      🍳 With Egg
                    </button>
                  </div>
                )}
                
                <button className="offer-card-cta" onClick={() => addToCart(offer.title, offer.size, offer.newPrice, offer.title.toLowerCase().includes('brownie') ? (eggPreferences[offer.id] || 'Eggless') : 'Eggless')}>
                  Add to Cart 🛒
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ===== COMPLETE PRODUCT CATALOG BY CATEGORY ===== */}
      <section className="catalog-section">
        {categoriesData.map((cat) => {
          const catData = productsDataState[cat.id];
          if (!catData || !catData.items) return null;
          const sortedItems = [...catData.items].sort((a, b) => {
            const isPremiumA = a.tag?.toUpperCase() === 'PREMIUM' ? 1 : 0;
            const isPremiumB = b.tag?.toUpperCase() === 'PREMIUM' ? 1 : 0;
            if (isPremiumA !== isPremiumB) return isPremiumB - isPremiumA;
            
            const hasTagA = a.tag ? 1 : 0;
            const hasTagB = b.tag ? 1 : 0;
            return hasTagB - hasTagA;
          });

          return (
            <div key={cat.id} className="catalog-category-block" id={`cat-${cat.id}`}>
              <div className="catalog-cat-header">
                <span className="catalog-cat-emoji">{cat.emoji}</span>
                <div>
                  <h3 className="catalog-cat-title">{catData.title}</h3>
                  <p className="catalog-cat-sub">{catData.subtitle}</p>
                </div>
              </div>

              <div className="catalog-grid">
                {sortedItems.map((item, i) => (
                  <div key={i} className="catalog-card">
                    <h4 className="catalog-item-name">{item.name}</h4>
                    
                    {cat.id === 'brownies' && (
                      <div className="egg-preference-selector" style={{ marginBottom: '1.2rem' }}>
                        <button 
                          className={`preference-btn eggless ${eggPreferences[item.name] !== 'With Egg' ? 'active' : ''}`}
                          onClick={() => setEggPreferences(prev => ({ ...prev, [item.name]: 'Eggless' }))}
                        >
                          🥚 Eggless
                        </button>
                        <button 
                          className={`preference-btn withegg ${eggPreferences[item.name] === 'With Egg' ? 'active' : ''}`}
                          onClick={() => setEggPreferences(prev => ({ ...prev, [item.name]: 'With Egg' }))}
                        >
                          🍳 With Egg
                        </button>
                      </div>
                    )}

                    <div className="catalog-price-list">
                      {item.prices.map((p, j) => (
                        <div key={j} className="catalog-price-row">
                          <span className="size-label">{p.size}</span>
                          <span className="dots-line" />
                          <span className="price-label">{p.price}</span>
                          <button className="price-add-btn" onClick={() => addToCart(item.name, p.size, p.price, cat.id === 'brownies' ? (eggPreferences[item.name] || 'Eggless') : 'Eggless')}>
                            + Add
                          </button>
                        </div>
                      ))}
                    </div>
                    {item.tag && <span className="catalog-tag-bottom">{item.tag}</span>}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </section>

      {/* ===== SHIPPING & DELIVERY SECTION ===== */}
      <section className="section shipping-section" id="shipping">
        <div className="section-header-center">
          <span className="tag-pill">DELIVERY</span>
          <h2 className="section-heading">WE SHIP FRESH EVERYWHERE</h2>
          <p className="section-subdesc">Delivered safely right to your doorstep.</p>
        </div>

        <div className="shipping-cards-grid">
          {shippingInfo.map((s, i) => (
            <div key={i} className="shipping-card">
              <span className="shipping-card-icon">{s.icon}</span>
              <h3 className="shipping-card-area">{s.area}</h3>
              <div className="shipping-card-price">{s.price}</div>
              <p className="shipping-card-note">{s.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ===== SOCIAL MEDIA / INSTAGRAM GALLERY ===== */}
      <section className="section social-section">
        <div className="section-header-center">
          <span className="tag-pill">INSTAGRAM</span>
          <h2 className="section-heading">WHAT'S UP ON SOCIAL MEDIA</h2>
        </div>

        <div className="social-gallery">
          <div className="polaroid-card polaroid-1">
            <div className="polaroid-img-placeholder">🍪 Scoopable Cookies</div>
            <p>@the_desato</p>
          </div>
          <div className="polaroid-card polaroid-2">
            <div className="polaroid-img-placeholder">🍫 Brownie Bites</div>
            <p>@the_desato</p>
          </div>
          <div className="polaroid-card polaroid-3">
            <div className="polaroid-img-placeholder">🎂 Bento Cakes</div>
            <p>@the_desato</p>
          </div>
          <div className="polaroid-card polaroid-4">
            <div className="polaroid-img-placeholder">🍰 Tres Leches</div>
            <p>@the_desato</p>
          </div>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="footer">
        <div className="footer-wave">
          <svg viewBox="0 0 1440 120" fill="none" preserveAspectRatio="none">
            <path d="M0,60 C300,120 600,0 900,80 C1200,140 1350,20 1440,60 L1440,120 L0,120 Z" fill="var(--bg-footer)"></path>
          </svg>
        </div>

        <div className="footer-content">
          {/* Large Outlined Text Watermark placed ABOVE footer content */}
          <div className="footer-watermark">
            THE_DESATO
          </div>

          <div className="footer-top">
            <div className="footer-logo-box">
              <img src="/logo.jpeg" alt="THE DESATO" className="footer-logo-img" />
              <h2 className="footer-logo-text">THE DESATO</h2>
            </div>
            <div className="footer-nav">
              <a href="#about">About Us</a>
              <a href="#offers">Offers</a>
              <a href="#menu">Menu</a>
              <a href="#shipping">Shipping</a>
            </div>
          </div>

          <p className="footer-tagline">INDULGE IN SWEET ECSTASY</p>
          <p className="footer-subtagline">100% Eggless Bakes (Egg options for Brownies) • Pure Butter • Made with Love in Chennai ❤️</p>
          <div className="footer-copyright">
            <span>© {new Date().getFullYear()} THE DESATO. All rights reserved.</span>
          </div>
        </div>
      </footer>

      {/* ===== CART DRAWER ===== */}
      <div className={`cart-drawer-overlay ${showCart ? 'active' : ''}`} onClick={() => setShowCart(false)}>
        <div className="cart-drawer" onClick={(e) => e.stopPropagation()}>
          <div className="cart-drawer-header">
            <h3>🛒 Your Cart</h3>
            <button className="cart-drawer-close" onClick={() => setShowCart(false)}>✕</button>
          </div>

          <div className="cart-drawer-items">
            {cart.length === 0 ? (
              <div className="cart-empty-state">
                <span className="cart-empty-emoji">🧁</span>
                <p>Your cart is empty!</p>
                <p className="cart-empty-sub">Add some freshly baked treats to get started.</p>
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.id} className="cart-item-card">
                  <div className="cart-item-details">
                    <h4 className="cart-item-name">{item.name}</h4>
                    <span className="cart-item-size">{item.size} • {item.priceString}</span>
                    <span className={`cart-item-pref-tag ${item.preference === 'With Egg' ? 'withegg' : 'eggless'}`}>
                      {item.preference === 'With Egg' ? '🍳 With Egg' : '🥚 Eggless'}
                    </span>
                  </div>
                  <div className="cart-item-actions">
                    <div className="cart-qty-controls">
                      <button onClick={() => updateQuantity(item.id, -1)}>-</button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, 1)}>+</button>
                    </div>
                    <button className="cart-item-remove" onClick={() => removeFromCart(item.id, item.name)}>🗑️</button>
                  </div>
                </div>
              ))
            )}
          </div>

          {cart.length > 0 && (
            <div className="cart-drawer-footer">
              <div className="cart-total-row">
                <span>Total:</span>
                <span className="cart-total-price">₹{cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)}</span>
              </div>
              <p className="cart-checkout-note">Pressing checkout copies your receipt. Simply paste it in the Instagram chat box to place your order!</p>
              <button className="cart-checkout-btn" onClick={handleCheckout}>
                Copy Invoice &amp; Order on Instagram
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ===== FLOATING CART BUTTON ===== */}
      {cart.length > 0 && (
        <button className="cart-floating-btn" onClick={() => setShowCart(true)}>
          <span className="cart-btn-icon">🛒</span>
          <span className="cart-btn-badge">{cart.reduce((sum, item) => sum + item.quantity, 0)}</span>
        </button>
      )}

      {/* ===== TOAST ALERTS ===== */}
      <div className={`toast-alert ${toast.show ? 'show' : ''}`}>
        {toast.message}
      </div>
    </div>
  );
}
