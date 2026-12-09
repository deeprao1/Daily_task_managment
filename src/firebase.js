import { getApps, initializeApp } from "firebase/app";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  onSnapshot,
  query,
  setDoc,
  writeBatch,
} from "firebase/firestore";
import {
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";

export const firebaseConfig = {
  apiKey: "AIzaSyBPZu3wa93ZmeL-Cqv14KZeul-pbW4GkfM",
  authDomain: "dailytaskmanagment-7ef10.firebaseapp.com",
  projectId: "dailytaskmanagment-7ef10",
  storageBucket: "dailytaskmanagment-7ef10.firebasestorage.app",
  messagingSenderId: "651951284846",
  appId: "1:651951284846:web:3c35b9f1ae35ba5865bc7f",
  measurementId: "G-Q3EDJQZSK0",
};

export const app =
  getApps().find((a) => a.name === "[DEFAULT]") || initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

const LEGACY_COLLECTION = "work_system_data";

/* ---------------------------------------------------------------------- */
/* Firebase Authentication Helpers (Email / Password)                     */
/* ---------------------------------------------------------------------- */

export function mapAuthError(err) {
  const code = err?.code || "";
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Incorrect email or password.";
    case "auth/email-already-in-use":
      return "An account with this email already exists. Try signing in instead.";
    case "auth/weak-password":
      return "Password must be at least 6 characters.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment and try again.";
    case "auth/operation-not-allowed":
      return "Email/Password sign-in is not enabled in Firebase Authentication.";
    case "auth/network-request-failed":
      return "Network error while contacting Firebase Authentication.";
    default:
      return err?.message || "Authentication failed.";
  }
}

export async function firebaseSignIn(email, password) {
  try {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    return { ok: true, user: cred.user };
  } catch (err) {
    return { ok: false, code: err?.code, error: mapAuthError(err) };
  }
}

export async function firebaseSignUp(email, password, displayName = "") {
  try {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    if (displayName.trim()) {
      await updateProfile(cred.user, { displayName: displayName.trim() });
    }
    return { ok: true, user: cred.user };
  } catch (err) {
    return { ok: false, code: err?.code, error: mapAuthError(err) };
  }
}

/**
 * Allows a Super Admin to provision a Firebase Auth Email/Password user
 * via a secondary app instance without disturbing their own active session.
 */
export async function firebaseCreateMemberAccount(email, password, displayName = "") {
  const secondaryApp =
    getApps().find((a) => a.name === "AdminUserProvisioner") ||
    initializeApp(firebaseConfig, "AdminUserProvisioner");
  const secondaryAuth = getAuth(secondaryApp);
  try {
    const cred = await createUserWithEmailAndPassword(secondaryAuth, email.trim(), password);
    if (displayName.trim()) {
      await updateProfile(cred.user, { displayName: displayName.trim() });
    }
    const createdUid = cred.user.uid;
    await signOut(secondaryAuth);
    return { ok: true, uid: createdUid };
  } catch (err) {
    return { ok: false, code: err?.code, error: mapAuthError(err) };
  }
}

export async function firebaseSendPasswordReset(email) {
  try {
    await sendPasswordResetEmail(auth, email.trim());
    return { ok: true };
  } catch (err) {
    return { ok: false, code: err?.code, error: mapAuthError(err) };
  }
}

export async function firebaseSendVerificationEmail(user = auth.currentUser) {
  if (!user) return { ok: false, error: "Not signed in." };
  try {
    await sendEmailVerification(user);
    return { ok: true };
  } catch (err) {
    return { ok: false, code: err?.code, error: mapAuthError(err) };
  }
}

export async function firebaseSignOut() {
  try {
    await signOut(auth);
  } catch (err) {
    console.warn("Firebase signOut error:", err);
  }
}

export function subscribeAuthState(callback) {
  return onAuthStateChanged(auth, callback);
}

/* ---------------------------------------------------------------------- */
/* Cloud Firestore (Standard Edition) Modular Helpers                     */
/* ---------------------------------------------------------------------- */

export async function fsGetDoc(collectionName, docId) {
  try {
    const snap = await getDoc(doc(db, collectionName, docId));
    return snap.exists() ? snap.data() : null;
  } catch (err) {
    console.warn(`Firestore getDoc error (${collectionName}/${docId}):`, err);
    return null;
  }
}

export async function fsGetDocByPath(pathSegments) {
  try {
    const snap = await getDoc(doc(db, ...pathSegments));
    return snap.exists() ? snap.data() : null;
  } catch (err) {
    console.warn(`Firestore getDoc error (${pathSegments.join("/")}):`, err);
    return null;
  }
}

