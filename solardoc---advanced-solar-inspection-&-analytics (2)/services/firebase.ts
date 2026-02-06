import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getAuth, Auth } from "firebase/auth";
import { getFirestore, Firestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAFuEC_r_8m1ze2SoT1mkwEE0jYcdIuN3c",
  authDomain: "solardoc-335e6.firebaseapp.com",
  projectId: "solardoc-335e6",
  storageBucket: "solardoc-335e6.firebasestorage.app",
  messagingSenderId: "205354843623",
  appId: "1:205354843623:web:cd03058a01990516cd9142"
};

const app: FirebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const auth: Auth = getAuth(app);
export const db: Firestore = getFirestore(app);

export default app;