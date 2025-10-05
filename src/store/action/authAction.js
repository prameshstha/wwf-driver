import { createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api";

const base = "/system";

const loginApi = {
  login: (data) => api.post(`${base}/driver/login`, data),
  logout: () => api.post(`${base}/logout`),
  getProfile: () => api.get(`${base}/profile`),
};

export const login = createAsyncThunk(
  "auth/login",
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await loginApi.login(credentials);

      if (response.data.data.token) {
        localStorage.setItem("token", response.data.data.token);
      }
      if (response.data.data.user) {
        localStorage.setItem("user", JSON.stringify(response.data.data.user));
      }
      return response.data;
    } catch (error) {
      return rejectWithValue(error.error);
    }
  }
);

export const fetchUserProfile = createAsyncThunk(
  "auth/fetchProfile",
  async (_, { rejectWithValue }) => {
    try {
      const response = await loginApi.getProfile();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const logout = createAsyncThunk(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      await loginApi.logout();
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      return true;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);
