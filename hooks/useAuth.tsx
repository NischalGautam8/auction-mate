"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

type User = {
  _id: Id<"users">;
  email: string;
  name: string;
  image?: string;
  bio?: string;
  rating?: number;
};

type AuthContextType = {
  user: User | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, name: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Get session from token
  const session = useQuery(
    api.auth.getSession,
    token ? { token } : "skip"
  );

  const signInMutation = useMutation(api.auth.signIn);
  const signUpMutation = useMutation(api.auth.signUp);
  const signOutMutation = useMutation(api.auth.signOut);

  // Load token from localStorage on mount
  useEffect(() => {
    const storedToken = localStorage.getItem("auth_token");
    setToken(storedToken);
    setIsLoading(false);
  }, []);

  const signIn = async (email: string, password: string) => {
    const result = await signInMutation({ email, password });
    localStorage.setItem("auth_token", result.token);
    setToken(result.token);
  };

  const signUp = async (email: string, name: string, password: string) => {
    const result = await signUpMutation({ email, name, password });
    localStorage.setItem("auth_token", result.token);
    setToken(result.token);
  };

  const signOut = async () => {
    if (token) {
      await signOutMutation({ token });
    }
    localStorage.removeItem("auth_token");
    setToken(null);
  };

  const user = session?.user || null;

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading: isLoading || (token !== null && session === undefined),
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
