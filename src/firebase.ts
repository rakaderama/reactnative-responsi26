import { getApp, getApps, initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: 'AIzaSyAFnyq-_xDVpyFWej4RMP2_zGfDtryVHyU',
  authDomain: 'pgpbl2026-2ecb2.firebaseapp.com',
  databaseURL: 'https://pgpbl2026-2ecb2-default-rtdb.firebaseio.com',
  projectId: 'pgpbl2026-2ecb2',
  storageBucket: 'pgpbl2026-2ecb2.firebasestorage.app',
  messagingSenderId: '1098982544595',
  appId: '1:1098982544595:web:3647cf9d9624e430d57026',
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const db = getDatabase(app);
