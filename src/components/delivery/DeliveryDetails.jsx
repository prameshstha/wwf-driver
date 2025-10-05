import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { deliveryService } from "../../services/deliveryService.js";
import { locationService } from "../../services/location/LocationService.js";
import SignatureCapture from "./SignatureCapture.jsx";
import PhotoCapture from "./PhotoCapture.jsx";
import { useDispatch, useSelector } from "react-redux";
import { fetchDelivery } from "../../store/action/deliveryRunAction.js";
import { isSuccessResponse } from "../../utils/utils.js";
import { fromUTCToShortMonthDate } from "../../utils/FormatDate.js";

export default function DeliveryDetails() {
  const { deliveryId } = useParams();
  const navigate = useNavigate();

  // const [delivery, setDelivery] = useState(null);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [showSignature, setShowSignature] = useState(false);
  const [showPhotos, setShowPhotos] = useState(false);
  const [signature, setSignature] = useState(null);
  const [photos, setPhotos] = useState([]);
  const dispatch = useDispatch();

  const { selectedRun, selectedDelivery } = useSelector(
    (s) => s.deliveryRunStore
  );

  useEffect(() => {
    const loadDelivery = () => {
      const deliveryData = deliveryService.getDelivery(deliveryId);
      dispatch(fetchDelivery(deliveryId)).then((res) => {
        if (isSuccessResponse(res)) {
        } else {
          console.log(res);
        }
      });
    };

    loadDelivery();
  }, [deliveryId]);

  const handleStartDelivery = async () => {
    setActionLoading(true);
    try {
      const location = await getCurrentLocation();
      await deliveryService.startDelivery(deliveryId, location);
    } catch (error) {
      alert(`Error starting delivery: ${error.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleCompleteDelivery = async () => {
    if (!signature) {
      setShowSignature(true);
      return;
    }

    setActionLoading(true);
    try {
      const location = await getCurrentLocation();
      await deliveryService.completeDelivery(
        deliveryId,
        location,
        signature,
        photos
      );
      navigate(-1); // Go back to previous page
    } catch (error) {
      alert(`Error completing delivery: ${error.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleNavigation = () => {
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const url = isIOS
      ? locationService.getAppleMapsUrl(
          selectedDelivery.latitude,
          selectedDelivery.longitude
        )
      : locationService.getGoogleMapsUrl(
          selectedDelivery.latitude,
          selectedDelivery.longitude
        );

    window.open(url, "_blank");
  };

  const handleCallCustomer = () => {
    const phone =
      selectedDelivery.order.shipping_address.contact_phone ??
      selectedDelivery.order.business.phone;
    window.open(`tel:${phone}`);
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
          <p className="text-gray-600">Loading delivery details...</p>
        </div>
      </div>
    );
  }

  if (!selectedDelivery) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Delivery not found
          </h2>
          <button onClick={() => navigate("/")} className="btn-primary">
            Back to Runs
          </button>
        </div>
      </div>
    );
  }

  const canStart =
    selectedDelivery.status === "PENDING" && selectedDelivery.delivered_at;
  const canGetDirections = true;
  const canComplete = selectedDelivery.status === "IN_PROGRESS";

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="px-4 py-4 flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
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
              {selectedDelivery.customerName}
            </h1>
            <p className="text-gray-600 text-sm">
              Order #{selectedDelivery.order.id}
            </p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Status Card */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <span className={getStatusColor(selectedDelivery.status)}>
              {selectedDelivery.status.replace("-", " ")}
            </span>
            <span className="text-sm text-gray-500">
              Est. {fromUTCToShortMonthDate(selectedDelivery.scheduled_for)}
            </span>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            {selectedDelivery.status === "pending" ? (
              <button
                onClick={handleStartDelivery}
                disabled={!canStart || actionLoading}
                className={`btn-primary col-span-2 ${
                  !canStart ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                {actionLoading ? "Starting..." : "Start Delivery"}
              </button>
            ) : (
              <>
                <button
                  onClick={handleNavigation}
                  disabled={!canGetDirections}
                  className="btn-outline"
                >
                  Directions
                </button>
                <button onClick={handleCallCustomer} className="btn-secondary">
                  Call Customer
                </button>
              </>
            )}
          </div>

          {canComplete && (
            <button
              onClick={handleCompleteDelivery}
              disabled={actionLoading}
              className="btn-primary w-full"
            >
              {actionLoading ? "Completing..." : "Complete Delivery"}
            </button>
          )}
        </div>

        {/* Customer Info */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Customer Information
          </h2>
          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-500">Name</p>
              <p className="font-medium">
                {selectedDelivery.order.shipping_address.contact_name}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Address</p>
              <p className="font-medium whitespace-pre-line">
                {selectedDelivery.order.shipping_address.address_line1}
                {selectedDelivery.order.shipping_address.address_line2
                  ? `\n${selectedDelivery.order.shipping_address.address_line2}`
                  : ""}
                {"\n"}
                {selectedDelivery.order.shipping_address.suburb}{" "}
                {selectedDelivery.order.shipping_address.postcode}
                {"\n"}
                {selectedDelivery.order.shipping_address.country}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Phone</p>
              <p className="font-medium">
                {selectedDelivery.order.shipping_address.contact_phone ??
                  selectedDelivery.order.business.phone}
              </p>
            </div>
            {selectedDelivery.notes && (
              <div>
                <p className="text-sm text-gray-500">Notes</p>
                <p className="font-medium text-warning">
                  {selectedDelivery.notes}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Order Items */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Order Items
          </h2>
          <div className="space-y-3">
            {selectedDelivery.order.items.map((item, index) => {
              const isKg = item.product.unit_id === 1;
              const quantity = isKg
                ? (item.dispatched_quantity / 1000).toFixed(2)
                : item.dispatched_quantity;
              const unitLabel = item.product.unit.code;

              return (
                <div
                  key={index}
                  className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0"
                >
                  <div>
                    <p className="font-medium">{item.product.name}</p>
                    <p className="text-sm text-gray-500">
                      Qty: {quantity} {unitLabel}
                    </p>
                  </div>
                  <p className="font-medium">
                    ${(item.unit_price / 100).toFixed(2)}
                  </p>
                </div>
              );
            })}

            <div className="flex justify-between items-center pt-3 border-t border-gray-200">
              <p className="text-lg font-semibold">Total</p>
              <p className="text-lg font-semibold text-primary">
                ${(selectedDelivery.order.total_price / 100).toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        {/* Delivery Proof Section */}
        {selectedDelivery.status === "in-progress" && (
          <div className="space-y-4">
            {/* Signature */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">
                  Signature
                </h2>
                {signature ? (
                  <button
                    onClick={() => setSignature(null)}
                    className="text-primary text-sm font-medium"
                  >
                    Clear
                  </button>
                ) : (
                  <button
                    onClick={() => setShowSignature(true)}
                    className="btn-outline px-4 py-2 text-sm"
                  >
                    Capture
                  </button>
                )}
              </div>

              {signature ? (
                <div className="border rounded-lg p-4 bg-gray-50">
                  <img
                    src={signature}
                    alt="Customer signature"
                    className="w-full h-32 object-contain"
                  />
                </div>
              ) : (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center text-gray-500">
                  No signature captured
                </div>
              )}
            </div>

            {/* Photos */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">
                  Delivery Photos
                </h2>
                <button
                  onClick={() => setShowPhotos(true)}
                  className="btn-outline px-4 py-2 text-sm"
                >
                  Add Photo
                </button>
              </div>

              {photos.length > 0 ? (
                <div className="grid grid-cols-2 gap-3">
                  {photos.map((photo, index) => (
                    <div key={index} className="relative">
                      <img
                        src={photo}
                        alt={`Delivery photo ${index + 1}`}
                        className="w-full h-32 object-cover rounded-lg"
                      />
                      <button
                        onClick={() =>
                          setPhotos(photos.filter((_, i) => i !== index))
                        }
                        className="absolute top-2 right-2 bg-danger text-white rounded-full p-1 w-6 h-6 flex items-center justify-center text-xs"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center text-gray-500">
                  No photos added
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {showSignature && (
        <SignatureCapture
          onSave={setSignature}
          onCancel={() => setShowSignature(false)}
        />
      )}

      {showPhotos && (
        <PhotoCapture
          onSave={(photo) => {
            setPhotos([...photos, photo]);
            setShowPhotos(false);
          }}
          onCancel={() => setShowPhotos(false)}
        />
      )}
    </div>
  );
}
