import { configureStore } from "@reduxjs/toolkit";
import authSlice from "./slice/authSlice";
import deliveryRunSlice from "./slice/deliveryRunSilce";

export const store = configureStore({
  reducer: {
    authStore: authSlice,
    deliveryRunStore: deliveryRunSlice,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware(),
  devTools: process.env.NODE_ENV !== "production",
});
