import { initializeApp } from 'firebase/app';
// @ts-ignore
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyBdN1onLB_t0P81Iyu34P2IJJLFS_gm8d0",
  authDomain: "pettrack-9eddd.firebaseapp.com",
  projectId: "pettrack-9eddd",
  storageBucket: "pettrack-9eddd.firebasestorage.app",
  messagingSenderId: "576048184977",
  appId: "1:576048184977:web:7d58453ffcd336a70b0930"
};

const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});

export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;