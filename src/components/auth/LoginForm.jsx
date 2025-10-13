// src/components/auth/LoginForm.jsx
// Improved login handling: await dispatch, persist to storage, update redux and navigate.
import { useState } from "react";
import { useDispatch } from "react-redux";
import { getOrRefreshImageToken, login } from "../../store/action/authAction";
import { isSuccessResponse } from "../../utils/utils";
import { useNavigate } from "react-router-dom";
import { storage } from "../../utils/storage";
import { setToken, setUser } from "../../store/slice/authSlice";

export default function LoginForm() {
  const [formData, setFormData] = useState({
    email: "pramesh@pramesh.com",
    password: "123456",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      dispatch(login(formData)).then((res) => {
        if (isSuccessResponse(res)) {
          const payload = res.payload || {};
          const token =
            payload.token ||
            payload.accessToken ||
            (payload.data && payload.data.token);
          const user = payload.user || (payload.data && payload.data.user);

          // Persist to localStorage using our helper so App can rehydrate reliably
          if (token) storage.set("token", token);
          if (user) storage.set("user", user);

          // Make sure redux has the values (safe if your thunk already does this)
          if (token) dispatch(setToken(token));
          if (user) dispatch(setUser(user));
          dispatch(getOrRefreshImageToken(user.id));
          // navigate to dashboard and replace history to prevent going back to login
          navigate("/", { replace: true });
        } else {
          setMessage(res?.payload || "Login failed. Please try again.");
        }
      });
      // your login thunk likely returns an object like { payload: { token, user } }
    } catch (err) {
      setMessage(err?.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) =>
    setFormData((p) => ({ ...p, [e.target.name]: e.target.value }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary rounded-xl flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-8 h-8 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2 2v-5m16 0H4m16 0l-2-2m-2 2l2-2M4 13l2-2m-2 2l2 2"
              />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            WWF Delivery
          </h1>
          <p className="text-gray-600">Driver Portal</p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* email / password inputs (same as you already had) */}{" "}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Email Address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                placeholder="Enter your email"
              />
            </div>
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Password
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                placeholder="Enter your password"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary"
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              {message || "Demo credentials are pre-filled"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
