import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);
const api = import.meta.env.VITE_API_URL || "http://localhost:5001/api";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const verifyUser = async () => {
      try {
        const response = await fetch(`${api}/auth/verify`, {
          method: "GET",
          credentials: "include",
        });
        const data = await response.json().catch(() => null);
        if (response.ok && data?.success) {
          setUser(data.user);
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error("Authentication verification failed:", error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    verifyUser();
  }, []);

  const login = (userData) => {
    setUser(userData);
  };
  const logout = async () => {
    const response = await fetch(`${api}/auth/logout`, {
      method: "POST",
      credentials: "include",
    });
    const data = await response.json().catch(() => null);
    if (!response.ok || !data?.success) {
      throw new Error(data?.message || "Logout failed.");
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
export const useAuth = () => {
  return useContext(AuthContext);
};
