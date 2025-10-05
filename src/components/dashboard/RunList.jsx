import { useState, useEffect } from "react";
import { deliveryService } from "../../services/deliveryService.js";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchDeliveryRuns } from "../../store/action/deliveryRunAction.js";
import { useDriverLocation } from "../../context/DriverLocationContext.jsx";
import { fromUTCToTime12h } from "../../utils/FormatDate.js";

export default function RunList() {
  // const [deliveryRuns, setRuns] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { deliveryRuns, error } = useSelector((s) => s.deliveryRunStore);

  const {
    location,
    tracking,
    startTracking,
    stopTracking,
    flushToBackend,
    getDistanceMeters,
  } = useDriverLocation();

  useEffect(() => {
    // const loadRuns = () => {
    //   setRuns(deliveryService.getRuns());
    //   setLoading(false);
    // };

    // loadRuns();
    dispatch(fetchDeliveryRuns());

    const unsubscribe = deliveryService.subscribe((event, data) => {
      if (
        event === "run_started" ||
        event === "run_completed" ||
        event === "delivery_completed"
      ) {
        loadRuns();
      }
    });

    return unsubscribe;
  }, []);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (dateString === today.toISOString().split("T")[0]) {
      return "Today";
    } else if (dateString === yesterday.toISOString().split("T")[0]) {
      return "Yesterday";
    } else {
      return date.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
      });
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
          <p className="text-gray-600">Loading deliveryRuns...</p>
        </div>
      </div>
    );
  }

  const todaysRun = deliveryRuns.find((run) => {
    const runDate = run.scheduled_at.split(" ")[0]; // Get only the date part
    const todayDate = new Date().toISOString().split("T")[0]; // Today's date

    return runDate === todayDate;
  });
  const pastRuns = deliveryRuns.filter((run) => {
    const runDate = run.scheduled_at.split(" ")[0]; // Get only the date portion
    const todayDate = new Date().toISOString().split("T")[0]; // Today's date in YYYY-MM-DD
    return runDate !== todayDate;
  });
  const completedTodaysDeliveries =
    todaysRun?.deliveries?.filter((d) => d.status === "COMPLETED").length || 0;

  // console.log("todaysRun:", todaysRun);
  // console.log("pastRuns:", pastRuns);
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="px-4 py-6">
          <h1 className="text-2xl font-bold text-gray-900">Delivery Runs</h1>
          <p className="text-gray-600 mt-1">Manage your delivery schedule</p>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Today's Run */}
        {todaysRun && (
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Today's Run
            </h2>
            <div
              className="card cursor-pointer hover:shadow-lg transition-shadow duration-200"
              onClick={() => navigate(`/run/${todaysRun.id}`)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-semibold text-gray-900">
                      Run #{todaysRun.id}
                    </h3>
                    <span className={getStatusColor(todaysRun.status)}>
                      {todaysRun.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-500">Deliveries</p>
                      <p className="text-lg font-medium">
                        {completedTodaysDeliveries}/
                        {todaysRun.deliveries.length}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Progress</p>
                      <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                        <div
                          className="bg-primary h-2 rounded-full transition-all duration-300"
                          style={{
                            width: `${
                              (completedTodaysDeliveries /
                                todaysRun.deliveries.length) *
                              100
                            }%`,
                          }}
                        ></div>
                      </div>
                    </div>
                  </div>

                  {todaysRun.started_at && (
                    <div className="text-sm text-gray-600">
                      Started at {fromUTCToTime12h(todaysRun.started_at)}
                      {todaysRun.completed_at &&
                        ` - ${fromUTCToTime12h(todaysRun.completed_at)}`}
                    </div>
                  )}
                </div>

                <div className="text-primary">
                  <svg
                    className="w-6 h-6"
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
        )}

        {/* Past Runs */}
        {pastRuns.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Past Runs
            </h2>
            <div className="space-y-4">
              {pastRuns.map((run) => (
                <div
                  key={run.id}
                  className="card cursor-pointer hover:shadow-lg transition-shadow duration-200"
                  onClick={() => navigate(`/run/${run.id}`)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-medium text-gray-900">
                          Run #{run.id}
                        </h3>
                        <span className={getStatusColor(run.status)}>
                          {run.status}
                        </span>
                      </div>

                      <p className="text-gray-600 mb-2">
                        {formatDate(run.scheduled_at)}
                      </p>

                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span>{run.deliveries.length} deliveries</span>
                        {run.started_at && run.completed_at && (
                          <span>
                            {fromUTCToTime12h(run.started_at)}
                            {run.completed_at &&
                              ` - ${fromUTCToTime12h(run.completed_at)}`}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-gray-400">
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
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {deliveryRuns.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2 2v-5m16 0H4"
                />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No deliveryRuns available
            </h3>
            <p className="text-gray-500">
              Check back later for new delivery assignments.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
