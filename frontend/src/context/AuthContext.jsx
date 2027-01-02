import { useEffect, useState, useCallback } from "react";
import { AuthContext } from "./authContext";

const api = import.meta.env.VITE_API_URL || "http://localhost:5001/api";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [verificationError, setVerificationError] = useState(null);

  const verifyUser = useCallback(async () => {
    setLoading(true);
    setVerificationError(null);
    try {
      const response = await fetch(`${api}/auth/verify`, {
        method: "GET",
        credentials: "include",
      });
      const data = await response.json().catch(() => null);
      if (response.status === 401) {
        setUser(null);
        return;
      }
      if (!response.ok || !data?.success) {
        throw new Error("Verification error.");
      }
      setUser(data.user);
    } catch (error) {
      console.error("Authentication verification failed:", error);
      setUser(null);
      setVerificationError(
        "Unable to verify your authentication. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    verifyUser();
  }, [verifyUser]);

  const login = (userData) => {
    setUser(userData);
    setVerificationError(null);
  };
  const logout = async () => {
    try {
      const response = await fetch(`${api}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.success) {
        throw new Error(data?.message || "Logout failed.");
      }
      setUser(null);
    } catch (error) {
      if (error instanceof TypeError) {
        throw new Error("Unable to connect to the server.");
      }
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, verificationError, verifyUser, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};