import { useState } from "react";
import {
  Alert,
  CircularProgress,
  IconButton,
  MenuItem,
  Select,
  Tooltip,
} from "@mui/material";
import RefreshOutlined from "@mui/icons-material/RefreshOutlined";

import {
  useGetBookingsQuery,
  useUpdateBookingStatusMutation,
} from "../../store/api/bookingsApi";
import type { BookingStatus } from "../../store/api/bookingsApi";
import { getApiErrorMessage } from "../../utils/apiError";
import { formatDateTime } from "../../utils/date";

const STATUSES: BookingStatus[] = [
  "new",
  "contacted",
  "completed",
  "cancelled",
];

export default function BookingsPanel({ period }: { period?: "upcoming" | "past" } = {}) {
  const [error, setError] = useState("");
  const { data: bookings = [], isLoading, isError, error: loadError, refetch } =
    useGetBookingsQuery();
  const [updateStatus] = useUpdateBookingStatusMutation();
  const visibleBookings = bookings.filter((booking) => {
    if (!period) return true;
    const past = booking.status === "completed" || booking.status === "cancelled" ||
      new Date(booking.preferredAt).getTime() < Date.now();
    return period === "past" ? past : !past;
  });

  const handleStatus = async (id: string, status: BookingStatus) => {
    setError("");
    try {
      await updateStatus({ id, status }).unwrap();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  return (
    <section className="md-panel">
      <div className="md-section-header">
        <div>
          <h3>{period === "past" ? "Past bookings" : "Scheduled demos"}</h3>
          <p className="md-hint" style={{ marginTop: 4 }}>
            Visitors who chose "Schedule for later". Contact them to confirm.
          </p>
        </div>

        <Tooltip title="Refresh">
          <IconButton onClick={() => refetch()}>
            <RefreshOutlined />
          </IconButton>
        </Tooltip>
      </div>

      {error && (
        <Alert severity="error" onClose={() => setError("")} sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}

      {isLoading ? (
        <div className="md-empty">
          <CircularProgress size={24} />
        </div>
      ) : isError ? (
        <Alert severity="error" sx={{ mt: 2 }}>
          {getApiErrorMessage(loadError)}
        </Alert>
      ) : visibleBookings.length === 0 ? (
        <div className="md-empty">
          <h3>No scheduled demos yet</h3>
          <p>Bookings from the website chatbot will appear here.</p>
        </div>
      ) : (
        <div className="md-table-wrap">
          <table className="md-table">
            <thead>
              <tr>
                <th>Preferred time</th>
                <th>Visitor</th>
                <th>Product</th>
                <th>Notes</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {visibleBookings.map((booking) => (
                <tr key={booking.id}>
                  <td>
                    <strong>{formatDateTime(booking.preferredAt)}</strong>
                    {booking.timezone && <small>Visitor's zone: {booking.timezone}</small>}
                  </td>
                  <td>
                    <strong>{booking.name}</strong>
                    <small>
                      <a href={`mailto:${booking.email}`}>{booking.email}</a>
                    </small>
                    {booking.phone && <small>{booking.phone}</small>}
                  </td>
                  <td>{booking.productName}</td>
                  <td>{booking.notes ?? "—"}</td>
                  <td>
                    <Select
                      size="small"
                      value={booking.status}
                      onChange={(e) =>
                        handleStatus(booking.id, e.target.value as BookingStatus)
                      }
                      sx={{ minWidth: 130, textTransform: "capitalize" }}
                    >
                      {STATUSES.map((status) => (
                        <MenuItem
                          key={status}
                          value={status}
                          sx={{ textTransform: "capitalize" }}
                        >
                          {status}
                        </MenuItem>
                      ))}
                    </Select>
                    {booking.confirmationSentAt && (
                      <small style={{ display: "block", marginTop: 4 }}>
                        Confirmation emailed
                      </small>
                    )}
                    {booking.reminderSentAt && (
                      <small style={{ display: "block" }}>
                        3-min reminder sent
                      </small>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
