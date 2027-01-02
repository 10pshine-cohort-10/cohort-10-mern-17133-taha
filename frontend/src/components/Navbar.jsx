
import { useState } from "react";
import { Search, LogOut, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { useAuth } from "../context/authContext.js";

const Navbar = ({ searchTerm, setSearchTerm }) => {
  const [showSearch, setShowSearch] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const userName = user?.name || user?.email?.split("@")[0] || "User";
  const initials = userName.slice(0, 2).toUpperCase();

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      toast.success("Logged out successfully.");
      navigate("/login", { replace: true });
    } catch (error) {
      toast.error(error.message || "Unable to log out.");
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-20 border-b border-gray-800 bg-black">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
        <h1 className="text-xl font-bold tracking-tight text-white">
          Notes App
        </h1>
        <div className="flex items-center gap-4">
          {showSearch && (
            <input
              type="text" placeholder="Search notes..."
              value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} autoFocus
              className="w-36 rounded-md border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white outline-none placeholder:text-gray-400 focus:border-white sm:w-52"
            />
          )}
          <button
            type="button"
            onClick={() => {
              setShowSearch(!showSearch);
              setSearchTerm("");
            }}
            className="text-gray-300 hover:text-white"
            aria-label={showSearch ? "Close search" : "Search notes"}
          >
            {showSearch ? <X size={21} /> : <Search size={21} />}
          </button>
          <div className="flex items-center gap-2 border-l border-gray-700 pl-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-sm font-semibold text-black">
              {initials}
            </div>
            <span className="hidden max-w-32 truncate text-sm font-medium text-gray-200 sm:block">
              {userName}
            </span>
          </div>
          <button
            type="button" onClick={handleLogout} disabled={loggingOut}
            className="text-gray-300 hover:text-white disabled:opacity-50"
            aria-label="Log out" title="Log out"
          >
            <LogOut size={19} />
          </button>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;