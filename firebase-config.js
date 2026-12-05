import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import {
  getAuth, signInAnonymously, GoogleAuthProvider, signInWithPopup, onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import {
  getFirestore, doc, getDoc, setDoc, updateDoc, collection, query, orderBy, limit, getDocs
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";
import {
  getDatabase, ref, set, get, update, onValue, off, remove, onDisconnect, serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-database.js";

const firebaseConfig = {
  apiKey: "YOUR_FIREBASE_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  databaseURL: "https://YOUR_PROJECT_ID-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.firebasestorage.app",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

export const IS_FIREBASE_CONFIGURED = !firebaseConfig.apiKey.includes("YOUR_FIREBASE");

let app = null, auth = null, db = null, rtdb = null;
if (IS_FIREBASE_CONFIGURED) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  rtdb = getDatabase(app);
}

export {
  app, auth, db, rtdb,
  signInAnonymously, GoogleAuthProvider, signInWithPopup, onAuthStateChanged,
  doc, getDoc, setDoc, updateDoc, collection, query, orderBy, limit, getDocs,
  ref, set, get, update, onValue, off, remove, onDisconnect, serverTimestamp
};