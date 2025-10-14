import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getAnalytics, Analytics } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: "AIzaSyBAOQsfnNriYEqqFyGOcp7tfoOrx8ndNFQ",
  authDomain: "skillchain-pro.firebaseapp.com",
  projectId: "skillchain-pro",
  storageBucket: "skillchain-pro.appspot.com",
  messagingSenderId: "811826360721",
  appId: "1:811826360721:web:2ba11f10df8288dc5f2a30",
  measurementId: "G-YC02G1Z0JH"
};

let app: FirebaseApp;
let auth: Auth;
let db: Firestore;
let analytics: Analytics | undefined;

if (typeof window !== 'undefined' && getApps().length === 0) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  analytics = getAnalytics(app);
} else if (getApps().length > 0) {
  app = getApps()[0];
  auth = getAuth(app);
  db = getFirestore(app);
  if (typeof window !== 'undefined') {
    analytics = getAnalytics(app);
  }
} else {
  // For server-side rendering, where window is not available.
  // Note: Firestore and Auth might have limitations on the server without admin SDK.
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
}


export { app, auth, db, analytics };
