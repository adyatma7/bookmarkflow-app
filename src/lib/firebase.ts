import { initializeApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "dummy-api-key",
  authDomain: "bookmarkflow-demo.firebaseapp.com",
  projectId: "bookmarkflow-demo",
  storageBucket: "bookmarkflow-demo.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const db = getFirestore(app);

export { db };