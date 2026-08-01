import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  doc, 
  onSnapshot, 
  setDoc
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyDXUopLjfu0bKBQcSLuwGXubwr-F_H0-ks",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "the-desato.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "the-desato",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "the-desato.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "916575148386",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:916575148386:web:d4452f3cde0f61e657343b",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-RK57NJFEK3"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

export const isFirebaseConfigured = () => {
  return true;
};

// Default seed data (if the database doc doesn't exist)
export const getInitialSeedData = () => {
  return {
    shippingRates: [
      { id: 'chennai', area: 'Within Chennai', price: 80, priceString: '₹80', note: 'Self Pick-up / Porter / Fast Courier', icon: 'LOCAL' },
      { id: 'tn', area: 'Out of Chennai (Tamil Nadu)', price: 100, priceString: '₹100', note: 'Fast Courier Shipping', icon: 'REGIONAL' },
      { id: 'india', area: 'Rest of India', price: 120, priceString: '₹120', note: 'Express Interstate Shipping', icon: 'NATIONAL' },
    ],
    feeAddons: {
      egglessCakeCharge: 50,
      customDesignMin: 50,
      customDesignMax: 100
    },
    offers: [
      {
        id: 'offer-1',
        title: 'Assorted Scoopable Cookie Box',
        badge: 'LAUNCH OFFER',
        desc: 'Belgian, Double Choco, Triple Choco, Belgian Chocolate, Nutella — all in one box!',
        oldPrice: '₹399',
        newPrice: '₹360',
        size: '250g',
        bgColor: '#fcf0f2',
        inStock: true
      },
      {
        id: 'offer-2',
        title: 'Brownie Bites + Nutella Dip',
        badge: 'FAN FAVOURITE',
        desc: 'Fudgy pure-butter brownie bites served with rich Nutella dip (20g dip).',
        oldPrice: null,
        newPrice: '₹150',
        size: '120g',
        bgColor: '#f7ede6',
        hasEggOption: true,
        inStock: true
      },
      {
        id: 'offer-3',
        title: 'Bento Cake (300g)',
        badge: 'TRENDING',
        desc: 'Cute 100% scratch-made mini cakes in 15+ irresistible flavours!',
        oldPrice: null,
        newPrice: '₹350',
        size: '300g',
        bgColor: '#f2ecf5',
        inStock: true
      }
    ],
    categories: [
      { id: 'cookies', name: 'Scoopable Cookies', image: '/cat-cookies.png', color: '#ffe8ef', desc: 'Freshly baked, soft scoopable goodness' },
      { id: 'bites', name: 'Brownie Bites', image: '/cat-bites.png', color: '#f5e6d3', desc: 'Fudgy bites served with rich Nutella dip' },
      { id: 'brookies', name: 'Brookies + Dip', image: '/cat-brookies.png', color: '#e8ffe8', desc: 'Half brownie, half cookie with gourmet dip' },
      { id: 'brownies', name: 'Brownie Slabs', image: '/cat-brownies.png', color: '#f5e6d3', desc: 'Rich, fudgy, pure butter brownies' },
      { id: 'blondies', name: 'Blondie Slabs', image: '/cat-blondies.png', color: '#fff8d5', desc: 'Golden, buttery white chocolate blondies' },
      { id: 'tresleches', name: 'Tres Leches', image: '/cat-tresleches.png', color: '#ffe4e4', desc: 'Silky, milky melt-in-mouth cakes' },
      { id: 'cakes', name: 'Artisan & Bento Cakes', image: '/cat-cakes.png', color: '#f0e6ff', desc: 'Made from scratch, zero premix' },
      { id: 'dreamcake', name: 'Dream Cake', image: '/cat-dreamcake.png', color: '#e8f4ff', desc: 'Multi-layered chocolate dream tins' },
      { id: 'cupcakes', name: 'Cupcakes', image: '/cat-cupcakes.png', color: '#fff0f4', desc: '90g of pure frosted delight' }
    ],
    products: {
      cookies: {
        title: 'Scoopable Cookies',
        subtitle: '100% Eggless • Made with pure butter & love (Min 150g x 2)',
        items: [
          { id: 'sc-1', name: 'Nutella Scoopable', inStock: true, prices: [{ size: '150g', price: '₹180' }, { size: '250g', price: '₹330' }, { size: '500g (Tin)', price: '₹650' }] },
          { id: 'sc-2', name: 'Biscoff Scoopable', tag: 'PREMIUM', inStock: true, prices: [{ size: '150g', price: '₹199' }, { size: '250g', price: '₹399' }, { size: '500g (Tin)', price: '₹750' }] },
          { id: 'sc-3', name: 'Belgian Chocolate', tag: 'PREMIUM', inStock: true, prices: [{ size: '150g', price: '₹199' }, { size: '250g', price: '₹399' }, { size: '500g (Tin)', price: '₹750' }] },
          { id: 'sc-4', name: 'Triple Chocolate', tag: 'PREMIUM', inStock: true, prices: [{ size: '150g', price: '₹199' }, { size: '250g', price: '₹399' }, { size: '500g (Tin)', price: '₹750' }] },
          { id: 'sc-5', name: 'Assorted Scoopable Box', tag: 'LAUNCH OFFER 🚀', inStock: true, prices: [{ size: '250g', price: '₹360' }, { size: '500g', price: '₹699' }] }
        ]
      },
      bites: {
        title: 'Brownie Bites with Dip',
        subtitle: '100% Pure butter & pure chocolate • Nutella dip included',
        items: [
          { id: 'bb-1', name: 'Brownie Bites + Nutella Dip', hasEggOption: true, inStock: true, prices: [{ size: '120g (20g Dip)', price: '₹150' }, { size: '250g', price: '₹320' }, { size: '500g (50g Dip x 2)', price: '₹630' }] }
        ]
      },
      brookies: {
        title: 'Brookie + Dip',
        subtitle: 'Half brownie, half cookie with signature chocolate dips',
        items: [
          { id: 'bk-1', name: 'Belgian Dip Brookie', hasEggOption: true, inStock: true, dipOptions: ['Belgian', 'Dark Chocolate', 'White Chocolate'], prices: [{ size: '250g', price: '₹360' }, { size: '500g (2 Dips)', price: '₹699' }] },
          { id: 'bk-2', name: 'Dark Chocolate Dip Brookie', hasEggOption: true, inStock: true, dipOptions: ['Belgian', 'Dark Chocolate', 'White Chocolate'], prices: [{ size: '250g', price: '₹370' }, { size: '500g (2 Dips)', price: '₹710' }] },
          { id: 'bk-3', name: 'White Chocolate Dip Brookie', hasEggOption: true, inStock: true, dipOptions: ['Belgian', 'Dark Chocolate', 'White Chocolate'], prices: [{ size: '250g', price: '₹380' }, { size: '500g (2 Dips)', price: '₹720' }] }
        ]
      },
      brownies: {
        title: 'Brownie Slabs & Bites',
        subtitle: 'Rich, fudgy, 100% pure butter (Egg & Eggless available)',
        items: [
          { id: 'br-1', name: 'Classic Fudge', hasEggOption: true, inStock: true, prices: [{ size: '250g', price: '₹320' }, { size: '500g', price: '₹620' }, { size: '1kg', price: '₹1000' }] },
          { id: 'br-2', name: 'Dark Chocolate', hasEggOption: true, inStock: true, prices: [{ size: '250g', price: '₹330' }, { size: '500g', price: '₹650' }, { size: '1kg', price: '₹1150' }] },
          { id: 'br-3', name: 'White Chocolate', hasEggOption: true, inStock: true, prices: [{ size: '250g', price: '₹330' }, { size: '500g', price: '₹650' }, { size: '1kg', price: '₹1150' }] },
          { id: 'br-4', name: 'Nutella Brownie', hasEggOption: true, inStock: true, prices: [{ size: '250g', price: '₹350' }, { size: '500g', price: '₹680' }, { size: '1kg', price: '₹1350' }] },
          { id: 'br-5', name: 'Red Velvet Brownie', hasEggOption: true, inStock: true, prices: [{ size: '250g', price: '₹350' }, { size: '500g', price: '₹680' }, { size: '1kg', price: '₹1350' }] },
          { id: 'br-6', name: 'Triple Chocolate', hasEggOption: true, inStock: true, prices: [{ size: '250g', price: '₹390' }, { size: '500g', price: '₹760' }, { size: '1kg', price: '₹1450' }] },
          { id: 'br-7', name: 'Milk Chocolate', hasEggOption: true, inStock: true, prices: [{ size: '250g', price: '₹320' }, { size: '500g', price: '₹630' }, { size: '1kg', price: '₹1150' }] },
          { id: 'br-8', name: 'Coverture Centre Filled', tag: 'PREMIUM', hasEggOption: true, inStock: true, prices: [{ size: '250g', price: '₹440' }, { size: '500g', price: '₹860' }, { size: '1kg', price: '₹1600' }] },
          { id: 'br-9', name: 'Biscoff Brownie', tag: 'PREMIUM', hasEggOption: true, inStock: true, prices: [{ size: '250g', price: '₹440' }, { size: '500g', price: '₹860' }, { size: '1kg', price: '₹1650' }] },
          { id: 'br-10', name: 'Roasted Nuts', hasEggOption: true, inStock: true, prices: [{ size: '250g', price: '₹350' }, { size: '500g', price: '₹680' }, { size: '1kg', price: '₹1350' }] },
          { id: 'br-11', name: 'Oreo Brownie', hasEggOption: true, inStock: true, prices: [{ size: '250g', price: '₹340' }, { size: '500g', price: '₹660' }, { size: '1kg', price: '₹1250' }] },
          { id: 'br-12', name: 'Bourbon Brownie', hasEggOption: true, inStock: true, prices: [{ size: '250g', price: '₹340' }, { size: '500g', price: '₹660' }, { size: '1kg', price: '₹1250' }] },
          { id: 'br-13', name: 'Chocochips Brownie', hasEggOption: true, inStock: true, prices: [{ size: '250g', price: '₹340' }, { size: '500g', price: '₹650' }, { size: '1kg', price: '₹1250' }] },
          { id: 'br-14', name: 'Assorted Brownie', tag: 'PREMIUM', hasEggOption: true, inStock: true, prices: [{ size: '250g', price: '₹440' }, { size: '500g', price: '₹860' }, { size: '1kg', price: '₹1650' }] },
          { id: 'br-15', name: 'Lava Brownie', tag: 'PREMIUM', hasEggOption: true, inStock: true, prices: [{ size: '250g', price: '₹470' }, { size: '500g', price: '₹920' }, { size: '1kg', price: '₹1800' }] },
          { id: 'br-16', name: 'Ferrero Rocher', tag: 'PREMIUM', hasEggOption: true, inStock: true, prices: [{ size: '250g', price: '₹470' }, { size: '500g', price: '₹920' }, { size: '1kg', price: '₹1750' }] }
        ]
      },
      blondies: {
        title: 'Blondie Slabs',
        subtitle: 'Golden, buttery white chocolate slabs (100% Pure Butter)',
        items: [
          { id: 'bl-1', name: 'Classic Fudge Blondie', inStock: true, prices: [{ size: '250g', price: '₹350' }, { size: '500g', price: '₹670' }] },
          { id: 'bl-2', name: 'Dark Chocolate Blondie', inStock: true, prices: [{ size: '250g', price: '₹360' }, { size: '500g', price: '₹680' }] },
          { id: 'bl-3', name: 'White Chocolate Blondie', inStock: true, prices: [{ size: '250g', price: '₹360' }, { size: '500g', price: '₹680' }] },
          { id: 'bl-4', name: 'Nutella Blondie', inStock: true, prices: [{ size: '250g', price: '₹380' }, { size: '500g', price: '₹720' }] },
          { id: 'bl-5', name: 'Red Velvet Blondie', inStock: true, prices: [{ size: '250g', price: '₹380' }, { size: '500g', price: '₹720' }] },
          { id: 'bl-6', name: 'Triple Chocolate Blondie', inStock: true, prices: [{ size: '250g', price: '₹430' }, { size: '500g', price: '₹820' }] },
          { id: 'bl-7', name: 'Milk Chocolate Blondie', inStock: true, prices: [{ size: '250g', price: '₹350' }, { size: '500g', price: '₹670' }] },
          { id: 'bl-8', name: 'Coverture Centre Filled Blondie', tag: 'PREMIUM', inStock: true, prices: [{ size: '250g', price: '₹470' }, { size: '500g', price: '₹910' }] },
          { id: 'bl-9', name: 'Biscoff Blondie', tag: 'PREMIUM', inStock: true, prices: [{ size: '250g', price: '₹470' }, { size: '500g', price: '₹910' }] },
          { id: 'bl-10', name: 'Roasted Nuts Blondie', inStock: true, prices: [{ size: '250g', price: '₹380' }, { size: '500g', price: '₹680' }] },
          { id: 'bl-11', name: 'Oreo Blondie', inStock: true, prices: [{ size: '250g', price: '₹370' }, { size: '500g', price: '₹720' }] },
          { id: 'bl-12', name: 'Bourbon Blondie', inStock: true, prices: [{ size: '250g', price: '₹370' }, { size: '500g', price: '₹720' }] },
          { id: 'bl-13', name: 'Chocochips Blondie', inStock: true, prices: [{ size: '250g', price: '₹370' }, { size: '500g', price: '₹720' }] },
          { id: 'bl-14', name: 'Assorted Blondie', tag: 'PREMIUM', inStock: true, prices: [{ size: '250g', price: '₹470' }, { size: '500g', price: '₹910' }] },
          { id: 'bl-15', name: 'Lava Blondie', tag: 'PREMIUM', inStock: true, prices: [{ size: '250g', price: '₹490' }, { size: '500g', price: '₹950' }] },
          { id: 'bl-16', name: 'Ferrero Rocher Blondie', tag: 'PREMIUM', inStock: true, prices: [{ size: '250g', price: '₹490' }, { size: '500g', price: '₹950' }] }
        ]
      },
      tresleches: {
        title: 'Tres Leches Cakes',
        subtitle: 'Silky, three-milk soaked sponge cakes (Melt in mouth)',
        items: [
          { id: 'tl-1', name: 'Classic Tres Leches', inStock: true, prices: [{ size: '250g', price: '₹320' }, { size: '500g', price: '₹630' }] },
          { id: 'tl-2', name: 'Rose Milk Tres Leches', inStock: true, prices: [{ size: '250g', price: '₹340' }, { size: '500g', price: '₹660' }] },
          { id: 'tl-3', name: 'Rasmalai Tres Leches', tag: 'BESTSELLER', inStock: true, prices: [{ size: '250g', price: '₹350' }, { size: '500g', price: '₹680' }] },
          { id: 'tl-4', name: 'Chocolate Tres Leches', inStock: true, prices: [{ size: '250g', price: '₹320' }, { size: '500g', price: '₹630' }] }
        ]
      },
      cakes: {
        title: 'Artisan & Bento Cakes',
        subtitle: '100% Scratch made • Pure Butter • Eggless options (+₹50) • Custom designs available',
        items: [
          { id: 'ck-1', name: 'Choco Truffle', isCake: true, inStock: true, prices: [{ size: 'Bento (300g)', price: '₹350' }, { size: '500g', price: '₹650' }, { size: '1kg', price: '₹1250' }] },
          { id: 'ck-2', name: 'White Forest', isCake: true, inStock: true, prices: [{ size: 'Bento (300g)', price: '₹350' }, { size: '500g', price: '₹600' }, { size: '1kg', price: '₹1150' }] },
          { id: 'ck-3', name: 'Black Forest', isCake: true, inStock: true, prices: [{ size: 'Bento (300g)', price: '₹350' }, { size: '500g', price: '₹600' }, { size: '1kg', price: '₹1150' }] },
          { id: 'ck-4', name: 'Choco Berry', isCake: true, inStock: true, prices: [{ size: 'Bento (300g)', price: '₹350' }, { size: '500g', price: '₹625' }, { size: '1kg', price: '₹1200' }] },
          { id: 'ck-5', name: 'Strawberry Squash', isCake: true, inStock: true, prices: [{ size: 'Bento (300g)', price: '₹350' }, { size: '500g', price: '₹600' }, { size: '1kg', price: '₹1100' }] },
          { id: 'ck-6', name: 'Cherry Squash', isCake: true, inStock: true, prices: [{ size: 'Bento (300g)', price: '₹350' }, { size: '500g', price: '₹600' }, { size: '1kg', price: '₹1100' }] },
          { id: 'ck-7', name: 'Blackcurrant', isCake: true, inStock: true, prices: [{ size: 'Bento (300g)', price: '₹350' }, { size: '500g', price: '₹600' }, { size: '1kg', price: '₹1100' }] },
          { id: 'ck-8', name: 'Butterscotch', isCake: true, inStock: true, prices: [{ size: 'Bento (300g)', price: '₹350' }, { size: '500g', price: '₹625' }, { size: '1kg', price: '₹1100' }] },
          { id: 'ck-9', name: 'Red Velvet', isCake: true, inStock: true, prices: [{ size: 'Bento (300g)', price: '₹350' }, { size: '500g', price: '₹600' }, { size: '1kg', price: '₹1150' }] },
          { id: 'ck-10', name: 'Death by Chocolate', tag: 'PREMIUM', isCake: true, inStock: true, prices: [{ size: 'Bento (300g)', price: '₹450' }, { size: '500g', price: '₹750' }, { size: '1kg', price: '₹1400' }] },
          { id: 'ck-11', name: 'Nutty Chocolate', tag: 'PREMIUM', isCake: true, inStock: true, prices: [{ size: 'Bento (300g)', price: '₹450' }] },
          { id: 'ck-12', name: 'Caramel Cake', tag: 'PREMIUM', isCake: true, inStock: true, prices: [{ size: 'Bento (350g)', price: '₹550' }, { size: '500g', price: '₹800' }, { size: '1kg', price: '₹1350' }] },
          { id: 'ck-13', name: 'Kinder Cake', tag: 'PREMIUM', isCake: true, inStock: true, prices: [{ size: 'Bento (350g)', price: '₹550' }, { size: '500g', price: '₹750' }, { size: '1kg', price: '₹1400' }] },
          { id: 'ck-14', name: 'Ferrero Rocher Cake', tag: 'ELITE', isCake: true, inStock: true, prices: [{ size: 'Bento (350g)', price: '₹550' }, { size: '500g', price: '₹850' }, { size: '1kg', price: '₹1600' }] },
          { id: 'ck-15', name: 'Hazelnut Cake', tag: 'ELITE', isCake: true, inStock: true, prices: [{ size: 'Bento (350g)', price: '₹550' }] },
          { id: 'ck-16', name: 'Lotus Biscoff Cake', tag: 'ELITE', isCake: true, inStock: true, prices: [{ size: 'Bento (350g)', price: '₹550' }, { size: '500g', price: '₹850' }, { size: '1kg', price: '₹1600' }] },
          { id: 'ck-17', name: 'Rasmalai Cake', tag: 'ELITE', isCake: true, inStock: true, prices: [{ size: 'Bento (350g)', price: '₹550' }] }
        ]
      },
      dreamcake: {
        title: 'Dream Cake Tins',
        subtitle: 'Multi-layered chocolate dream tins (100% Freshly baked)',
        items: [
          { id: 'dc-1', name: 'White Chocolate Dream', inStock: true, prices: [{ size: '250g', price: '₹345' }, { size: '500g', price: '₹670' }] },
          { id: 'dc-2', name: 'Milk Chocolate Dream', inStock: true, prices: [{ size: '250g', price: '₹345' }, { size: '500g', price: '₹670' }] },
          { id: 'dc-3', name: 'Dark Chocolate Dream', inStock: true, prices: [{ size: '250g', price: '₹330' }, { size: '500g', price: '₹650' }] },
          { id: 'dc-4', name: 'Rose Milk Dream Cake', inStock: true, prices: [{ size: '250g', price: '₹340' }, { size: '500g', price: '₹660' }] }
        ]
      },
      cupcakes: {
        title: 'Gourmet Cupcakes',
        subtitle: 'Individual 90g frosted treats baked fresh daily',
        items: [
          { id: 'cup-1', name: 'Choco Truffle', inStock: true, prices: [{ size: '90g', price: '₹75' }] },
          { id: 'cup-2', name: 'Red Velvet', inStock: true, prices: [{ size: '90g', price: '₹75' }] },
          { id: 'cup-3', name: 'Strawberry Cupcake', inStock: true, prices: [{ size: '90g', price: '₹75' }] },
          { id: 'cup-4', name: 'Cherry Squash', inStock: true, prices: [{ size: '90g', price: '₹75' }] },
          { id: 'cup-5', name: 'Choco Mocha', inStock: true, prices: [{ size: '90g', price: '₹60' }] },
          { id: 'cup-6', name: 'Nutella / Hazelnut', tag: 'PREMIUM', inStock: true, prices: [{ size: '90g', price: '₹80' }] },
          { id: 'cup-7', name: 'Kitkat Cupcake', tag: 'PREMIUM', inStock: true, prices: [{ size: '90g', price: '₹80' }] },
          { id: 'cup-8', name: 'Oreo Cupcake', tag: 'PREMIUM', inStock: true, prices: [{ size: '90g', price: '₹80' }] },
          { id: 'cup-9', name: 'Caramel Cupcake', tag: 'PREMIUM', inStock: true, prices: [{ size: '90g', price: '₹80' }] }
        ]
      }
    }
  };
};

// Realtime menu listener with automatic Firestore seeding
export const subscribeToMenu = (callback) => {
  const menuDocRef = doc(db, 'bakery', 'menu_data');
  
  // Realtime snapshot listener
  return onSnapshot(menuDocRef, async (snapshot) => {
    if (snapshot.exists()) {
      callback(snapshot.data());
    } else {
      console.log("Firestore empty. Seeding full bakery catalog...");
      const seedData = getInitialSeedData();
      try {
        await setDoc(menuDocRef, seedData);
        callback(seedData);
      } catch (err) {
        console.warn("Database seeding notice:", err);
        callback(seedData);
      }
    }
  }, (err) => {
    console.warn("Firestore snapshot notice:", err.message);
    callback(getInitialSeedData());
  });
};

// Save menu updates from Mobile Web Admin / Mobile App
export const saveMenuToFirestore = async (data) => {
  const menuDocRef = doc(db, 'bakery', 'menu_data');
  await setDoc(menuDocRef, data, { merge: true });
};

