
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';


const firebaseConfig = {
  apiKey: "AIzaSyBexYukwV8t4TL6R9b0wKaH5Lkgzv5JqF4",
  authDomain: "gorevuygulamasi-70374.firebaseapp.com",
  projectId: "gorevuygulamasi-70374",
  storageBucket: "gorevuygulamasi-70374.firebasestorage.app",
  messagingSenderId: "166303383071",
  appId: "1:166303383071:web:21000f194ffe0e5c901f2a",
  measurementId: "G-JFRSZRZK1L"
};


const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };