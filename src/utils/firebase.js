import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig1 = {
  apiKey: import.meta.env.VITE_FIREBASE_1_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_1_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_FIREBASE_1_DATABASE_URL,
  projectId: import.meta.env.VITE_FIREBASE_1_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_1_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_1_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_1_APP_ID,
};

const firebaseConfig2 = {
  apiKey: import.meta.env.VITE_FIREBASE_2_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_2_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_FIREBASE_2_DATABASE_URL,
  projectId: import.meta.env.VITE_FIREBASE_2_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_2_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_2_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_2_APP_ID,
};

const app1 = initializeApp(firebaseConfig1, "firebase1");
const app2 = initializeApp(firebaseConfig2, "firebase2");

export const db1 = getDatabase(app1);
export const db2 = getDatabase(app2);

export const FIREBASE_1_CLASSES = ["7A", "7B", "8A"];
export const FIREBASE_2_CLASSES = ["8B", "9A", "9B"];

export const ALL_CLASSES = [...FIREBASE_1_CLASSES, ...FIREBASE_2_CLASSES];

export function getDbByClass(studentClass) {
  return FIREBASE_2_CLASSES.includes(studentClass) ? db2 : db1;
}
