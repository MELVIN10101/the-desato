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

// Realtime menu listener
export const subscribeToMenu = (callback) => {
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
  const menuDocRef = doc(db, 'bakery', 'menu_data');
  await setDoc(menuDocRef, data, { merge: true });
};
