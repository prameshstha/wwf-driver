import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchRunDetails,
  startRun,
} from "../../store/action/deliveryRunAction.js";
import { useDriverLocation } from "../../context/DriverLocationContext.jsx";
import MapView from "../map/MapView.jsx";
import { fromUTCToFullDateTime12h } from "../../utils/FormatDate.js";

export default function RunDetails() {
  const { runId } = useParams();
  const navigate = useNavigate();
  const {
    location,
    tracking,
    startTracking,
    stopTracking,
    flushToBackend,
    getDistanceMeters,
  } = useDriverLocation();

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [selectedDelivery, setSelectedDelivery] = useState(null);
  const { selectedRun } = useSelector((state) => state.deliveryRunStore);
  const dispatch = useDispatch();

  useEffect(() => {
    setLoading(true);
    const loadRun = () => {
      dispatch(fetchRunDetails(runId)).then((res) => {
        setLoading(false);
      });
    };

    loadRun();
  }, [runId]);

  const handleStartRun = async () => {
    setActionLoading(true);
    try {
      startTracking();
      const payload = {
        started_latitude: location.latitude,
        started_longitude: location.longitude,
      };
      dispatch(startRun({ runId, payload }));
    } catch (error) {
      alert(`Error starting run: ${error.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleCompleteRun = async () => {
    console.log(location);
    setActionLoading(true);
    try {
      const location = locationService.getCurrentLocation();
      const payload = {
        completed_latitude: location.latitude,
        completed_longitude: location.longitude,
      };
      await deliveryService.completeRun(runId, payload);
    } catch (error) {
      alert(`Error completing run: ${error.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusColor = (status) => {
    status = status.toLowerCase();
    switch (status) {
      case "assigned":
        return "status-assigned";
      case "in_progress":
        return "status-in_progress";
      case "completed":
        return "status-completed";
      case "failed":
        return "status-failed";
      case "returned":
        return "status-returned";
      default:
        return "status-pending";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading run details...</p>
        </div>
      </div>
    );
  }

  if (!selectedRun) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Run not found
          </h2>
          <button onClick={() => navigate("/")} className="btn-primary">
            Back to Runs
          </button>
        </div>
      </div>
    );
  }

  const canStartRun =
    selectedRun.status === "PENDING" && !selectedRun.start_time;
  const canCompleteRun =
    selectedRun.status === "IN_PROGRESS" &&
    selectedRun.start_time &&
    selectedRun.deliveries.every((d) => d.status === "COMPLETED");

  const deliverySortBySequence = [...(selectedRun.deliveries ?? [])].sort(
    (a, b) => (a.sequence || 0) - (b.sequence || 0)
  );
  const completedDeliveries = selectedRun.deliveries.filter(
    (d) => d.status === "COMPLETED"
  ).length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="px-4 py-4 flex items-center gap-4">
          <button
            onClick={() => navigate("/")}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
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
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Run #{selectedRun.id}
            </h1>
            <p className="text-gray-600 text-sm">
              {selectedRun.deliveries.length} deliveries • {completedDeliveries}{" "}
              completed
            </p>
          </div>
        </div>
      </div>

      {/* Map Section */}
      <div className="rounded shadow overflow-hidden ">
        <MapView
          origin={{
            latitude: selectedRun.origin_latitude,
            longitude: selectedRun.origin_longitude,
          }}
          stops={deliverySortBySequence}
          onMarkerClick={(stop) => {
            // no-op or open detail
            console.log("Clicked stop", stop);
            setSelectedDelivery(stop);
          }}
          polyline={selectedRun.meta?.polyline ?? null}
        />
      </div>

      {/* Run Status */}
      <div className="p-4">
        <div className="card mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <span className={getStatusColor(selectedRun.status)}>
                {selectedRun.status}
              </span>
              {selectedRun.started_at && (
                <span className="text-sm ">
                  Started at{" "}
                  <span className="bg-success-light text-success-dark px-2 py-1 rounded-lg">
                    {fromUTCToFullDateTime12h(selectedRun.started_at)}
                  </span>
                </span>
              )}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mb-4">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Progress</span>
              <span>
                {completedDeliveries}/{selectedRun.deliveries.length}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-success h-3 rounded-full transition-all duration-300"
                style={{
                  width: `${
                    (completedDeliveries / selectedRun.deliveries.length) * 100
                  }%`,
                }}
              ></div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            {canStartRun && (
              <button
                onClick={handleStartRun}
                disabled={actionLoading}
                className="btn-primary flex-1"
              >
                {actionLoading ? "Starting..." : "Start Run"}
              </button>
            )}
            {canCompleteRun && (
              <button
                onClick={handleCompleteRun}
                disabled={actionLoading}
                className="btn-primary flex-1"
              >
                {actionLoading ? "Completing..." : "Complete Run"}
              </button>
            )}
          </div>
        </div>

        {/* Deliveries List */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Deliveries
          </h2>
          <div className="space-y-3">
            {deliverySortBySequence.map((delivery, index) => (
              <div
                key={delivery.id}
                className={`card cursor-pointer hover:shadow-lg transition-all duration-200 ${
                  selectedDelivery?.id === delivery.id
                    ? "ring-2 ring-primary"
                    : ""
                }`}
                onClick={() => navigate(`/delivery/${delivery.id}`)}
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                        delivery.status === "COMPLETED"
                          ? "bg-success text-white"
                          : delivery.status === "IN_PROGRESS"
                          ? "bg-info text-white"
                          : delivery.status === "ASSIGNED"
                          ? "bg-warning text-white"
                          : delivery.status === "FAILED"
                          ? "bg-error text-white"
                          : delivery.status === "RETURNED"
                          ? "bg-gray-300 text-gray-800"
                          : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      {index + 1}
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-medium text-gray-900">
                          {delivery.order.shipping_address.contact_name}
                        </h3>
                        <p className="text-sm text-gray-600 truncate font-medium whitespace-pre-line">
                          {delivery.order.shipping_address.address_line1}
                          {delivery.order.shipping_address.address_line2
                            ? `\n${delivery.order.shipping_address.address_line2}`
                            : ""}
                          {"\n"}
                          {delivery.order.shipping_address.suburb}{" "}
                          {delivery.order.shipping_address.postcode}
                          {"\n"}
                          {delivery.order.shipping_address.country}
                        </p>
                      </div>
                      <span className={getStatusColor(delivery.status)}>
                        {delivery.status}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">
                        ${delivery.order.total_price.toFixed(2)} •{" "}
                        {delivery.order.items.length} items
                      </span>
                      <svg
                        className="w-5 h-5 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* Info box */}
      {selectedDelivery && (
        <div className="absolute bottom-4 left-4 right-4 bg-white rounded-xl shadow-lg p-4 z-20 border border-primary">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-gray-900">
              {selectedDelivery.order.shipping_address.contact_name}
            </h3>
            <span
              onClick={() => setSelectedDelivery(null)}
              className="cursor-pointer text-gray-500 hover:text-gray-700 text-xl font-bold hover:rotate-90 transition-transform hover:scale-110 hover:bg-slate-200 rounded-full w-6 h-6 flex items-center justify-center"
            >
              &times;
            </span>
          </div>

          <p className="text-sm text-gray-600 mb-2">
            {selectedDelivery.order.shipping_address.address_line1} ,{" "}
            {selectedDelivery.order.shipping_address.suburb} ,{" "}
            {selectedDelivery.order.shipping_address.postcode}
          </p>
          <div className="flex items-center gap-2">
            <span className={`status-${selectedDelivery.status}`}>
              {selectedDelivery.status.replace("-", " ")}
            </span>
            <span className="text-sm text-gray-500">
              ${selectedDelivery.order.total_price.toFixed(2)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
