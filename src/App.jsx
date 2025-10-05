// src/App.jsx
import React, { useEffect, useState, useCallback } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import LoginForm from "./components/auth/LoginForm.jsx";
import RunList from "./components/dashboard/RunList.jsx";
import RunDetails from "./components/dashboard/RunDetails.jsx";
import DeliveryDetails from "./components/delivery/DeliveryDetails.jsx";
import { deliveryService } from "./services/deliveryService.js";
import ErrorBoundary from "./components/common/ErrorBoundary.jsx";
import { clearAuth, setToken, setUser } from "./store/slice/authSlice.js";
import { toast, Toaster } from "sonner";
import {
  ProtectedRoute,
  PublicRoute,
} from "./components/common/ProtectedRoute.jsx";
import PageNotFound from "./components/common/PageNotfound.jsx";
import Navbar from "./components/common/Navbar.jsx";
import { storage } from "./utils/storage";

function App() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token, user } = useSelector((s) => s.authStore || {});
  const [loading, setLoading] = useState(true);

  // Hydrate redux from localStorage once on app mount
  useEffect(() => {
    const tokenFromStorage = storage.get("token");
    const userFromStorage = storage.get("user");
    if (tokenFromStorage && userFromStorage) {
      dispatch(setToken(tokenFromStorage));
      dispatch(setUser(userFromStorage));
    }
    setLoading(false);
  }, [dispatch]);

  // Ensure location tracking is stopped when app unmounts (safety)
  useEffect(() => {
    return () => {
      deliveryService.stopLocationTracking?.();
    };
  }, []);

  const handleLogout = useCallback(() => {
    // stop any background tracking
    deliveryService.stopLocationTracking?.();
    // clear all persistent auth
    storage.clearAuth();
    // clear redux
    dispatch(clearAuth());
    // force navigate to login and replace history so back button won't go back
    navigate("/login", { replace: true });
    toast.success("Logged out");
  }, [dispatch, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <Toaster
        position="top-right"
        duration={2500}
        closeButton
        richColors
        toastOptions={{
          classNames: { toast: "focus:outline-none focus:ring-0" },
        }}
      />

      <div className="min-h-screen bg-gray-50">
        {/* show Navbar only when authenticated */}
        {user ? <Navbar handleLogout={handleLogout} /> : null}

        <main className="pb-safe">
          <Routes>
            <Route element={<PublicRoute />}>
              <Route path="/login" element={<LoginForm />} />
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route path="/" element={<RunList />} />
              <Route path="/run/:runId" element={<RunDetails />} />
              <Route
                path="/delivery/:deliveryId"
                element={<DeliveryDetails />}
              />
              <Route path="*" element={<PageNotFound />} />
            </Route>
          </Routes>
        </main>
      </div>
    </ErrorBoundary>
  );
}

export default App;
