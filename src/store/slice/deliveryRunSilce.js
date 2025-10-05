import { createSlice } from "@reduxjs/toolkit";
import {
  completeRun,
  fetchDelivery,
  fetchDeliveryRuns,
  fetchRunDetails,
  startRun,
  updateDeliveryStatus,
} from "../action/deliveryRunAction";

const deliveryRunSlice = createSlice({
  name: "deliveryRuns",
  initialState: {
    deliveryRuns: [],
    loading: false,
    error: null,
    deliveries: [],
    selectedRun: null,
    selectedDelivery: null,
  },
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    setDeliveryRuns: (state, action) => {
      state.data = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDeliveryRuns.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDeliveryRuns.fulfilled, (state, action) => {
        state.loading = false;
        state.deliveryRuns = action.payload.data;
      })
      .addCase(fetchDeliveryRuns.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
    builder
      .addCase(fetchRunDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRunDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedRun = action.payload.data;
      })
      .addCase(fetchRunDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
    builder
      .addCase(startRun.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(startRun.fulfilled, (state, action) => {
        state.loading = false;
        state.deliveries = action.payload;
      })
      .addCase(startRun.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
    builder
      .addCase(completeRun.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(completeRun.fulfilled, (state, action) => {
        state.loading = false;
        state.deliveries = action.payload;
      })
      .addCase(completeRun.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
    builder
      .addCase(fetchDelivery.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDelivery.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedDelivery = action.payload.data;
      })
      .addCase(fetchDelivery.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
    builder
      .addCase(updateDeliveryStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateDeliveryStatus.fulfilled, (state, action) => {
        state.loading = false;
        state.deliveries = action.payload;
      })
      .addCase(updateDeliveryStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { setLoading, setError, setDeliveryRuns } =
  deliveryRunSlice.actions;

export default deliveryRunSlice.reducer;
