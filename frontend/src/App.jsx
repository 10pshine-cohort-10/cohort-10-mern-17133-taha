import { BrowserRouter, Routes, Route, Navigate, useNavigate} from "react-router-dom";
import { Toaster, toast } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import { useAuth } from "../context/authContext.js";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";

function ProtectedPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = async () => {
    try {
      await logout();
      toast.success("Logged out successfully.");
      navigate("/login", { replace: true });
    } catch (error) {
      toast.error(error.message || "Unable to log out.");
    }
  };

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold">you are authenticated.</h1>
      <button
        onClick={handleLogout}
        className="mt-4 rounded-md bg-black px-4 py-2 text-white hover:bg-gray-800"
      >
        Log out
      </button>
    </main>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-center" />
        <Routes>
          <Route element={<PublicRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
          </Route>
          <Route element={<ProtectedRoute />}>
            <Route
              path="/home"
              element={<ProtectedPage />}
            />
          </Route>
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;