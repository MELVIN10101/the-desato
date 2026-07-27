import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  doc, 
  onSnapshot, 
  setDoc, 
  getDoc 
} from 'firebase/firestore';

// Environment variables fallback for easy deployment
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSy_demo_key_placeholder",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "the-desato.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "the-desato",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "the-desato.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "1234567890",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:1234567890:web:abcdef123456"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

// Check if real Firebase keys are present
export const isFirebaseConfigured = () => {
  return Boolean(
    import.meta.env.VITE_FIREBASE_API_KEY && 
    import.meta.env.VITE_FIREBASE_PROJECT_ID
  );
};

// Realtime menu listener
export const subscribeToMenu = (callback) => {
  if (!isFirebaseConfigured()) {
    return () => {};
  }
  const menuDocRef = doc(db, 'bakery', 'menu_data');
  return onSnapshot(menuDocRef, (snapshot) => {
    if (snapshot.exists()) {
      callback(snapshot.data());
    }
  }, (err) => {
    console.warn("Firestore snapshot notice:", err.message);
  });
};

// Save menu updates from Admin Mobile App
export const saveMenuToFirestore = async (data) => {
  if (!isFirebaseConfigured()) {
    throw new Error("Firebase credentials not configured in environment.");
  }
  const menuDocRef = doc(db, 'bakery', 'menu_data');
  await setDoc(menuDocRef, data, { merge: true });
};
