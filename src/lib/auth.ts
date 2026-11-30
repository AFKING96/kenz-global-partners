import {
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  type Unsubscribe,
  type User,
} from "firebase/auth";
import { ADMIN_UID, auth } from "@/lib/firebase";

export function isAuthorizedAdmin(user: User | null): boolean {
  if (!user) return false;
  if (!ADMIN_UID) return true;
  return user.uid === ADMIN_UID;
}

export async function loginAdmin(
  email: string,
  password: string,
): Promise<User> {
  if (!auth) {
    throw new Error(
      "Firebase Authentication is not configured. Check your .env variables.",
    );
  }

  const credential = await signInWithEmailAndPassword(
    auth,
    email.trim(),
    password,
  );

  if (ADMIN_UID && credential.user.uid !== ADMIN_UID) {
    await signOut(auth);
    throw new Error(
      "This account is not authorized to access the KENZ Admin Dashboard.",
    );
  }

  return credential.user;
}

export async function logoutAdmin(): Promise<void> {
  if (!auth) return;
  await signOut(auth);
}

export async function requestAdminPasswordReset(email: string): Promise<void> {
  if (!auth) {
    throw new Error("Firebase Authentication is not configured.");
  }
  await sendPasswordResetEmail(auth, email.trim());
}

export function subscribeToAuthChanges(
  callback: (user: User | null) => void,
): Unsubscribe {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

