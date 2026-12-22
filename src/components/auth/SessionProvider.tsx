"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  avatar: string;
  grade: number;
  role: "student" | "admin";
}

interface SessionContextValue {
  loading: boolean;
  authenticated: boolean;
  user: SessionUser | null;
  refreshSession: () => Promise<void>;
  setSessionUser: (user: SessionUser | null) => void;
  signOut: () => Promise<void>;
}

const SessionContext = createContext<SessionContextValue>({
  loading: true,
  authenticated: false,
  user: null,
  refreshSession: async () => {},
  setSessionUser: () => {},
  signOut: async () => {},
});

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<SessionUser | null>(null);

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/session", { cache: "no-store" });
      if (!res.ok) {
        setUser(null);
        return;
      }
      const data = (await res.json()) as {
        authenticated?: boolean;
        user?: SessionUser | null;
      };
      if (data.authenticated && data.user) {
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch {
      // Keep existing state on transient network errors
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const setSessionUser = useCallback((nextUser: SessionUser | null) => {
    setUser(nextUser);
    setLoading(false);
  }, []);

  const signOut = useCallback(async () => {
    await fetch("/api/auth/session", { method: "DELETE" }).catch(() => {});
    setUser(null);
    setLoading(false);
  }, []);

  return (
    <SessionContext.Provider
      value={{
        loading,
        authenticated: Boolean(user),
        user,
        refreshSession,
        setSessionUser,
        signOut,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  return useContext(SessionContext);
}
