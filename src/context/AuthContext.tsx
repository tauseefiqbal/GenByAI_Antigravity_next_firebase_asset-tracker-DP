"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  getAdditionalUserInfo,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User as FirebaseUser,
} from "firebase/auth";
import { getFirebaseClient, isFirebaseConfigured } from "@/lib/firebase/client";
import { seedUserStarterData } from "@/lib/firebase/assets-service";
import { DEMO_USER_ID } from "@/lib/seed-data";

export interface AppUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string | null;
  isDemo: boolean;
}

interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  firebaseEnabled: boolean;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (
    name: string,
    email: string,
    password: string
  ) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  enterDemoMode: () => void;
  logout: () => Promise<void>;
}

const DEMO_USER: AppUser = {
  uid: DEMO_USER_ID,
  email: "alex.rivera@assetpulse.io",
  displayName: "Alex Rivera",
  photoURL: null,
  isDemo: true,
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function mapFirebaseUser(fbUser: FirebaseUser): AppUser {
  return {
    uid: fbUser.uid,
    email: fbUser.email ?? "user@assetpulse.io",
    displayName: fbUser.displayName ?? fbUser.email?.split("@")[0] ?? "User",
    photoURL: fbUser.photoURL,
    isDemo: false,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const firebaseEnabled = isFirebaseConfigured();
  const [user, setUser] = useState<AppUser | null>(firebaseEnabled ? null : DEMO_USER);
  const [loading, setLoading] = useState<boolean>(firebaseEnabled);

  useEffect(() => {
    if (!firebaseEnabled) {
      setUser(DEMO_USER);
      setLoading(false);
      return;
    }

    const { auth } = getFirebaseClient();
    if (!auth) {
      setUser(DEMO_USER);
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        setUser(mapFirebaseUser(fbUser));
      } else {
        setUser((prev) => (prev?.isDemo ? prev : null));
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [firebaseEnabled]);

  const signInWithEmail = async (email: string, password: string) => {
    const { auth } = getFirebaseClient();
    if (!auth) {
      throw new Error("Firebase is not configured. Continue in Demo Mode instead.");
    }
    const cred = await signInWithEmailAndPassword(auth, email, password);
    setUser(mapFirebaseUser(cred.user));
  };

  const signUpWithEmail = async (
    name: string,
    email: string,
    password: string
  ) => {
    const { auth } = getFirebaseClient();
    if (!auth) {
      throw new Error("Firebase is not configured. Continue in Demo Mode instead.");
    }
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const displayName = name.trim() || email.split("@")[0];
    if (name.trim()) {
      await updateProfile(cred.user, { displayName: name.trim() });
    }
    try {
      await seedUserStarterData(cred.user.uid, displayName);
    } catch (err) {
      console.error("Failed to seed starter assets for new user:", err);
    }
    setUser({
      uid: cred.user.uid,
      email: cred.user.email ?? email,
      displayName,
      photoURL: cred.user.photoURL,
      isDemo: false,
    });
  };

  const signInWithGoogle = async () => {
    const { auth } = getFirebaseClient();
    if (!auth) {
      throw new Error("Firebase is not configured. Continue in Demo Mode instead.");
    }
    const provider = new GoogleAuthProvider();
    const cred = await signInWithPopup(auth, provider);
    const mapped = mapFirebaseUser(cred.user);
    if (getAdditionalUserInfo(cred)?.isNewUser) {
      try {
        await seedUserStarterData(cred.user.uid, mapped.displayName);
      } catch (err) {
        console.error("Failed to seed starter assets for new Google user:", err);
      }
    }
    setUser(mapped);
  };

  const enterDemoMode = () => {
    setUser(DEMO_USER);
    setLoading(false);
  };

  const logout = async () => {
    const { auth } = getFirebaseClient();
    if (auth && user && !user.isDemo) {
      await signOut(auth);
    }
    if (firebaseEnabled) {
      setUser(null);
    } else {
      // In demo-only configuration, keep demo session accessible on login page
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        firebaseEnabled,
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogle,
        enterDemoMode,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
