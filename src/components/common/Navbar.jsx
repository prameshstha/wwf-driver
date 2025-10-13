import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useDriverLocation } from "../../context/DriverLocationContext";
import { useNavigate } from "react-router-dom";
import { clearAuth } from "../../store/slice/authSlice";
import { storage } from "../../utils/storage";
import { toast } from "sonner";

const Navbar = () => {
  const { user } = useSelector((state) => state.authStore);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    location,
    tracking,
    startTracking,
    stopTracking,
    flushToBackend,
    getDistanceMeters,
  } = useDriverLocation();

  const handleLogout = useCallback(() => {
    // stop any background tracking
    stopTracking();
    // clear all persistent auth
    storage.clearAuth();
    // clear redux
    dispatch(clearAuth());
    // force navigate to login and replace history so back button won't go back
    navigate("/login", { replace: true });
    toast.success("Logged out");
  }, [dispatch, navigate]);

  // Ensure location tracking is stopped when app unmounts (safety)
  useEffect(() => {
    return () => {
      stopTracking();
    };
  }, []);

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
      <div className="px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <svg
              className="w-5 h-5 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2 2v-5m16 0H4"
              />
            </svg>
          </div>
          <div>
            <h1 className="font-semibold text-gray-900">WWF Delivery</h1>
            <p className="text-xs text-gray-600">{user?.name}</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
          title="Logout"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
            />
          </svg>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