export async function fsSetDoc(collectionName, docId, data, merge = false) {
  try {
    await setDoc(doc(db, collectionName, docId), data, merge ? { merge: true } : undefined);
    return true;
  } catch (err) {
    console.error(`Firestore setDoc error (${collectionName}/${docId}):`, err);
    return false;
  }
}

export async function fsSetDocByPath(pathSegments, data, merge = false) {
  try {
    await setDoc(doc(db, ...pathSegments), data, merge ? { merge: true } : undefined);
    return true;
  } catch (err) {
    console.error(`Firestore setDoc error (${pathSegments.join("/")}):`, err);
    return false;
  }
}

export async function fsDeleteDoc(collectionName, docId) {
  try {
    await deleteDoc(doc(db, collectionName, docId));
    return true;
  } catch (err) {
    console.error(`Firestore deleteDoc error (${collectionName}/${docId}):`, err);
    return false;
  }
}

export async function fsGetCollection(collectionName, constraints = []) {
  try {
    const q = constraints.length
      ? query(collection(db, collectionName), ...constraints)
      : collection(db, collectionName);
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...d.data(), _docId: d.id }));
  } catch (err) {
    console.warn(`Firestore getDocs error (${collectionName}):`, err);
    return null;
  }
}

export async function fsBatchWrite(operations = []) {
  if (!operations.length) return true;
  try {
    const CHUNK_SIZE = 420;
    for (let i = 0; i < operations.length; i += CHUNK_SIZE) {
      const chunk = operations.slice(i, i + CHUNK_SIZE);
      const batch = writeBatch(db);
      chunk.forEach((op) => {
        const ref = doc(db, op.collection, op.id);
        if (op.type === "delete") {
          batch.delete(ref);
        } else {
          batch.set(ref, op.data, op.merge ? { merge: true } : undefined);
        }
      });
      await batch.commit();
    }
    return true;
  } catch (err) {
    console.error("Firestore batchWrite error:", err);
    return false;
  }
}

export function fsSubscribeCollection(collectionName, constraints = [], callback, onError) {
  try {
    const q = constraints.length
      ? query(collection(db, collectionName), ...constraints)
      : collection(db, collectionName);
    return onSnapshot(
      q,
      (snap) => {
        callback(snap.docs.map((d) => d.data()));
      },
      (err) => {
        console.warn(`Firestore snapshot error (${collectionName}):`, err);
        if (onError) onError(err);
      }
    );
  } catch (err) {
    console.warn(`Firestore subscribe failed (${collectionName}):`, err);
    return () => {};
  }
}

export function fsSubscribeDocByPath(pathSegments, callback, onError) {
  try {
    return onSnapshot(
      doc(db, ...pathSegments),
      (snap) => {
        callback(snap.exists() ? snap.data() : null);
      },
      (err) => {
        console.warn(`Firestore doc snapshot error (${pathSegments.join("/")}):`, err);
        if (onError) onError(err);
      }
    );
  } catch (err) {
    console.warn(`Firestore doc subscribe failed (${pathSegments.join("/")}):`, err);
    return () => {};
  }
}

/* ---------------------------------------------------------------------- */
/* Legacy Snapshot Helpers (for one-time migration from work_system_data) */
/* ---------------------------------------------------------------------- */

export async function firestoreGet(key, fallback = null) {
  try {
    const docRef = doc(db, LEGACY_COLLECTION, key);
    const snap = await getDoc(docRef);
    if (snap.exists() && snap.data()?.value !== undefined) {
      return snap.data().value;
    }
  } catch (err) {
    console.warn("Legacy Firestore get skipped for key:", key, err?.code || err?.message);
  }
  return fallback;
}

export async function firestoreSet(key, value) {
  try {
    const docRef = doc(db, LEGACY_COLLECTION, key);
    await setDoc(docRef, { value, updatedAt: new Date().toISOString() });
    return true;
  } catch (err) {
    console.warn("Legacy Firestore set skipped for key:", key, err?.code || err?.message);
    return false;
  }
}

export function firestoreSubscribe(key, callback) {
  try {
    const docRef = doc(db, LEGACY_COLLECTION, key);
    return onSnapshot(
      docRef,
      (snap) => {
        if (snap.exists() && snap.data()?.value !== undefined) {
          callback(snap.data().value);
        }
      },
      () => {
        // Legacy doc listener ignored when rules restrict non-admin access
      }
    );
  } catch {
    return () => {};
  }
}
