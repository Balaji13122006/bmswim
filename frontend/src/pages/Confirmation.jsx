import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { fetchBooking, cancelBooking } from "../api/api";
import "./Confirmation.css";

function Confirmation() {
    const { bookingId } = useParams();
    const navigate = useNavigate();
    const [booking, setBooking] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [cancelling, setCancelling] = useState(false);

    useEffect(() => {
        const load = async () => {
            try {
                const data = await fetchBooking(bookingId);
                setBooking(data);
            } catch {
                setError("Failed to load booking details.");
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [bookingId]);

    const handleCancel = async () => {
        if (!window.confirm("Are you sure you want to cancel this booking?")) return;
        setCancelling(true);
        try {
            const updated = await cancelBooking(bookingId);
            setBooking(updated);
        } catch (err) {
            setError(err.message);
        } finally {
            setCancelling(false);
        }
    };

    if (loading) return <div className="page"><p className="loading">Loading...</p></div>;
    if (error) return <div className="page"><p className="error-msg">{error}</p></div>;
    if (!booking) return <div className="page"><p className="error-msg">Booking not found.</p></div>;

    return (
        <div className="page confirmation-page">
            <div className="confirmation-card">
                <div className={`confirmation-header${booking.status === "cancelled" ? " cancelled" : ""}`}>
                    <span className="check-icon">{booking.status === "cancelled" ? "❌" : "✅"}</span>
                    <h1>{booking.status === "cancelled" ? "Booking Cancelled" : "Booking Confirmed!"}</h1>
                    <p className="booking-ref">Reference: <strong>{booking.booking_ref}</strong></p>
                </div>

                <div className="confirmation-details">
                    <div className="detail-row">
                        <span className="detail-label">Pool</span>
                        <span className="detail-value">{booking.pool_name}</span>
                    </div>
                    <div className="detail-row">
                        <span className="detail-label">Date</span>
                        <span className="detail-value">{booking.date}</span>
                    </div>
                    <div className="detail-row">
                        <span className="detail-label">Time Slot</span>
                        <span className="detail-value">{booking.start_time} - {booking.end_time}</span>
                    </div>
                    <div className="detail-row">
                        <span className="detail-label">Customer Name</span>
                        <span className="detail-value">{booking.customer_name}</span>
                    </div>
                    <div className="detail-row">
                        <span className="detail-label">Phone</span>
                        <span className="detail-value">{booking.phone}</span>
                    </div>
                    <div className="detail-row">
                        <span className="detail-label">Number of People</span>
                        <span className="detail-value">{booking.number_of_people}</span>
                    </div>
                    <div className="detail-row">
                        <span className="detail-label">Price per Hour</span>
                        <span className="detail-value">₹{Number(booking.price_per_hour).toFixed(0)}</span>
                    </div>
                    <div className="detail-row total">
                        <span className="detail-label">Total Amount</span>
                        <span className="detail-value">₹{Number(booking.total_price).toFixed(0)}</span>
                    </div>
                    {booking.special_requests && (
                        <div className="detail-row">
                            <span className="detail-label">Special Requests</span>
                            <span className="detail-value">{booking.special_requests}</span>
                        </div>
                    )}
                    <div className="detail-row">
                        <span className="detail-label">Status</span>
                        <span className={`status-badge ${booking.status}`}>{booking.status}</span>
                    </div>
                </div>

                <div className="confirmation-actions">
                    <button className="btn btn-primary" onClick={() => navigate("/")}>
                        Book Another Pool
                    </button>
                    {booking.status === "confirmed" && (
                        <button
                            className="btn btn-outline cancel-booking-btn"
                            onClick={handleCancel}
                            disabled={cancelling}
                        >
                            {cancelling ? "Cancelling..." : "Cancel This Booking"}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Confirmation;
