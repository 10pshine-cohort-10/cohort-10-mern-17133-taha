import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/authContext.js";

const ProtectedRoute = () => {
  const { user, loading, verificationError, verifyUser } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-600">Checking authentication...</p>
      </div>
    );
  }
  if (verificationError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <p className="text-gray-600">{verificationError}</p>
        <button
          onClick={verifyUser}
          className="rounded-md bg-black px-4 py-2 text-white hover:bg-gray-800"
        >
          Retry
        </button>
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
};

export default ProtectedRoute;