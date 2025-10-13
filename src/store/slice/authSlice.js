import { createSlice } from "@reduxjs/toolkit";
import { getOrRefreshImageToken } from "../action/authAction";

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: JSON.parse(localStorage.getItem("user")) || null,
    token: localStorage.getItem("token") || null,
    image_token: localStorage.getItem("image_token") || null,
    loading: false,
    error: null,
  },
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
    },
    setToken: (state, action) => {
      state.token = action.payload;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    clearAuth: (state) => {
      state.user = null;
      state.token = null;
      state.loading = false;
      state.error = null;
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getOrRefreshImageToken.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getOrRefreshImageToken.fulfilled, (state, action) => {
        state.loading = false;
        state.image_token = action.payload;
      })
      .addCase(getOrRefreshImageToken.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { setUser, setToken, setLoading, setError, clearAuth } =
  authSlice.actions;

export default authSlice.reducer;
