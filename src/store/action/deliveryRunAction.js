import { createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api";

const base = "/system/delivery/driver";

const deliveryApi = {
  listRuns: (params) => api.get(`${base}/runs?${new URLSearchParams(params)}`),
  getRun: (id) => api.get(`${base}/runs/${id}`),
  listPendingDeliveries: (params) =>
    api.get(`${base}/pending?${new URLSearchParams(params)}`),
  startDeliveryRun: (run_id, data) =>
    api.post(`${base}/runs/${run_id}/start`, data),
  completeDeliveryRun: (run_id, data) =>
    api.post(`${base}/runs/${run_id}/complete`, data),
  getDelivery: (delivery_id) => api.get(`${base}/deliveries/${delivery_id}`),
  updateDeliveryStatus: (delivery_id, data) =>
    api.post(`${base}/deliveries/${delivery_id}/status`, data),
};

export const fetchDeliveryRuns = createAsyncThunk(
  "deliveryRuns/fetch",
  async (params, { rejectWithValue }) => {
    try {
      const response = await deliveryApi.listRuns(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchRunDetails = createAsyncThunk(
  "deliveryRuns/fetchDetails",
  async (runId, { rejectWithValue }) => {
    try {
      const response = await deliveryApi.getRun(runId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const startRun = createAsyncThunk(
  "deliveryRuns/start",
  async ({ runId, location }, { rejectWithValue }) => {
    try {
      const response = await deliveryApi.startDeliveryRun(runId, { location });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const completeRun = createAsyncThunk(
  "deliveryRuns/complete",
  async ({ runId, location }, { rejectWithValue }) => {
    try {
      const response = await deliveryApi.completeDeliveryRun(runId, {
        location,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateDeliveryStatus = createAsyncThunk(
  "deliveryRuns/updateDeliveryStatus",
  async ({ deliveryId, status, location }, { rejectWithValue }) => {
    try {
      const response = await deliveryApi.updateDeliveryStatus(deliveryId, {
        status,
        location,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchDelivery = createAsyncThunk(
  "deliveryRuns/fetchDelivery",
  async (deliveryId, { rejectWithValue }) => {
    try {
      const response = await deliveryApi.getDelivery(deliveryId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);
