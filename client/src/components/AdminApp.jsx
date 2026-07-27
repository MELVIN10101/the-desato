import React, { useState } from 'react';
import { saveMenuToFirestore, isFirebaseConfigured } from '../firebase';
import './AdminApp.css';

export default function AdminApp({ initialOffers, initialCategories, initialProducts, onUpdateData, onClose }) {
  const [authenticated, setAuthenticated] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  
  const [activeTab, setActiveTab] = useState('products'); // 'products', 'offers', 'categories', 'settings'
  const [offers, setOffers] = useState(initialOffers);
  const [categories, setCategories] = useState(initialCategories);
  const [productsData, setProductsData] = useState(initialProducts);
  const [selectedCategory, setSelectedCategory] = useState('cookies');
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState('');

  // Unlock Admin
  const handleLogin = (e) => {
    e.preventDefault();
    if (passcode === '1234' || passcode.toLowerCase() === 'desato') {
      setAuthenticated(true);
      setErrorMsg('');
    } else {
      setErrorMsg('Incorrect Passcode. Try 1234');
    }
  };

  // Update product item price
  const handlePriceChange = (catId, itemIdx, priceIdx, newPrice) => {
    const updated = { ...productsData };
    updated[catId].items[itemIdx].prices[priceIdx].price = newPrice;
    setProductsData(updated);
  };

  // Add new item to category
  const handleAddItem = (catId) => {
    const itemName = prompt('Enter new item name:');
    if (!itemName) return;
    const itemPrice = prompt('Enter price (e.g. ₹250):');
    if (!itemPrice) return;

    const updated = { ...productsData };
    updated[catId].items.push({
      name: itemName,
      prices: [{ size: 'Standard', price: itemPrice }]
    });
    setProductsData(updated);
  };

  // Delete item from category
  const handleDeleteItem = (catId, itemIdx) => {
    if (window.confirm('Delete this item?')) {
      const updated = { ...productsData };
      updated[catId].items.splice(itemIdx, 1);
      setProductsData(updated);
    }
  };

  // Save all changes to Website & Cloud Firestore
  const handleSaveAll = async () => {
    setSaving(true);
    setSaveStatus('Saving changes...');

    // Update local state in customer site immediately
    onUpdateData({
      offers,
      categories,
      products: productsData
    });

    try {
      if (isFirebaseConfigured()) {
        await saveMenuToFirestore({
          offers,
          categories,
          products: productsData,
          updatedAt: new Date().toISOString()
        });
        setSaveStatus('✅ Synced to Cloud Firestore live!');
      } else {
        setSaveStatus('✅ Updated live on website!');
      }
    } catch (err) {
      setSaveStatus('⚠️ Saved locally. Configure Firebase for cloud sync.');
    } finally {
      setSaving(false);
      setTimeout(() => setSaveStatus(''), 4000);
    }
  };

  if (!authenticated) {
    return (
      <div className="admin-login-overlay">
        <div className="admin-login-card">
          <div className="admin-logo-badge">
            <img src="/logo.jpeg" alt="THE DESATO" />
          </div>
          <h2>THE DESATO</h2>
          <p className="admin-login-sub">Owner Mobile Admin Portal</p>

          <form onSubmit={handleLogin} className="admin-login-form">
            <input
              type="password"
              placeholder="Enter Passcode (Default: 1234)"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              className="admin-input"
              autoFocus
            />
            {errorMsg && <div className="admin-error">{errorMsg}</div>}
            <button type="submit" className="admin-btn-primary">
              Unlock Admin Portal
            </button>
          </form>

          <button className="admin-close-btn" onClick={onClose}>
            ← Back to Customer Website
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-app">
      {/* Mobile Top Header */}
      <div className="admin-header">
        <div className="admin-header-title">
          <img src="/logo.jpeg" alt="Logo" className="admin-header-logo" />
          <div>
            <h3>THE DESATO</h3>
            <span>Mobile Admin Manager</span>
          </div>
        </div>
        <div className="admin-header-actions">
          <button className="admin-save-top-btn" onClick={handleSaveAll} disabled={saving}>
            {saving ? 'Saving...' : '💾 Save Live'}
          </button>
          <button className="admin-exit-btn" onClick={onClose}>✕</button>
        </div>
      </div>

      {saveStatus && <div className="admin-status-toast">{saveStatus}</div>}

      {/* Main Content Body */}
      <div className="admin-body">
        {/* TAB 1: PRODUCTS MANAGER */}
        {activeTab === 'products' && (
          <div className="admin-section">
            <div className="cat-selector-scroll">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  className={`admin-cat-pill ${selectedCategory === cat.id ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat.id)}
                >
                  <span>{cat.emoji}</span>
                  <span>{cat.name}</span>
                </button>
              ))}
            </div>

            <div className="admin-items-header">
              <h4>{productsData[selectedCategory]?.title || selectedCategory}</h4>
              <button className="admin-add-item-btn" onClick={() => handleAddItem(selectedCategory)}>
                + Add Item
              </button>
            </div>

            <div className="admin-items-list">
              {productsData[selectedCategory]?.items.map((item, idx) => (
                <div key={idx} className="admin-item-card">
                  <div className="admin-item-top">
                    <input
                      type="text"
                      className="admin-item-name-input"
                      value={item.name}
                      onChange={(e) => {
                        const updated = { ...productsData };
                        updated[selectedCategory].items[idx].name = e.target.value;
                        setProductsData(updated);
                      }}
                    />
                    <button className="admin-del-btn" onClick={() => handleDeleteItem(selectedCategory, idx)}>
                      🗑️
                    </button>
                  </div>

                  <div className="admin-prices-edit">
                    {item.prices.map((p, pIdx) => (
                      <div key={pIdx} className="admin-price-row">
                        <span className="admin-size-tag">{p.size}</span>
                        <input
                          type="text"
                          className="admin-price-input"
                          value={p.price}
                          onChange={(e) => handlePriceChange(selectedCategory, idx, pIdx, e.target.value)}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: SPECIAL OFFERS MANAGER */}
        {activeTab === 'offers' && (
          <div className="admin-section">
            <h4>Manage Special Offers</h4>
            <div className="admin-offers-list">
              {offers.map((offer, idx) => (
                <div key={offer.id} className="admin-offer-card">
                  <div className="admin-offer-header">
                    <span>{offer.emoji}</span>
                    <input
                      type="text"
                      className="admin-offer-title-input"
                      value={offer.title}
                      onChange={(e) => {
                        const updated = [...offers];
                        updated[idx].title = e.target.value;
                        setOffers(updated);
                      }}
                    />
                  </div>

                  <div className="admin-form-group">
                    <label>Badge Tag:</label>
                    <input
                      type="text"
                      value={offer.badge}
                      onChange={(e) => {
                        const updated = [...offers];
                        updated[idx].badge = e.target.value;
                        setOffers(updated);
                      }}
                    />
                  </div>

                  <div className="admin-form-group">
                    <label>Offer Price:</label>
                    <input
                      type="text"
                      value={offer.newPrice}
                      onChange={(e) => {
                        const updated = [...offers];
                        updated[idx].newPrice = e.target.value;
                        setOffers(updated);
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: CATEGORIES MANAGER */}
        {activeTab === 'categories' && (
          <div className="admin-section">
            <h4>Category Listing</h4>
            <div className="admin-categories-list">
              {categories.map((cat, idx) => (
                <div key={cat.id} className="admin-cat-card">
                  <input
                    type="text"
                    style={{ width: '40px', fontSize: '1.4rem' }}
                    value={cat.emoji}
                    onChange={(e) => {
                      const updated = [...categories];
                      updated[idx].emoji = e.target.value;
                      setCategories(updated);
                    }}
                  />
                  <input
                    type="text"
                    value={cat.name}
                    onChange={(e) => {
                      const updated = [...categories];
                      updated[idx].name = e.target.value;
                      setCategories(updated);
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: SETTINGS & INSTALL PWA */}
        {activeTab === 'settings' && (
          <div className="admin-section">
            <div className="admin-card-box">
              <h3>📱 Install to iPhone / Android</h3>
              <p>To use this as a standalone Mobile App:</p>
              <ol className="admin-pwa-steps">
                <li>Open <code>your-site.vercel.app/admin</code> in Safari / Chrome on your phone.</li>
                <li>Tap <strong>Share</strong> or <strong>Options menu</strong>.</li>
                <li>Select <strong>"Add to Home Screen"</strong>.</li>
              </ol>
            </div>

            <div className="admin-card-box">
              <h3>🔥 Firebase Cloud Sync</h3>
              <p>Status: {isFirebaseConfigured() ? '✅ Firebase Connected' : '⚠️ Local Mode (Add VITE_FIREBASE_API_KEY to Vercel env for cloud sync)'}</p>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <div className="admin-bottom-nav">
        <button
          className={`admin-nav-item ${activeTab === 'products' ? 'active' : ''}`}
          onClick={() => setActiveTab('products')}
        >
          <span>📦</span>
          <span>Products</span>
        </button>
        <button
          className={`admin-nav-item ${activeTab === 'offers' ? 'active' : ''}`}
          onClick={() => setActiveTab('offers')}
        >
          <span>🔥</span>
          <span>Offers</span>
        </button>
        <button
          className={`admin-nav-item ${activeTab === 'categories' ? 'active' : ''}`}
          onClick={() => setActiveTab('categories')}
        >
          <span>🏷️</span>
          <span>Categories</span>
        </button>
        <button
          className={`admin-nav-item ${activeTab === 'settings' ? 'active' : ''}`}
          onClick={() => setActiveTab('settings')}
        >
          <span>⚙️</span>
          <span>Mobile App</span>
        </button>
      </div>
    </div>
  );
}
