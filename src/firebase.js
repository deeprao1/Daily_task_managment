import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc, getDoc, onSnapshot } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBPZu3wa93ZmeL-Cqv14KZeul-pbW4GkfM",
  authDomain: "dailytaskmanagment-7ef10.firebaseapp.com",
  projectId: "dailytaskmanagment-7ef10",
  storageBucket: "dailytaskmanagment-7ef10.firebasestorage.app",
  messagingSenderId: "651951284846",
  appId: "1:651951284846:web:3c35b9f1ae35ba5865bc7f",
  measurementId: "G-Q3EDJQZSK0"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

const COLLECTION_NAME = "work_system_data";

export async function firestoreGet(key, fallback = null) {
  try {
    const docRef = doc(db, COLLECTION_NAME, key);
    const snap = await getDoc(docRef);
    if (snap.exists() && snap.data()?.value !== undefined) {
      return snap.data().value;
    }
  } catch (err) {
    console.warn("Firestore get error for key:", key, err);
  }
  return fallback;
}

export async function firestoreSet(key, value) {
  try {
    const docRef = doc(db, COLLECTION_NAME, key);
    await setDoc(docRef, { value, updatedAt: new Date().toISOString() });
    return true;
  } catch (err) {
    console.error("Firestore set error for key:", key, err);
    return false;
  }
}

export function firestoreSubscribe(key, callback) {
  try {
    const docRef = doc(db, COLLECTION_NAME, key);
    return onSnapshot(docRef, (snap) => {
      if (snap.exists() && snap.data()?.value !== undefined) {
        callback(snap.data().value);
      }
    }, (err) => {
      console.warn("Firestore subscription error for key:", key, err);
    });
  } catch (err) {
    console.warn("Firestore subscribe failed for key:", key, err);
    return () => {};
  }
}
