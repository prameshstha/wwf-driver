import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import { Provider, useSelector } from "react-redux";
import { store } from "./store/index.js";
import { BrowserRouter as Router } from "react-router-dom";
import { DriverLocationProvider } from "@/context/DriverLocationContext";

// ✅ Define this BEFORE rendering
// ✅ Custom wrapper to connect Redux → DriverLocationProvider
function AppWithDriverLocation() {
  const { user, token } = useSelector((s) => s.authStore);
  const { selectedRun, selectedDelivery } = useSelector(
    (s) => s.deliveryRunStore
  );

  // 🚫 Skip tracking if not logged in
  if (!user || !token) {
    return <App />;
  }
  // ✅ Wrap App with DriverLocationProvider when user is logged in
  return (
    <DriverLocationProvider driverId={user.id} authToken={token}>
      <App />
    </DriverLocationProvider>
  );
}
// ✅ Now render everything safely once
// ✅ Prevent double `createRoot` during hot reload
const container = document.getElementById("root");

if (!container._root) {
  const root = createRoot(container);
  container._root = root; // prevent re-creating root on hot reload
  root.render(
    <StrictMode>
      <Provider store={store}>
        <Router>
          <AppWithDriverLocation />
        </Router>
      </Provider>
    </StrictMode>
  );
}
