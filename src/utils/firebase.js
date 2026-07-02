import { initializeApp } from "firebase/app";
import { getDatabase, ref, get, set, push, update, remove, onValue } from "firebase/database";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBwey2HWUFMP5vgaocuhJHyhqdnX_LRKZg",
  authDomain: "maratha-39745.firebaseapp.com",
  databaseURL: "https://maratha-39745-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "maratha-39745",
  storageBucket: "maratha-39745.firebasestorage.app",
  messagingSenderId: "564971539756",
  appId: "1:564971539756:web:982390f2d5c3772518f089",
  measurementId: "G-SMTN3WBV94"
};

const app = initializeApp(firebaseConfig);
export const db  = getDatabase(app);
export const auth = getAuth(app);

export { ref, get, set, push, update, remove, onValue };
export { signInWithEmailAndPassword, signOut, onAuthStateChanged };
