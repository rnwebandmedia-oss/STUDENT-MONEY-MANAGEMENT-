import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
  onAuthStateChanged,
  User
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAPQ4Cx2zS4PnKgMBTp8j6nXuJmflEDvZg",
  authDomain: "glowing-well-ftgzl.firebaseapp.com",
  projectId: "glowing-well-ftgzl",
  storageBucket: "glowing-well-ftgzl.firebasestorage.app",
  messagingSenderId: "258808614986",
  appId: "1:258808614986:web:89da817ecbdab0232356b3"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Authentication
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Initialize Firestore targeting the specific database ID
export const db = getFirestore(app, "ai-studio-2a1a8f2b-b6b7-475a-bc22-67d9d14d9dc1");

export {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged
};
export type { User };
