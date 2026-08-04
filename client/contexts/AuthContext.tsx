import { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { authApi, clearStoredAuth, getStoredTokens, setStoredAuth } from "@/services/api";

export interface User {
  id: string;
  email: string;
  name: string;
  phoneNumber?: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem("authUser");
    const savedTokens = getStoredTokens();

    if (savedUser && savedTokens?.accessToken) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        clearStoredAuth();
      }
    } else {
      clearStoredAuth();
    }
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const auth = await authApi.login(email, password);
      const loggedInUser = {
        id: auth.userId,
        email: auth.email,
        name: auth.fullName,
        phoneNumber: auth.phoneNumber,
        role: auth.role,
      };

      setUser(loggedInUser);
      setStoredAuth(loggedInUser, {
        accessToken: auth.accessToken,
        refreshToken: auth.refreshToken,
        tokenType: auth.tokenType,
      });

      return true;
    } catch (error) {
      console.error("Login failed", error);
      clearStoredAuth();
      setUser(null);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    clearStoredAuth();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};
