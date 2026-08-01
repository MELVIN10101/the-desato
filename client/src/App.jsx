import React, { useState, useEffect, useMemo } from 'react';
import AdminApp from './components/AdminApp';
import { subscribeToMenu, getInitialSeedData } from './firebase';

const defaultSeed = getInitialSeedData();

export default function App() {
  const [loading, setLoading] = useState(true);
  const [pageView, setPageView] = useState('home'); // 'home' | 'category'
  const [activeCategory, setActiveCategory] = useState('cookies');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTagFilter, setSelectedTagFilter] = useState('ALL'); // 'ALL', 'EGGLESS', 'PREMIUM', 'OFFERS'

  // Data states dynamically updated by Firebase Firestore & Baker Admin
  const [offersData, setOffersData] = useState(defaultSeed.offers || []);
  const [categoriesData, setCategoriesData] = useState(defaultSeed.categories || []);
  const [productsDataState, setProductsDataState] = useState(defaultSeed.products || {});
  const [shippingRatesData, setShippingRatesData] = useState(defaultSeed.shippingRates || []);
  const [feeAddons, setFeeAddons] = useState(defaultSeed.feeAddons || { egglessCakeCharge: 50 });
  const [showAdmin, setShowAdmin] = useState(false);

  // Cart & Shipping State
  const [cart, setCart] = useState([]);
  const [selectedShippingId, setSelectedShippingId] = useState('chennai');
  const [showCart, setShowCart] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '' });

  // Customization Modal State
  const [customizingItem, setCustomizingItem] = useState(null);
  const [modalSize, setModalSize] = useState('');
  const [modalPriceStr, setModalPriceStr] = useState('');
  const [modalPreference, setModalPreference] = useState('Eggless');
  const [modalDip, setModalDip] = useState('Belgian');
  const [modalCakeText, setModalCakeText] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1800);

    const path = window.location.pathname;
    const search = window.location.search;
    if (path === '/redwing' || path === '/redwing/' || search.includes('admin=true')) {
      setShowAdmin(true);
    }

    const unsubscribe = subscribeToMenu((data) => {
      if (data.offers) setOffersData(data.offers);
      if (data.categories) setCategoriesData(data.categories);
      if (data.products) setProductsDataState(data.products);
      if (data.shippingRates) setShippingRatesData(data.shippingRates);
      if (data.feeAddons) setFeeAddons(data.feeAddons);
    });

    return () => {
      clearTimeout(timer);
      unsubscribe();
    };
  }, []);

  const showToastMsg = (msg) => {
    setToast({ show: true, message: msg });
    setTimeout(() => setToast({ show: false, message: '' }), 3200);
  };

  const parsePrice = (priceStr) => {
    if (!priceStr) return 0;
    const cleanStr = String(priceStr).replace(/[^0-9]/g, '');
    const val = parseInt(cleanStr, 10);
    return isNaN(val) ? 0 : val;
  };

  const openCategoryView = (catId) => {
    setActiveCategory(catId);
    setPageView('category');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openHomeView = () => {
    setPageView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const initiateAddToCart = (item, sizeObj) => {
    if (item.inStock === false) {
      showToastMsg(`Sorry, ${item.name} is currently Out of Stock.`);
      return;
    }

    const priceString = sizeObj.price;
    const size = sizeObj.size;

    if (item.dipOptions || item.isCake || item.name.includes('Assorted') || item.hasEggOption) {
      setCustomizingItem(item);
      setModalSize(size);
      setModalPriceStr(priceString);
      setModalPreference('Eggless');
      setModalDip(item.dipOptions ? item.dipOptions[0] : 'Belgian');
      setModalCakeText('');
    } else {
      executeAddToCart({
        name: item.name,
        size,
        priceString,
        preference: 'Eggless',
        dip: null,
        cakeText: null,
        extraCharge: 0
      });
    }
  };

  const executeAddToCart = (cartPayload) => {
    const { name, size, priceString, preference, dip, cakeText, extraCharge = 0 } = cartPayload;
    const basePrice = parsePrice(priceString);
    const finalPrice = basePrice + extraCharge;
    
    const cartItemId = `${name}-${size}-${preference}-${dip || 'nodip'}-${cakeText || 'notext'}`;

    setCart((prevCart) => {
      const existing = prevCart.find((i) => i.id === cartItemId);
      if (existing) {
        showToastMsg(`Updated quantity for ${name} (${size})`);
        return prevCart.map((i) =>
          i.id === cartItemId ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      showToastMsg(`Added ${name} (${size}) to your bag`);
      return [
        ...prevCart,
        {
          id: cartItemId,
          name,
          size,
          price: finalPrice,
          priceString: `₹${finalPrice}`,
          basePrice,
          preference,
          dip,
          cakeText,
          quantity: 1
        }
      ];
    });

    setCustomizingItem(null);
  };

  const handleConfirmCustomization = () => {
    if (!customizingItem) return;

    let extraCharge = 0;
    if (customizingItem.isCake && modalPreference === 'Eggless') {
      extraCharge += feeAddons.egglessCakeCharge || 50;
    }

    executeAddToCart({
      name: customizingItem.name,
      size: modalSize,
      priceString: modalPriceStr,
      preference: modalPreference,
      dip: customizingItem.dipOptions ? modalDip : null,
      cakeText: modalCakeText.trim() ? modalCakeText.trim() : null,
      extraCharge
    });
  };

  const updateQuantity = (itemId, delta) => {
    setCart((prevCart) =>
      prevCart
        .map((item) => {
          if (item.id === itemId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : item;
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (itemId, name) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== itemId));
    showToastMsg(`Removed ${name} from bag.`);
  };

  const selectedShipping = useMemo(() => {
    return shippingRatesData.find((s) => s.id === selectedShippingId) || shippingRatesData[0];
  }, [shippingRatesData, selectedShippingId]);

  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [cart]);

  const shippingFee = selectedShipping ? selectedShipping.price : 80;
  const cartGrandTotal = cartSubtotal + (cart.length > 0 ? shippingFee : 0);

  const handleCheckout = () => {
    if (cart.length === 0) return;

    let invoice = `THE DESATO ORDER RECEIPT\n`;
    invoice += `==============================\n`;
    
    cart.forEach((item, index) => {
      const sub = item.price * item.quantity;
      invoice += `${index + 1}. *${item.name}* (${item.size})\n`;
      invoice += `   • Qty: ${item.quantity} x ₹${item.price} = ₹${sub}\n`;
      invoice += `   • Choice: ${item.preference}\n`;
      if (item.dip) invoice += `   • Dip Flavour: ${item.dip}\n`;
      if (item.cakeText) invoice += `   • Custom Text: "${item.cakeText}"\n`;
      invoice += `\n`;
    });

    invoice += `------------------------------\n`;
    invoice += `Items Subtotal: ₹${cartSubtotal}\n`;
    invoice += `Delivery (${selectedShipping.area}): ₹${shippingFee}\n`;
    invoice += `*GRAND TOTAL: ₹${cartGrandTotal}*\n`;
    invoice += `==============================\n`;
    invoice += `Date: ${new Date().toLocaleDateString()}\n`;
    invoice += `Delivery Type: ${selectedShipping.note}\n\n`;
    invoice += `Please paste this receipt in our Instagram DM to confirm your order!`;

    navigator.clipboard
      .writeText(invoice)
      .then(() => {
        showToastMsg("Receipt Copied! Opening Instagram chat... Paste into DM.");
        setTimeout(() => {
          window.open('https://ig.me/m/the_desato', '_blank');
        }, 2000);
      })
      .catch(() => {
        window.open('https://ig.me/m/the_desato', '_blank');
      });
  };

  const handleUpdateFromAdmin = (updated) => {
    if (updated.offers) setOffersData(updated.offers);
    if (updated.categories) setCategoriesData(updated.categories);
    if (updated.products) setProductsDataState(updated.products);
    if (updated.shippingRates) setShippingRatesData(updated.shippingRates);
    if (updated.feeAddons) setFeeAddons(updated.feeAddons);
  };

  const currentCategoryObj = useMemo(() => {
    return categoriesData.find((c) => c.id === activeCategory) || categoriesData[0];
  }, [categoriesData, activeCategory]);

  const currentCategoryProducts = useMemo(() => {
    return productsDataState[activeCategory] || { title: activeCategory, subtitle: '', items: [] };
  }, [productsDataState, activeCategory]);

  return (
    <div className="app">
      {/* ===== BAKER ADMIN PORTAL MODAL (/redwing) ===== */}
      {showAdmin && (
        <AdminApp
          initialOffers={offersData}
          initialCategories={categoriesData}
          initialProducts={productsDataState}
          initialShippingRates={shippingRatesData}
          initialFeeAddons={feeAddons}
          onUpdateData={handleUpdateFromAdmin}
          onClose={() => setShowAdmin(false)}
        />
      )}

      {/* ===== PRELOADER SCREEN ===== */}
      <div className={`preloader ${loading ? 'active' : 'loaded'}`}>
        <div className="preloader-content">
          <div className="preloader-ring-spinner"></div>
          <div className="preloader-bar">
            <div className="preloader-progress" />
          </div>
          <p className="preloader-text">Baking freshly with pure butter...</p>
        </div>
      </div>

      {/* ===== TOP NAVBAR ===== */}
      <nav className="nav">
        <div className="nav-brand-container" style={{ cursor: 'pointer' }} onClick={openHomeView}>
          <img src="/logo.jpeg" alt="THE DESATO" className="nav-logo-img" />
          <span className="nav-brand-text">THE DESATO</span>
        </div>
        <div className="nav-links">
          <button className={`nav-link-btn ${pageView === 'home' ? 'active' : ''}`} onClick={openHomeView}>Home</button>
          {categoriesData.slice(0, 5).map((cat) => (
            <button
              key={cat.id}
              className={`nav-link-btn ${pageView === 'category' && activeCategory === cat.id ? 'active' : ''}`}
              onClick={() => openCategoryView(cat.id)}
            >
              {cat.name}
            </button>
          ))}
          <a href="/redwing" className="nav-admin-link" onClick={(e) => { e.preventDefault(); setShowAdmin(true); }}>Admin</a>
        </div>
        <button className="nav-cta" onClick={() => setShowCart(true)}>
          <svg className="cart-svg-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4zM3 6h18M16 10a4 4 0 01-8 0"/></svg>
          <span>Bag {cart.length > 0 && `(${cart.reduce((s, i) => s + i.quantity, 0)})`}</span>
        </button>
      </nav>

      {/* ========================================================================= */}
      {/* PAGE VIEW 1: HOME PAGE (Hero Bento + Categories Bento Showcase + Offers) */}
      {/* ========================================================================= */}
      {pageView === 'home' && (
        <main className="main-content page-view-transition">
          {/* ===== HERO BENTO SECTION ===== */}
          <section className="hero">
            <div className="hero-content">
              <h1 className="hero-heading">
                FRESHLY <span className="highlight-gold">BAKED</span><br />
                PURE BUTTER GOODNESS
              </h1>
              <p className="hero-tagline-text">INDULGE IN SWEET ECSTASY • 100% MARGARINE FREE</p>

              {/* Centerpiece Hero Feature */}
              <div className="hero-cookie-center">
                <img src="/cupcake.png" alt="the_desato Cupcake" className="hero-cookie-img" />
              </div>

              {/* Bento floating quick action cards */}
              <div className="hero-card-wrapper hero-card-left-1">
                <div className="hero-card" onClick={() => openCategoryView('cookies')}>
                  <div className="hero-card-dot" />
                  <div className="hero-card-text">
                    <h4>Scoopable Cookies</h4>
                    <p>Soft, warm &amp; pure butter</p>
                  </div>
                </div>
              </div>

              <div className="hero-card-wrapper hero-card-right-1">
                <div className="hero-card" onClick={() => openCategoryView('brownies')}>
                  <div className="hero-card-dot" />
                  <div className="hero-card-text">
                    <h4>Brownie Slabs</h4>
                    <p>Egg &amp; Eggless Available</p>
                  </div>
                </div>
              </div>

              <div className="hero-card-wrapper hero-card-left-2">
                <div className="hero-card" onClick={() => openCategoryView('cakes')}>
                  <div className="hero-card-dot" />
                  <div className="hero-card-text">
                    <h4>Artisan &amp; Bento Cakes</h4>
                    <p>Scratch made, zero premix</p>
                  </div>
                </div>
              </div>

              <div className="hero-card-wrapper hero-card-right-2">
                <div className="hero-card" onClick={() => openCategoryView('tresleches')}>
                  <div className="hero-card-dot" />
                  <div className="hero-card-text">
                    <h4>Tres Leches</h4>
                    <p>Silky, melt-in-mouth cakes</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="wave-divider">
              <svg viewBox="0 0 1440 120" fill="none" preserveAspectRatio="none">
                <path d="M0,0 C150,90 350,-40 500,50 C650,140 900,0 1100,60 C1250,110 1380,20 1440,40 L1440,120 L0,120 Z" fill="var(--bg-blush)"></path>
              </svg>
            </div>
          </section>

          {/* ===== BENTO CATEGORIES SHOWCASE ===== */}
          <section className="section bento-section">
            <div className="section-header-split">
              <div>
                <span className="tag-pill">EXPLORE COLLECTIONS</span>
                <h2 className="section-heading">OUR BAKERY CATEGORIES</h2>
              </div>
              <p className="section-header-desc">
                Select any category to view full flavors, portion options, custom text additions, and egg/eggless choices.
              </p>
            </div>

            <div className="bento-categories-grid">
              {categoriesData.map((cat, idx) => {
                const catProductsCount = productsDataState[cat.id]?.items?.length || 0;
                const initialLetter = cat.name[0];
                return (
                  <div
                    key={cat.id}
                    className={`bento-category-card card-reveal delay-${(idx % 8) + 1} ${activeCategory === cat.id ? 'active' : ''}`}
                    onClick={() => openCategoryView(cat.id)}
                  >
                    <div className="bento-card-media">
                      <span className="bento-card-count-tag">{catProductsCount} Items</span>
                      {cat.image ? (
                        <img src={cat.image} alt={cat.name} loading="lazy" className="bento-card-img" />
                      ) : (
                        <div className="bento-card-initial-letter">{initialLetter}</div>
                      )}
                    </div>

                    <div className="bento-card-content">
                      <h3 className="bento-card-title">{cat.name}</h3>
                      <p className="bento-card-desc">{cat.desc}</p>
                      <button className="bento-card-action-btn">
                        Explore Collection <span className="arrow">&rarr;</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ===== SPECIAL LAUNCH OFFERS SECTION ===== */}
          <section className="section offers-section" id="offers">
            <div className="section-header-center">
              <span className="tag-pill">SPECIAL OFFERS</span>
              <h2 className="section-heading">CRAFTED DEALS FOR EVERY MOMENT</h2>
              <p className="section-subdesc">Limited-time launch offers on our signature bakery boxes.</p>
            </div>

            {(!offersData || offersData.length === 0) ? (
              <div className="offers-empty-box">
                <div className="offers-empty-pill">SPECIAL DEALS</div>
                <h3 className="offers-empty-title">Offers Coming Soon</h3>
                <p className="offers-empty-desc">We are currently crafting new exclusive bakery deals. Check back shortly!</p>
              </div>
            ) : (
              <div className="offers-container">
                {offersData.map((offer, idx) => {
                  const formattedOldPrice = offer.oldPrice 
                    ? (offer.oldPrice.startsWith('₹') ? offer.oldPrice : `₹${offer.oldPrice}`)
                    : null;
                  const formattedNewPrice = offer.newPrice
                    ? (offer.newPrice.startsWith('₹') ? offer.newPrice : `₹${offer.newPrice}`)
                    : '';

                  return (
                    <div key={offer.id || idx} className={`offer-premium-card card-reveal delay-${idx + 1} ${offer.inStock === false ? 'out-of-stock' : ''}`}>
                      {offer.inStock === false && (
                        <div className="stock-badge-overlay">OUT OF STOCK</div>
                      )}
                      
                      <div className="offer-card-body">
                        <span className="offer-tagline-capsule">{offer.badge || 'SPECIAL DEAL'}</span>
                        <h3 className="offer-card-title">{offer.title}</h3>
                        <p className="offer-card-desc">{offer.desc}</p>
                      </div>
                      
                      <div className="offer-card-footer">
                        <div className="offer-price-container">
                          <div className="offer-price-row">
                            {formattedOldPrice && (
                              <span className="offer-old-price">{formattedOldPrice}</span>
                            )}
                            <span className="offer-new-price">{formattedNewPrice}</span>
                            {offer.size && <span className="offer-price-unit">/ {offer.size}</span>}
                          </div>
                        </div>
                        
                        <button
                          className="offer-card-cta"
                          disabled={offer.inStock === false}
                          onClick={() => initiateAddToCart(offer, { size: offer.size || 'Standard', price: formattedNewPrice })}
                        >
                          {offer.inStock === false ? 'Sold Out' : 'Add to Bag'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* ===== OUR STORY & QUALITY PROMISE ===== */}
          <section className="story-section" id="about">
            <div className="story-container">
              <div className="story-header">
                <span className="tag-pill tag-dark">BAKERY PROMISE</span>
                <h2 className="story-heading">BAKED WITH <em>LOVE</em> &amp; PURE BUTTER</h2>
              </div>
              <div className="story-grid">
                <div className="story-box card-reveal delay-1">
                  <div className="story-minimal-icon">100%</div>
                  <h3>Eggless Options</h3>
                  <p>Scoopable cookies, tres leches, dream cakes &amp; cupcakes are eggless! Brownies &amp; bites feature both Egg and Eggless preparation.</p>
                </div>
                <div className="story-box card-reveal delay-2">
                  <div className="story-minimal-icon">PURE</div>
                  <h3>Zero Margarine</h3>
                  <p>We bake exclusively with premium pure butter. Zero margarine or vegetable hydrogenated oil, ever!</p>
                </div>
                <div className="story-box card-reveal delay-3">
                  <div className="story-minimal-icon">FINEST</div>
                  <h3>Coverture Chocolate</h3>
                  <p>Indulge in real Belgian, Nutella, Biscoff, and pure coverture chocolate crafted fresh for every order.</p>
                </div>
              </div>
            </div>
          </section>
        </main>
      )}

      {/* ========================================================================= */}
      {/* PAGE VIEW 2: CATEGORY PRODUCTS DEDICATED VIEW */}
      {/* ========================================================================= */}
      {pageView === 'category' && (
        <main className="main-content category-view-main page-view-transition">
          {/* Breadcrumb & Category Header Banner */}
          <div className="category-header-banner">
            <div className="category-header-container">
              <button className="back-home-btn" onClick={openHomeView}>
                &larr; Back to All Categories
              </button>

              <div className="category-banner-body">
                {currentCategoryObj?.image && (
                  <img src={currentCategoryObj.image} alt={currentCategoryObj.name} className="category-banner-img" />
                )}
                <div>
                  <h1 className="category-banner-title">{currentCategoryProducts.title || currentCategoryObj?.name}</h1>
                  <p className="category-banner-sub">{currentCategoryProducts.subtitle || currentCategoryObj?.desc}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Horizontal Category Switcher Chips */}
          <div className="category-switcher-bar">
            <div className="category-switcher-container">
              {categoriesData.map((cat) => (
                <button
                  key={cat.id}
                  className={`cat-switcher-chip ${activeCategory === cat.id ? 'active' : ''}`}
                  onClick={() => openCategoryView(cat.id)}
                >
                  <span>{cat.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Search & Tag Filter Bar */}
          <section className="search-filter-section">
            <div className="search-container">
              <div className="search-input-wrapper">
                <span className="search-icon-svg">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
                </span>
                <input
                  type="text"
                  placeholder={`Search in ${currentCategoryObj?.name}...`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="search-input"
                />
                {searchQuery && (
                  <button className="search-clear-btn" onClick={() => setSearchQuery('')}>✕</button>
                )}
              </div>

              <div className="filter-chips-row">
                <button
                  className={`filter-chip ${selectedTagFilter === 'ALL' ? 'active' : ''}`}
                  onClick={() => setSelectedTagFilter('ALL')}
                >
                  All Items
                </button>
                <button
                  className={`filter-chip ${selectedTagFilter === 'EGGLESS' ? 'active' : ''}`}
                  onClick={() => setSelectedTagFilter('EGGLESS')}
                >
                  100% Eggless
                </button>
                <button
                  className={`filter-chip ${selectedTagFilter === 'PREMIUM' ? 'active' : ''}`}
                  onClick={() => setSelectedTagFilter('PREMIUM')}
                >
                  Premium &amp; Elite
                </button>
                <button
                  className={`filter-chip ${selectedTagFilter === 'OFFERS' ? 'active' : ''}`}
                  onClick={() => setSelectedTagFilter('OFFERS')}
                >
                  Launch Deals
                </button>
              </div>
            </div>
          </section>

          {/* Category Products Grid */}
          <section className="catalog-section" style={{ paddingTop: '1.5rem' }}>
            {(() => {
              const catData = currentCategoryProducts;
              if (!catData || !catData.items) return null;

              const filteredItems = catData.items.filter((item) => {
                const matchesSearch = searchQuery === '' || 
                  item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  (item.tag && item.tag.toLowerCase().includes(searchQuery.toLowerCase()));

                let matchesTag = true;
                if (selectedTagFilter === 'EGGLESS') {
                  matchesTag = !item.hasEggOption || activeCategory === 'cookies';
                } else if (selectedTagFilter === 'PREMIUM') {
                  matchesTag = item.tag && (item.tag.includes('PREMIUM') || item.tag.includes('ELITE'));
                } else if (selectedTagFilter === 'OFFERS') {
                  matchesTag = item.tag && item.tag.includes('OFFER');
                }

                return matchesSearch && matchesTag;
              });

              if (filteredItems.length === 0) {
                return (
                  <div className="no-products-box">
                    <p>No products match your search/filter criteria in this category.</p>
                    <button className="reset-filter-btn" onClick={() => { setSearchQuery(''); setSelectedTagFilter('ALL'); }}>
                      Reset Filters
                    </button>
                  </div>
                );
              }

              return (
                <div className="products-grid-container">
                  {filteredItems.map((item, i) => (
                    <div key={item.id || i} className={`catalog-card card-reveal delay-${(i % 8) + 1} ${item.inStock === false ? 'out-of-stock' : ''}`}>
                      {item.inStock === false && (
                        <div className="stock-badge-overlay">OUT OF STOCK</div>
                      )}
                      
                      {/* Product Image slot */}
                      <div className="product-card-media">
                        <img
                          src={item.image || currentCategoryObj?.image || '/cat-cookies.png'}
                          alt={item.name}
                          loading="lazy"
                          className="product-card-img"
                        />
                      </div>

                      <div className="product-card-info">
                        <h4 className="catalog-item-name">{item.name}</h4>
                        {item.description && <p className="product-card-desc">{item.description}</p>}
                        
                        {item.hasEggOption ? (
                          <span className="catalog-egg-note">Both Egg &amp; Eggless Available</span>
                        ) : (
                          <span className="catalog-egg-note eggless-note">100% Eggless Bakes</span>
                        )}

                        <div className="catalog-price-list">
                          {item.prices.map((p, j) => (
                            <div key={j} className="catalog-price-row">
                              <span className="size-label">{p.size}</span>
                              <span className="dots-line" />
                              <span className="price-label">{p.price}</span>
                              <button
                                className="price-add-btn"
                                disabled={item.inStock === false}
                                onClick={() => initiateAddToCart(item, p)}
                              >
                                + Add
                              </button>
                            </div>
                          ))}
                        </div>
                        {item.tag && <span className="catalog-tag-bottom">{item.tag}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}
          </section>
        </main>
      )}

      {/* ===== SHIPPING & DELIVERY SECTION (LUXURY PARCEL TICKET TEMPLATE) ===== */}
      <section className="section shipping-section" id="shipping">
        <div className="shipping-inner-container">
          <div className="section-header-center">
            <span className="shipping-tag-pill">NATIONWIDE DOORSTEP DELIVERY</span>
            <h2 className="shipping-main-heading">WE SHIP FRESH EVERYWHERE</h2>
            <p className="shipping-main-sub">Handcrafted bakery boxes packaged with temperature-preserving insulation.</p>
          </div>

          <div className="shipping-cards-grid">
            {shippingRatesData.map((s, idx) => {
              let speedTag = 'Express Dispatch';
              let badgeType = 'LOCAL';
              if (s.area.toLowerCase().includes('within chennai')) {
                speedTag = 'Same Day / Instant Pickup';
                badgeType = 'LOCAL EXPRESS';
              } else if (s.area.toLowerCase().includes('out of chennai') || s.area.toLowerCase().includes('tamil nadu')) {
                speedTag = '1 - 2 Business Days';
                badgeType = 'STATEWIDE';
              } else {
                speedTag = '2 - 4 Business Days';
                badgeType = 'INTERSTATE';
              }

              return (
                <div key={s.id || idx} className={`shipping-ticket-card card-reveal delay-${idx + 1}`}>
                  <div className="shipping-ticket-header">
                    <span className="shipping-badge-capsule">{badgeType}</span>
                    <span className="shipping-ticket-price">{s.priceString}</span>
                  </div>

                  <div className="shipping-ticket-body">
                    <h3 className="shipping-ticket-area">{s.area}</h3>
                    <p className="shipping-ticket-note">{s.note}</p>
                  </div>

                  <div className="shipping-ticket-footer">
                    <span className="shipping-speed-tag">⚡ {speedTag}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Freshness Promise Bar */}
          <div className="shipping-promise-bar">
            <div className="shipping-promise-item">
              <span className="promise-dot" />
              <span>Vacuum-Sealed Packaging</span>
            </div>
            <div className="shipping-promise-item">
              <span className="promise-dot" />
              <span>Damage-Proof Eco Cushioning</span>
            </div>
            <div className="shipping-promise-item">
              <span className="promise-dot" />
              <span>Real-Time SMS &amp; WhatsApp Tracking</span>
            </div>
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
          <div className="footer-watermark">THE_DESATO</div>

          <div className="footer-top">
            <div className="footer-logo-box" onClick={openHomeView} style={{ cursor: 'pointer' }}>
              <img src="/logo.jpeg" alt="THE DESATO" className="footer-logo-img" />
              <h2 className="footer-logo-text">THE DESATO</h2>
            </div>
            <div className="footer-nav">
              <button className="footer-link-btn" onClick={openHomeView}>Home</button>
              <a href="#about">About Us</a>
              <a href="#offers">Offers</a>
              <a href="#shipping">Shipping</a>
              <a href="/redwing" onClick={(e) => { e.preventDefault(); setShowAdmin(true); }}>Admin Portal</a>
            </div>
          </div>

          <p className="footer-tagline">INDULGE IN SWEET ECSTASY</p>
          <p className="footer-subtagline">100% Eggless Bakes (Egg &amp; Eggless options for Brownies &amp; Bites) • Pure Butter • Made with Love in Chennai</p>
          <div className="footer-copyright">
            <span>© {new Date().getFullYear()} THE DESATO. All rights reserved.</span>
          </div>
        </div>
      </footer>

      {/* ===== PRODUCT CUSTOMIZATION MODAL ===== */}
      {customizingItem && (
        <div className="modal-overlay" onClick={() => setCustomizingItem(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Customize Your Order</h3>
              <button className="modal-close" onClick={() => setCustomizingItem(null)}>✕</button>
            </div>

            <div className="modal-body">
              <h4 className="modal-item-title">{customizingItem.name}</h4>
              <p className="modal-item-size">Portion: <strong>{modalSize}</strong> • Base Price: <strong>{modalPriceStr}</strong></p>

              {/* Egg Preference Toggle */}
              {customizingItem.hasEggOption && (
                <div className="modal-group">
                  <label className="modal-label">Preparation Choice:</label>
                  <div className="preference-toggle-row">
                    <button
                      className={`preference-btn eggless ${modalPreference === 'Eggless' ? 'active' : ''}`}
                      onClick={() => setModalPreference('Eggless')}
                    >
                      100% Eggless
                    </button>
                    <button
                      className={`preference-btn withegg ${modalPreference === 'With Egg' ? 'active' : ''}`}
                      onClick={() => setModalPreference('With Egg')}
                    >
                      With Egg
                    </button>
                  </div>
                </div>
              )}

              {/* Cake Specific Eggless Charge & Text Note */}
              {customizingItem.isCake && (
                <>
                  <div className="modal-group">
                    <label className="modal-label">Cake Base Option:</label>
                    <div className="preference-toggle-row">
                      <button
                        className={`preference-btn withegg ${modalPreference === 'Standard' ? 'active' : ''}`}
                        onClick={() => setModalPreference('Standard')}
                      >
                        Standard (With Egg)
                      </button>
                      <button
                        className={`preference-btn eggless ${modalPreference === 'Eggless' ? 'active' : ''}`}
                        onClick={() => setModalPreference('Eggless')}
                      >
                        100% Eggless (+₹{feeAddons.egglessCakeCharge || 50})
                      </button>
                    </div>
                  </div>

                  <div className="modal-group">
                    <label className="modal-label">Custom Message / Text on Cake:</label>
                    <input
                      type="text"
                      placeholder="e.g. Happy Birthday Rahul!"
                      value={modalCakeText}
                      onChange={(e) => setModalCakeText(e.target.value)}
                      className="modal-input"
                    />
                  </div>
                </>
              )}

              {/* Dip Options for Brookies / Bites */}
              {customizingItem.dipOptions && (
                <div className="modal-group">
                  <label className="modal-label">Select Gourmet Dip Flavour:</label>
                  <div className="dip-selector-grid">
                    {customizingItem.dipOptions.map((dip) => (
                      <button
                        key={dip}
                        className={`dip-btn ${modalDip === dip ? 'active' : ''}`}
                        onClick={() => setModalDip(dip)}
                      >
                        {dip}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button className="modal-cancel-btn" onClick={() => setCustomizingItem(null)}>
                Cancel
              </button>
              <button className="modal-confirm-btn" onClick={handleConfirmCustomization}>
                Add to Bag
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== CART DRAWER ===== */}
      <div className={`cart-drawer-overlay ${showCart ? 'active' : ''}`} onClick={() => setShowCart(false)}>
        <div className="cart-drawer" onClick={(e) => e.stopPropagation()}>
          <div className="cart-drawer-header">
            <h3>Shopping Bag</h3>
            <button className="cart-drawer-close" onClick={() => setShowCart(false)}>✕</button>
          </div>

          <div className="cart-drawer-items">
            {cart.length === 0 ? (
              <div className="cart-empty-state">
                <div className="cart-empty-icon">
                  <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4zM3 6h18M16 10a4 4 0 01-8 0"/></svg>
                </div>
                <p>Your bag is empty</p>
                <p className="cart-empty-sub">Add freshly baked cookies, brownies, or cakes to get started.</p>
              </div>
            ) : (
              <>
                <div className="cart-shipping-selector-box">
                  <label className="shipping-label">Select Delivery Location</label>
                  <select
                    value={selectedShippingId}
                    onChange={(e) => setSelectedShippingId(e.target.value)}
                    className="shipping-select-dropdown"
                  >
                    {shippingRatesData.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.area} ({s.priceString})
                      </option>
                    ))}
                  </select>
                  <span className="shipping-note-sub">{selectedShipping.note}</span>
                </div>

                {cart.map((item) => (
                  <div key={item.id} className="cart-item-card">
                    <div className="cart-item-details">
                      <h4 className="cart-item-name">{item.name}</h4>
                      <span className="cart-item-size">{item.size} • ₹{item.price} each</span>
                      
                      <div className="cart-item-tags">
                        <span className={`cart-item-pref-tag ${item.preference === 'With Egg' ? 'withegg' : 'eggless'}`}>
                          {item.preference === 'With Egg' ? 'With Egg' : 'Eggless'}
                        </span>
                        {item.dip && <span className="cart-item-dip-tag">Dip: {item.dip}</span>}
                      </div>

                      {item.cakeText && (
                        <div className="cart-item-text-note">Message: "{item.cakeText}"</div>
                      )}
                    </div>

                    <div className="cart-item-actions">
                      <div className="cart-qty-controls">
                        <button onClick={() => updateQuantity(item.id, -1)}>-</button>
                        <span>{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, 1)}>+</button>
                      </div>
                      <button className="cart-item-remove" onClick={() => removeFromCart(item.id, item.name)}>Remove</button>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>

          {cart.length > 0 && (
            <div className="cart-drawer-footer">
              <div className="cart-summary-block">
                <div className="summary-row">
                  <span>Items Subtotal:</span>
                  <span>₹{cartSubtotal}</span>
                </div>
                <div className="summary-row">
                  <span>Delivery ({selectedShipping.area}):</span>
                  <span>₹{shippingFee}</span>
                </div>
                <div className="summary-row grand-total">
                  <span>Grand Total:</span>
                  <span className="cart-total-price">₹{cartGrandTotal}</span>
                </div>
              </div>

              <p className="cart-checkout-note">
                Tap button below to copy receipt &amp; open Instagram DM. Paste to place order!
              </p>
              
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
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4zM3 6h18M16 10a4 4 0 01-8 0"/></svg>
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
