import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyCdTWT3X5jCYZj2n599V6bir7iSHw3dd5M',
  authDomain: 'medlink-saudevida.firebaseapp.com',
  projectId: 'medlink-saudevida',
  storageBucket: 'medlink-saudevida.firebasestorage.app',
  messagingSenderId: '744220522270',
  appId: '1:744220522270:web:fd343347a0577e661efb0f',
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;