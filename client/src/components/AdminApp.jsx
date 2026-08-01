import React, { useState, useEffect, useMemo, useRef } from 'react';
import { saveMenuToFirestore, isFirebaseConfigured } from '../firebase';
import './AdminApp.css';

// Reusable Drag & Drop + File Upload Image Uploader Component
function ImageDropzone({ value, onChange, label = 'Image' }) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const processFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file (PNG, JPG, WEBP, GIF, etc.)');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      onChange(e.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  return (
    <div className="admin-input-group">
      <label>{label}:</label>
      <div
        className={`admin-image-dropzone ${isDragging ? 'dragging' : ''} ${value ? 'has-image' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          type="file"
          ref={fileInputRef}
          accept="image/*"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />

        {value ? (
          <div className="dropzone-preview-container">
            <img src={value} alt="Uploaded preview" className="dropzone-preview-img" />
            <div className="dropzone-preview-overlay">
              <span>Click or Drag Image Here to Replace</span>
            </div>
          </div>
        ) : (
          <div className="dropzone-placeholder">
            <p className="dropzone-text">
              <strong>Drag &amp; Drop image here</strong> or <span className="browse-link">Browse device files</span>
            </p>
            <span className="dropzone-hint">Supports PNG, JPG, WEBP, GIF</span>
          </div>
        )}
      </div>

      <div className="admin-url-fallback-row">
        <span className="url-fallback-label">Or enter image URL:</span>
        <input
          type="text"
          className="admin-field-input"
          placeholder="https://... or /cat-cookies.png"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          onClick={(e) => e.stopPropagation()}
        />
      </div>
    </div>
  );
}

export default function AdminApp({
  initialOffers,
  initialCategories,
  initialProducts,
  initialShippingRates,
  initialFeeAddons,
  onUpdateData,
  onClose
}) {
  const [authenticated, setAuthenticated] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  
  // Navigation View Mode: 'categories' | 'category_detail' | 'shipping' | 'offers'
  const [viewMode, setViewMode] = useState('categories');
  const [selectedCategoryId, setSelectedCategoryId] = useState('');

  // Data states
  const [categories, setCategories] = useState(initialCategories || []);
  const [productsData, setProductsData] = useState(initialProducts || {});
  const [shippingRates, setShippingRates] = useState(initialShippingRates || []);
  const [offers, setOffers] = useState(initialOffers || []);
  const [feeAddons, setFeeAddons] = useState(initialFeeAddons || { egglessCakeCharge: 50 });
  
  React.useEffect(() => {
    if (initialCategories && initialCategories.length > 0) {
      setCategories(initialCategories);
    }
  }, [initialCategories]);

  React.useEffect(() => {
    if (initialProducts && Object.keys(initialProducts).length > 0) {
      setProductsData(initialProducts);
    }
  }, [initialProducts]);

  React.useEffect(() => {
    if (initialOffers && initialOffers.length > 0) {
      setOffers(initialOffers);
    }
  }, [initialOffers]);

  React.useEffect(() => {
    if (initialShippingRates && initialShippingRates.length > 0) {
      setShippingRates(initialShippingRates);
    }
  }, [initialShippingRates]);

  React.useEffect(() => {
    if (initialFeeAddons) {
      setFeeAddons(initialFeeAddons);
    }
  }, [initialFeeAddons]);

  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState('');

  // Modal States
  const [showAddCatModal, setShowAddCatModal] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [newCatImage, setNewCatImage] = useState('');

  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [newProdName, setNewProdName] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdSize, setNewProdSize] = useState('Standard');
  const [newProdDesc, setNewProdDesc] = useState('');
  const [newProdImage, setNewProdImage] = useState('');
  const [newProdEggOption, setNewProdEggOption] = useState(false);

  // Edit Category Modal
  const [editingCat, setEditingCat] = useState(null);

  // Add Special Offer Modal States
  const [showAddOfferModal, setShowAddOfferModal] = useState(false);
  const [selectedOfferProdId, setSelectedOfferProdId] = useState('');
  const [newOfferTitle, setNewOfferTitle] = useState('');
  const [newOfferBadge, setNewOfferBadge] = useState('LAUNCH OFFER');
  const [newOfferPrice, setNewOfferPrice] = useState('');
  const [newOfferOldPrice, setNewOfferOldPrice] = useState('');
  const [newOfferSize, setNewOfferSize] = useState('250g');
  const [newOfferDesc, setNewOfferDesc] = useState('');

  // Compute list of all existing products for dropdown
  const allExistingProducts = useMemo(() => {
    const list = [];
    categories.forEach((cat) => {
      const catProducts = productsData[cat.id]?.items || [];
      catProducts.forEach((prod) => {
        list.push({
          ...prod,
          catId: cat.id,
          catName: cat.name
        });
      });
    });
    return list;
  }, [categories, productsData]);

  // When selecting an existing product in Add Offer modal
  const handleSelectProductForOffer = (prodId) => {
    setSelectedOfferProdId(prodId);
    const prod = allExistingProducts.find((p) => p.id === prodId);
    if (prod) {
      setNewOfferTitle(prod.name);
      setNewOfferOldPrice(prod.prices?.[0]?.price || '');
      setNewOfferSize(prod.prices?.[0]?.size || 'Standard');
      setNewOfferDesc(prod.description || '');
      if (prod.prices?.[0]?.price) {
        const num = parseInt(prod.prices[0].price.replace(/[^0-9]/g, ''), 10);
        if (!isNaN(num) && num > 0) {
          const discount = Math.round(num * 0.9);
          setNewOfferPrice(`₹${discount}`);
        }
      }
    }
  };

  const handleCreateOffer = (e) => {
    e.preventDefault();
    if (!newOfferTitle.trim() || !newOfferPrice.trim()) return;

    const newOfferObj = {
      id: `offer-${Date.now()}`,
      productId: selectedOfferProdId || null,
      title: newOfferTitle.trim(),
      badge: newOfferBadge.trim() || 'LAUNCH OFFER',
      desc: newOfferDesc.trim(),
      oldPrice: newOfferOldPrice ? (newOfferOldPrice.startsWith('₹') ? newOfferOldPrice : `₹${newOfferOldPrice}`) : null,
      newPrice: newOfferPrice.startsWith('₹') ? newOfferPrice : `₹${newOfferPrice}`,
      size: newOfferSize.trim() || 'Standard',
      bgColor: '#fcf0f2',
      inStock: true
    };

    const updatedOffers = [...offers, newOfferObj];
    setOffers(updatedOffers);
    setShowAddOfferModal(false);
    setSelectedOfferProdId('');
    setNewOfferTitle('');
    setNewOfferBadge('LAUNCH OFFER');
    setNewOfferPrice('');
    setNewOfferOldPrice('');
    setNewOfferSize('250g');
    setNewOfferDesc('');

    handleSaveAll({
      offers: updatedOffers,
      categories,
      products: productsData,
      shippingRates,
      feeAddons,
      updatedAt: new Date().toISOString()
    });
  };

  const handleDeleteOffer = (offerId) => {
    if (window.confirm('Delete this special offer?')) {
      const updatedOffers = offers.filter((o) => o.id !== offerId);
      setOffers(updatedOffers);
      handleSaveAll({
        offers: updatedOffers,
        categories,
        products: productsData,
        shippingRates,
        feeAddons,
        updatedAt: new Date().toISOString()
      });
    }
  };

  // Passcode Login
  const handleLogin = (e) => {
    e.preventDefault();
    if (passcode === 'bake12cake' || passcode === '1234' || passcode.toLowerCase() === 'desato') {
      setAuthenticated(true);
      setErrorMsg('');
    } else {
      setErrorMsg('Incorrect Passcode. Please try again.');
    }
  };

  // Save all changes to Website & Cloud Firestore
  const handleSaveAll = async (overrideData) => {
    setSaving(true);
    setSaveStatus('Syncing to Cloud Firestore live...');

    const dataToSave = overrideData || {
      offers,
      categories,
      products: productsData,
      shippingRates,
      feeAddons,
      updatedAt: new Date().toISOString()
    };

    onUpdateData(dataToSave);

    try {
      if (isFirebaseConfigured()) {
        await saveMenuToFirestore(dataToSave);
        setSaveStatus('Synced to Cloud Firestore live!');
      } else {
        setSaveStatus('Updated live on website');
      }
    } catch (err) {
      console.error("Save error:", err);
      setSaveStatus('Saved locally on device');
    } finally {
      setSaving(false);
      setTimeout(() => setSaveStatus(''), 4000);
    }
  };

  // CATEGORY OPERATIONS
  const handleCreateCategory = (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    const catId = newCatName.toLowerCase().replace(/[^a-z0-9]/g, '');
    const newCatObj = {
      id: catId,
      name: newCatName.trim(),
      desc: newCatDesc.trim() || 'Freshly baked bakery creations',
      image: newCatImage.trim() || '/cat-cookies.png',
      color: '#ffe8ef'
    };

    const updatedCategories = [...categories, newCatObj];
    const updatedProducts = {
      ...productsData,
      [catId]: {
        title: newCatName.trim(),
        subtitle: newCatDesc.trim() || 'Handcrafted with pure butter',
        items: []
      }
    };

    setCategories(updatedCategories);
    setProductsData(updatedProducts);
    setShowAddCatModal(false);
    setNewCatName('');
    setNewCatDesc('');
    setNewCatImage('');

    handleSaveAll({
      offers,
      categories: updatedCategories,
      products: updatedProducts,
      shippingRates,
      feeAddons,
      updatedAt: new Date().toISOString()
    });
  };

  const handleUpdateCategory = (e) => {
    e.preventDefault();
    if (!editingCat) return;

    const updatedCategories = categories.map((c) =>
      c.id === editingCat.id ? editingCat : c
    );
    setCategories(updatedCategories);
    setEditingCat(null);

    handleSaveAll({
      offers,
      categories: updatedCategories,
      products: productsData,
      shippingRates,
      feeAddons,
      updatedAt: new Date().toISOString()
    });
  };

  const handleDeleteCategory = (catId, catName) => {
    if (window.confirm(`Are you sure you want to delete category "${catName}" and ALL products inside it?`)) {
      const updatedCategories = categories.filter((c) => c.id !== catId);
      const updatedProducts = { ...productsData };
      delete updatedProducts[catId];

      setCategories(updatedCategories);
      setProductsData(updatedProducts);

      if (selectedCategoryId === catId) {
        setViewMode('categories');
        setSelectedCategoryId('');
      }

      handleSaveAll({
        offers,
        categories: updatedCategories,
        products: updatedProducts,
        shippingRates,
        feeAddons,
        updatedAt: new Date().toISOString()
      });
    }
  };

  // PRODUCT OPERATIONS
  const handleCreateProduct = (e) => {
    e.preventDefault();
    if (!newProdName.trim() || !selectedCategoryId) return;

    const targetCatId = selectedCategoryId;
    const catObj = productsData[targetCatId] || { title: targetCatId, subtitle: '', items: [] };

    const newItem = {
      id: `prod-${Date.now()}`,
      name: newProdName.trim(),
      image: newProdImage.trim() || categories.find((c) => c.id === targetCatId)?.image || '/cat-cookies.png',
      description: newProdDesc.trim(),
      hasEggOption: newProdEggOption,
      inStock: true,
      prices: [
        {
          size: newProdSize.trim() || 'Standard',
          price: newProdPrice.startsWith('₹') ? newProdPrice : `₹${newProdPrice || '0'}`
        }
      ]
    };

    const updatedCatItems = [...catObj.items, newItem];
    const updatedProducts = {
      ...productsData,
      [targetCatId]: {
        ...catObj,
        items: updatedCatItems
      }
    };

    setProductsData(updatedProducts);
    setShowAddProductModal(false);
    setNewProdName('');
    setNewProdPrice('');
    setNewProdSize('Standard');
    setNewProdDesc('');
    setNewProdImage('');
    setNewProdEggOption(false);

    handleSaveAll({
      offers,
      categories,
      products: updatedProducts,
      shippingRates,
      feeAddons,
      updatedAt: new Date().toISOString()
    });
  };

  const handleToggleStock = (catId, itemIdx) => {
    const updated = { ...productsData };
    const cur = updated[catId].items[itemIdx].inStock;
    updated[catId].items[itemIdx].inStock = cur === false ? true : false;
    setProductsData(updated);
  };

  const handleDeleteProduct = (catId, itemIdx, prodName) => {
    if (window.confirm(`Delete product "${prodName}"?`)) {
      const updated = { ...productsData };
      updated[catId].items.splice(itemIdx, 1);
      setProductsData(updated);
      handleSaveAll({
        offers,
        categories,
        products: updated,
        shippingRates,
        feeAddons,
        updatedAt: new Date().toISOString()
      });
    }
  };

  const handleAddPriceTier = (catId, itemIdx) => {
    const sizeName = prompt('Enter portion size name (e.g. 250g, 500g, 1Kg):');
    if (!sizeName) return;
    const priceVal = prompt('Enter price amount (e.g. 350 or ₹350):');
    if (!priceVal) return;

    const priceStr = priceVal.startsWith('₹') ? priceVal : `₹${priceVal}`;
    const updated = { ...productsData };
    updated[catId].items[itemIdx].prices.push({ size: sizeName, price: priceStr });
    setProductsData(updated);
  };

  const handleDeletePriceTier = (catId, itemIdx, priceIdx) => {
    const updated = { ...productsData };
    if (updated[catId].items[itemIdx].prices.length <= 1) {
      alert('A product must have at least one price tier.');
      return;
    }
    updated[catId].items[itemIdx].prices.splice(priceIdx, 1);
    setProductsData(updated);
  };

  const openCategoryProducts = (catId) => {
    setSelectedCategoryId(catId);
    setViewMode('category_detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Selected Category Object
  const currentCategory = useMemo(() => {
    return categories.find((c) => c.id === selectedCategoryId) || categories[0];
  }, [categories, selectedCategoryId]);

  if (!authenticated) {
    return (
      <div className="admin-login-overlay">
        <div className="admin-login-card">
          <div className="admin-logo-badge">
            <img src="/logo.jpeg" alt="THE DESATO" />
          </div>
          <h2>THE DESATO</h2>
          <p className="admin-login-sub">Baker Management Console</p>

          <form onSubmit={handleLogin} className="admin-login-form">
            <input
              type="password"
              placeholder="Enter Passcode"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              className="admin-input"
              autoFocus
            />
            {errorMsg && <div className="admin-error">{errorMsg}</div>}
            <button type="submit" className="admin-btn-primary">
              Unlock Baker Portal
            </button>
          </form>

          <button className="admin-close-btn" onClick={onClose}>
            &larr; Return to Customer Website
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-app">
      {/* ===== HEADER ===== */}
      <header className="admin-header">
        <div className="admin-header-brand" onClick={() => setViewMode('categories')} style={{ cursor: 'pointer' }}>
          <img src="/logo.jpeg" alt="Logo" className="admin-header-logo" />
          <div>
            <h3>THE DESATO BAKER PORTAL</h3>
            <span>Live Catalog &amp; Inventory Management</span>
          </div>
        </div>

        <div className="admin-header-actions">
          <button className="admin-save-top-btn" onClick={() => handleSaveAll()} disabled={saving}>
            {saving ? 'Syncing...' : 'Save to Live Site'}
          </button>
          <button className="admin-exit-btn" onClick={onClose} title="Close Admin">✕</button>
        </div>
      </header>

      {/* ===== STATUS TOAST BAR ===== */}
      {saveStatus && <div className="admin-status-toast">{saveStatus}</div>}

      {/* ===== TOP NAV SECTION SWITCHER ===== */}
      <nav className="admin-section-nav">
        <button
          className={`admin-section-tab ${viewMode === 'categories' || viewMode === 'category_detail' ? 'active' : ''}`}
          onClick={() => setViewMode('categories')}
        >
          Categories &amp; Products
        </button>
        <button
          className={`admin-section-tab ${viewMode === 'shipping' ? 'active' : ''}`}
          onClick={() => setViewMode('shipping')}
        >
          Shipping Rates
        </button>
        <button
          className={`admin-section-tab ${viewMode === 'offers' ? 'active' : ''}`}
          onClick={() => setViewMode('offers')}
        >
          Special Offers
        </button>
      </nav>

      {/* ===== MAIN BODY CONTENT ===== */}
      <main className="admin-body-container">
        
        {/* ========================================================================= */}
        {/* LEVEL 1: LIST OF AVAILABLE CATEGORIES VIEW */}
        {/* ========================================================================= */}
        {viewMode === 'categories' && (
          <div className="admin-view-block">
            <div className="admin-view-header">
              <div>
                <h2>Available Bakery Categories ({categories.length})</h2>
                <p className="admin-view-sub">Select any category to view and edit its products, or add a new category.</p>
              </div>
              <button className="admin-cta-btn" onClick={() => setShowAddCatModal(true)}>
                + Add Category
              </button>
            </div>

            <div className="admin-categories-grid">
              {categories.map((cat) => {
                const prodCount = productsData[cat.id]?.items?.length || 0;
                const initialLetter = cat.name[0];
                return (
                  <div key={cat.id} className="admin-cat-card">
                    <div className="admin-cat-card-media">
                      {cat.image ? (
                        <img src={cat.image} alt={cat.name} className="admin-cat-card-img" />
                      ) : (
                        <div className="admin-cat-card-letter">{initialLetter}</div>
                      )}
                      <span className="admin-cat-count-badge">{prodCount} Products</span>
                    </div>

                    <div className="admin-cat-card-body">
                      <h3 className="admin-cat-card-title">{cat.name}</h3>
                      <p className="admin-cat-card-desc">{cat.desc}</p>

                      <div className="admin-cat-card-actions">
                        <button
                          className="admin-cat-open-btn"
                          onClick={() => openCategoryProducts(cat.id)}
                        >
                          View Products &rarr;
                        </button>
                        <div className="admin-cat-icon-btns">
                          <button
                            className="admin-mini-btn"
                            title="Edit Category Info"
                            onClick={() => setEditingCat({ ...cat })}
                          >
                            Edit
                          </button>
                          <button
                            className="admin-mini-btn danger"
                            title="Delete Category"
                            onClick={() => handleDeleteCategory(cat.id, cat.name)}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* LEVEL 2: DEDICATED CATEGORY PRODUCTS VIEW */}
        {/* ========================================================================= */}
        {viewMode === 'category_detail' && (
          <div className="admin-view-block">
            {/* Breadcrumb back button */}
            <div className="admin-breadcrumb-bar">
              <button className="admin-back-btn" onClick={() => setViewMode('categories')}>
                &larr; Back to All Categories
              </button>
            </div>

            {/* Header with category info & Add Product CTA */}
            <div className="admin-view-header">
              <div className="admin-cat-detail-header-info">
                {currentCategory?.image && (
                  <img src={currentCategory.image} alt={currentCategory.name} className="admin-cat-detail-thumb" />
                )}
                <div>
                  <h2>{currentCategory?.name || 'Category Items'} ({productsData[selectedCategoryId]?.items?.length || 0} Products)</h2>
                  <p className="admin-view-sub">{currentCategory?.desc}</p>
                </div>
              </div>

              <button className="admin-cta-btn" onClick={() => setShowAddProductModal(true)}>
                + Add New Product
              </button>
            </div>

            {/* Quick Category Switcher Pills */}
            <div className="admin-cat-switcher-row">
              {categories.map((c) => (
                <button
                  key={c.id}
                  className={`admin-cat-switch-pill ${selectedCategoryId === c.id ? 'active' : ''}`}
                  onClick={() => openCategoryProducts(c.id)}
                >
                  {c.name}
                </button>
              ))}
            </div>

            {/* Products List Grid inside Selected Category */}
            {(!productsData[selectedCategoryId]?.items || productsData[selectedCategoryId].items.length === 0) ? (
              <div className="admin-empty-products-box">
                <p>No products exist in "{currentCategory?.name}" yet.</p>
                <button className="admin-cta-btn" onClick={() => setShowAddProductModal(true)}>
                  + Add First Product
                </button>
              </div>
            ) : (
              <div className="admin-products-list-grid">
                {productsData[selectedCategoryId].items.map((item, itemIdx) => (
                  <div key={item.id || itemIdx} className={`admin-prod-card ${item.inStock === false ? 'out-of-stock' : ''}`}>
                    <div className="admin-prod-card-header">
                      <div className="admin-prod-media-box">
                        <img src={item.image || currentCategory?.image || '/cat-cookies.png'} alt={item.name} className="admin-prod-thumb" />
                      </div>

                      <div className="admin-prod-title-group">
                        <input
                          type="text"
                          className="admin-prod-name-input"
                          value={item.name}
                          placeholder="Product Name"
                          onChange={(e) => {
                            const updated = { ...productsData };
                            updated[selectedCategoryId].items[itemIdx].name = e.target.value;
                            setProductsData(updated);
                          }}
                        />
                        <span className="admin-prod-id-tag">ID: {item.id}</span>
                      </div>

                      <button
                        className={`admin-stock-toggle-badge ${item.inStock !== false ? 'instock' : 'outstock'}`}
                        onClick={() => handleToggleStock(selectedCategoryId, itemIdx)}
                      >
                        {item.inStock !== false ? 'IN STOCK' : 'SOLD OUT'}
                      </button>
                    </div>

                    <div className="admin-prod-card-body">
                      {/* Image Dropzone & Device Upload */}
                      <ImageDropzone
                        label="Product Image (Drag & Drop or Device Upload)"
                        value={item.image || ''}
                        onChange={(newImg) => {
                          const updated = { ...productsData };
                          updated[selectedCategoryId].items[itemIdx].image = newImg;
                          setProductsData(updated);
                        }}
                      />

                      <div className="admin-input-group">
                        <label>Flavor Notes / Description:</label>
                        <input
                          type="text"
                          className="admin-field-input"
                          placeholder="Short description..."
                          value={item.description || ''}
                          onChange={(e) => {
                            const updated = { ...productsData };
                            updated[selectedCategoryId].items[itemIdx].description = e.target.value;
                            setProductsData(updated);
                          }}
                        />
                      </div>

                      <div className="admin-input-group-checkbox">
                        <label className="admin-checkbox-label">
                          <input
                            type="checkbox"
                            checked={item.hasEggOption || false}
                            onChange={(e) => {
                              const updated = { ...productsData };
                              updated[selectedCategoryId].items[itemIdx].hasEggOption = e.target.checked;
                              setProductsData(updated);
                            }}
                          />
                          <span>Offer Egg &amp; Eggless Choice</span>
                        </label>
                      </div>

                      {/* Portion Sizes & Prices Editor */}
                      <div className="admin-prices-editor-box">
                        <div className="admin-prices-box-header">
                          <label>Portion Sizes &amp; Prices:</label>
                          <button
                            className="admin-add-tier-btn"
                            onClick={() => handleAddPriceTier(selectedCategoryId, itemIdx)}
                          >
                            + Add Size Tier
                          </button>
                        </div>

                        <div className="admin-prices-grid">
                          {item.prices.map((p, priceIdx) => (
                            <div key={priceIdx} className="admin-price-row">
                              <input
                                type="text"
                                className="admin-size-input"
                                value={p.size}
                                placeholder="Size (e.g. 250g)"
                                onChange={(e) => {
                                  const updated = { ...productsData };
                                  updated[selectedCategoryId].items[itemIdx].prices[priceIdx].size = e.target.value;
                                  setProductsData(updated);
                                }}
                              />
                              <input
                                type="text"
                                className="admin-price-input"
                                value={p.price}
                                placeholder="Price (e.g. ₹350)"
                                onChange={(e) => {
                                  const updated = { ...productsData };
                                  updated[selectedCategoryId].items[itemIdx].prices[priceIdx].price = e.target.value;
                                  setProductsData(updated);
                                }}
                              />
                              <button
                                className="admin-del-price-btn"
                                title="Remove size tier"
                                onClick={() => handleDeletePriceTier(selectedCategoryId, itemIdx, priceIdx)}
                              >
                                ✕
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="admin-prod-card-footer">
                      <button
                        className="admin-delete-prod-btn"
                        onClick={() => handleDeleteProduct(selectedCategoryId, itemIdx, item.name)}
                      >
                        Delete Product
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* SHIPPING RATES VIEW */}
        {/* ========================================================================= */}
        {viewMode === 'shipping' && (
          <div className="admin-view-block">
            <div className="admin-view-header">
              <div>
                <h2>Delivery &amp; Shipping Rates</h2>
                <p className="admin-view-sub">Update delivery charges for different customer regions.</p>
              </div>
            </div>

            <div className="admin-shipping-grid">
              {shippingRates.map((s, idx) => (
                <div key={s.id} className="admin-shipping-card">
                  <h3>{s.area}</h3>
                  <p className="admin-shipping-note">{s.note}</p>
                  <div className="admin-shipping-field">
                    <label>Shipping Fee (₹):</label>
                    <input
                      type="number"
                      className="admin-num-input"
                      value={s.price}
                      onChange={(e) => {
                        const updated = [...shippingRates];
                        const val = parseInt(e.target.value, 10);
                        updated[idx].price = isNaN(val) ? 0 : val;
                        updated[idx].priceString = `₹${isNaN(val) ? 0 : val}`;
                        setShippingRates(updated);
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="admin-shipping-card" style={{ marginTop: '1.5rem' }}>
              <h3>Eggless Extra Charge</h3>
              <p className="admin-shipping-note">Additional fee added for eggless cake options.</p>
              <div className="admin-shipping-field">
                <label>Eggless Charge (₹):</label>
                <input
                  type="number"
                  className="admin-num-input"
                  value={feeAddons.egglessCakeCharge || 50}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    setFeeAddons({ ...feeAddons, egglessCakeCharge: isNaN(val) ? 0 : val });
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* OFFERS VIEW */}
        {/* ========================================================================= */}
        {viewMode === 'offers' && (
          <div className="admin-view-block">
            <div className="admin-view-header">
              <div>
                <h2>Special Launch Offers ({offers.length})</h2>
                <p className="admin-view-sub">Select existing products to create special promotional deals featured on homepage.</p>
              </div>
              <button className="admin-cta-btn" onClick={() => setShowAddOfferModal(true)}>
                + Create Special Offer
              </button>
            </div>

            {offers.length === 0 ? (
              <div className="admin-empty-products-box">
                <p>No special offers currently active.</p>
                <button className="admin-cta-btn" onClick={() => setShowAddOfferModal(true)}>
                  + Create First Offer
                </button>
              </div>
            ) : (
              <div className="admin-offers-grid">
                {offers.map((offer, idx) => (
                  <div key={offer.id || idx} className={`admin-offer-edit-card ${offer.inStock === false ? 'out-of-stock' : ''}`}>
                    <div className="admin-offer-card-top-bar">
                      <span className="admin-offer-idx-tag">Offer #{idx + 1}</span>
                      <button
                        className={`admin-stock-toggle-badge ${offer.inStock !== false ? 'instock' : 'outstock'}`}
                        onClick={() => {
                          const updated = [...offers];
                          updated[idx].inStock = offer.inStock === false ? true : false;
                          setOffers(updated);
                        }}
                      >
                        {offer.inStock !== false ? 'IN STOCK' : 'SOLD OUT'}
                      </button>
                    </div>

                    <div className="admin-input-group">
                      <label>Link Existing Bakery Product:</label>
                      <select
                        className="admin-field-input"
                        value={offer.productId || ''}
                        onChange={(e) => {
                          const pId = e.target.value;
                          const selectedProd = allExistingProducts.find((p) => p.id === pId);
                          const updated = [...offers];
                          updated[idx].productId = pId || null;
                          if (selectedProd) {
                            updated[idx].title = selectedProd.name;
                            updated[idx].oldPrice = selectedProd.prices?.[0]?.price || updated[idx].oldPrice;
                            updated[idx].size = selectedProd.prices?.[0]?.size || updated[idx].size;
                            updated[idx].desc = selectedProd.description || updated[idx].desc;
                          }
                          setOffers(updated);
                        }}
                      >
                        <option value="">-- Custom / Unlinked Offer --</option>
                        {allExistingProducts.map((prod) => (
                          <option key={prod.id} value={prod.id}>
                            [{prod.catName}] {prod.name} ({prod.prices?.[0]?.price || 'N/A'})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="admin-input-group">
                      <label>Offer Display Title *</label>
                      <input
                        type="text"
                        className="admin-field-input"
                        value={offer.title}
                        onChange={(e) => {
                          const updated = [...offers];
                          updated[idx].title = e.target.value;
                          setOffers(updated);
                        }}
                      />
                    </div>

                    <div className="admin-form-row">
                      <div className="admin-input-group">
                        <label>Badge Tag *</label>
                        <input
                          type="text"
                          className="admin-field-input"
                          value={offer.badge}
                          placeholder="e.g. LAUNCH OFFER"
                          onChange={(e) => {
                            const updated = [...offers];
                            updated[idx].badge = e.target.value;
                            setOffers(updated);
                          }}
                        />
                      </div>

                      <div className="admin-input-group">
                        <label>Portion Size</label>
                        <input
                          type="text"
                          className="admin-field-input"
                          value={offer.size || ''}
                          placeholder="e.g. 250g"
                          onChange={(e) => {
                            const updated = [...offers];
                            updated[idx].size = e.target.value;
                            setOffers(updated);
                          }}
                        />
                      </div>
                    </div>

                    <div className="admin-form-row">
                      <div className="admin-input-group">
                        <label>Original Price (₹)</label>
                        <input
                          type="text"
                          className="admin-field-input"
                          value={offer.oldPrice || ''}
                          placeholder="e.g. ₹399"
                          onChange={(e) => {
                            const updated = [...offers];
                            updated[idx].oldPrice = e.target.value;
                            setOffers(updated);
                          }}
                        />
                      </div>

                      <div className="admin-input-group">
                        <label>New Offer Price (₹) *</label>
                        <input
                          type="text"
                          className="admin-field-input"
                          value={offer.newPrice}
                          placeholder="e.g. ₹320"
                          onChange={(e) => {
                            const updated = [...offers];
                            updated[idx].newPrice = e.target.value;
                            setOffers(updated);
                          }}
                        />
                      </div>
                    </div>

                    <div className="admin-input-group">
                      <label>Offer Description:</label>
                      <input
                        type="text"
                        className="admin-field-input"
                        value={offer.desc || ''}
                        onChange={(e) => {
                          const updated = [...offers];
                          updated[idx].desc = e.target.value;
                          setOffers(updated);
                        }}
                      />
                    </div>

                    <div className="admin-prod-card-footer">
                      <button
                        className="admin-delete-prod-btn"
                        onClick={() => handleDeleteOffer(offer.id)}
                      >
                        Delete Offer
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* ===== MODAL: ADD CATEGORY ===== */}
      {showAddCatModal && (
        <div className="admin-modal-overlay" onClick={() => setShowAddCatModal(false)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>Add New Category 📁</h3>
              <button className="admin-modal-close" onClick={() => setShowAddCatModal(false)}>✕</button>
            </div>
            <form onSubmit={handleCreateCategory} className="admin-modal-body">
              <div className="admin-input-group">
                <label>Category Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Macarons or Tart Slabs"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="admin-field-input"
                  required
                />
              </div>

              <div className="admin-input-group">
                <label>Description</label>
                <input
                  type="text"
                  placeholder="e.g. Freshly baked gourmet tarts"
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  className="admin-field-input"
                />
              </div>

              <ImageDropzone
                label="Category Cover Image"
                value={newCatImage}
                onChange={(newImg) => setNewCatImage(newImg)}
              />

              <div className="admin-modal-footer">
                <button type="button" className="admin-cancel-btn" onClick={() => setShowAddCatModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="admin-submit-btn">
                  Create Category &amp; Save Live
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===== MODAL: EDIT CATEGORY ===== */}
      {editingCat && (
        <div className="admin-modal-overlay" onClick={() => setEditingCat(null)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>Edit Category Info ✏️</h3>
              <button className="admin-modal-close" onClick={() => setEditingCat(null)}>✕</button>
            </div>
            <form onSubmit={handleUpdateCategory} className="admin-modal-body">
              <div className="admin-input-group">
                <label>Category Name</label>
                <input
                  type="text"
                  value={editingCat.name}
                  onChange={(e) => setEditingCat({ ...editingCat, name: e.target.value })}
                  className="admin-field-input"
                  required
                />
              </div>

              <div className="admin-input-group">
                <label>Description</label>
                <input
                  type="text"
                  value={editingCat.desc || ''}
                  onChange={(e) => setEditingCat({ ...editingCat, desc: e.target.value })}
                  className="admin-field-input"
                />
              </div>

              <ImageDropzone
                label="Category Cover Image"
                value={editingCat.image || ''}
                onChange={(newImg) => setEditingCat({ ...editingCat, image: newImg })}
              />

              <div className="admin-modal-footer">
                <button type="button" className="admin-cancel-btn" onClick={() => setEditingCat(null)}>
                  Cancel
                </button>
                <button type="submit" className="admin-submit-btn">
                  Update Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===== MODAL: ADD PRODUCT ===== */}
      {showAddProductModal && (
        <div className="admin-modal-overlay" onClick={() => setShowAddProductModal(false)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>Add Product to "{currentCategory?.name}" 🧁</h3>
              <button className="admin-modal-close" onClick={() => setShowAddProductModal(false)}>✕</button>
            </div>
            <form onSubmit={handleCreateProduct} className="admin-modal-body">
              <div className="admin-input-group">
                <label>Product Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Belgian Dark Chocolate Cookie"
                  value={newProdName}
                  onChange={(e) => setNewProdName(e.target.value)}
                  className="admin-field-input"
                  required
                />
              </div>

              <div className="admin-form-row">
                <div className="admin-input-group">
                  <label>Portion Size</label>
                  <input
                    type="text"
                    placeholder="e.g. 250g"
                    value={newProdSize}
                    onChange={(e) => setNewProdSize(e.target.value)}
                    className="admin-field-input"
                  />
                </div>

                <div className="admin-input-group">
                  <label>Price (₹) *</label>
                  <input
                    type="text"
                    placeholder="e.g. 350"
                    value={newProdPrice}
                    onChange={(e) => setNewProdPrice(e.target.value)}
                    className="admin-field-input"
                    required
                  />
                </div>
              </div>

              <div className="admin-input-group">
                <label>Flavor Description</label>
                <input
                  type="text"
                  placeholder="e.g. Made with pure dark Belgian chocolate"
                  value={newProdDesc}
                  onChange={(e) => setNewProdDesc(e.target.value)}
                  className="admin-field-input"
                />
              </div>

              <ImageDropzone
                label="Product Image"
                value={newProdImage}
                onChange={(newImg) => setNewProdImage(newImg)}
              />

              <div className="admin-input-group-checkbox">
                <label className="admin-checkbox-label">
                  <input
                    type="checkbox"
                    checked={newProdEggOption}
                    onChange={(e) => setNewProdEggOption(e.target.checked)}
                  />
                  <span>Offer Egg &amp; Eggless Preparation Choice</span>
                </label>
              </div>

              <div className="admin-modal-footer">
                <button type="button" className="admin-cancel-btn" onClick={() => setShowAddProductModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="admin-submit-btn">
                  Add Product &amp; Save Live
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===== MODAL: ADD SPECIAL OFFER ===== */}
      {showAddOfferModal && (
        <div className="admin-modal-overlay" onClick={() => setShowAddOfferModal(false)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>Create Special Offer 🔥</h3>
              <button className="admin-modal-close" onClick={() => setShowAddOfferModal(false)}>✕</button>
            </div>
            <form onSubmit={handleCreateOffer} className="admin-modal-body">
              <div className="admin-input-group">
                <label>1. Select Existing Bakery Product *</label>
                <select
                  className="admin-field-input"
                  value={selectedOfferProdId}
                  onChange={(e) => handleSelectProductForOffer(e.target.value)}
                >
                  <option value="">-- Choose Product from Catalog --</option>
                  {allExistingProducts.map((prod) => (
                    <option key={prod.id} value={prod.id}>
                      [{prod.catName}] {prod.name} (Reg: {prod.prices?.[0]?.price || 'N/A'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="admin-input-group">
                <label>Offer Display Title *</label>
                <input
                  type="text"
                  placeholder="e.g. Assorted Scoopable Cookie Box"
                  value={newOfferTitle}
                  onChange={(e) => setNewOfferTitle(e.target.value)}
                  className="admin-field-input"
                  required
                />
              </div>

              <div className="admin-form-row">
                <div className="admin-input-group">
                  <label>Badge Tag *</label>
                  <input
                    type="text"
                    placeholder="e.g. LAUNCH OFFER or 20% OFF"
                    value={newOfferBadge}
                    onChange={(e) => setNewOfferBadge(e.target.value)}
                    className="admin-field-input"
                    required
                  />
                </div>

                <div className="admin-input-group">
                  <label>Portion Size</label>
                  <input
                    type="text"
                    placeholder="e.g. 250g or Box of 6"
                    value={newOfferSize}
                    onChange={(e) => setNewOfferSize(e.target.value)}
                    className="admin-field-input"
                  />
                </div>
              </div>

              <div className="admin-form-row">
                <div className="admin-input-group">
                  <label>Regular Price (₹)</label>
                  <input
                    type="text"
                    placeholder="e.g. ₹399"
                    value={newOfferOldPrice}
                    onChange={(e) => setNewOfferOldPrice(e.target.value)}
                    className="admin-field-input"
                  />
                </div>

                <div className="admin-input-group">
                  <label>Discounted Offer Price (₹) *</label>
                  <input
                    type="text"
                    placeholder="e.g. ₹360"
                    value={newOfferPrice}
                    onChange={(e) => setNewOfferPrice(e.target.value)}
                    className="admin-field-input"
                    required
                  />
                </div>
              </div>

              <div className="admin-input-group">
                <label>Description / Flavor Details</label>
                <input
                  type="text"
                  placeholder="e.g. Includes Belgian, Double Choco, and Nutella flavors"
                  value={newOfferDesc}
                  onChange={(e) => setNewOfferDesc(e.target.value)}
                  className="admin-field-input"
                />
              </div>

              <div className="admin-modal-footer">
                <button type="button" className="admin-cancel-btn" onClick={() => setShowAddOfferModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="admin-submit-btn">
                  Publish Special Offer Live
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
