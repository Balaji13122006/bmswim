import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { fetchMyBookings, cancelBooking } from "../api/api";
import { useAuth } from "../context/AuthContext";
import "./MyBookings.css";

function MyBookings() {
    const { token, isLoggedIn } = useAuth();
    const navigate = useNavigate();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [cancelling, setCancelling] = useState(null);

    useEffect(() => {
        if (!isLoggedIn) {
            navigate("/login");
            return;
        }
        loadBookings();
    }, [isLoggedIn]);

    const loadBookings = async () => {
        try {
            const data = await fetchMyBookings(token);
            setBookings(data);
        } catch {
            setError("Failed to load your bookings.");
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = async (bookingId) => {
        setCancelling(bookingId);
        try {
            await cancelBooking(bookingId);
            setBookings((prev) =>
                prev.map((b) => (b.id === bookingId ? { ...b, status: "cancelled" } : b))
            );
        } catch (err) {
            setError(err.message);
        } finally {
            setCancelling(null);
        }
    };

    if (loading) return <div className="page"><p className="loading">Loading...</p></div>;

    return (
        <div className="page my-bookings-page">
            <h1>My Bookings</h1>

            {error && <div className="error-msg">{error}</div>}

            {bookings.length === 0 ? (
                <div className="no-bookings">
                    <p>You have no bookings yet.</p>
                    <Link to="/" className="btn btn-primary">Browse Pools</Link>
                </div>
            ) : (
                <div className="bookings-list">
                    {bookings.map((b) => (
                        <div key={b.id} className={`booking-card ${b.status === "cancelled" ? "cancelled" : ""}`}>
                            <div className="booking-card-header">
                                <span className="booking-ref">Ref: {b.booking_ref}</span>
                                <span className={`status-badge ${b.status}`}>{b.status}</span>
                            </div>
                            <div className="booking-card-body">
                                <div className="booking-detail">
                                    <span className="label">Pool</span>
                                    <span className="value">{b.pool_name}</span>
                                </div>
                                <div className="booking-detail">
                                    <span className="label">Date</span>
                                    <span className="value">{b.date}</span>
                                </div>
                                <div className="booking-detail">
                                    <span className="label">Time</span>
                                    <span className="value">{b.start_time} - {b.end_time}</span>
                                </div>
                                <div className="booking-detail">
                                    <span className="label">People</span>
                                    <span className="value">{b.number_of_people}</span>
                                </div>
                                <div className="booking-detail">
                                    <span className="label">Total</span>
                                    <span className="value price">₹{Number(b.total_price).toFixed(0)}</span>
                                </div>
                            </div>
                            {b.status === "confirmed" && (
                                <div className="booking-card-actions">
                                    <button
                                        className="btn btn-outline cancel-btn"
                                        onClick={() => handleCancel(b.id)}
                                        disabled={cancelling === b.id}
                                    >
                                        {cancelling === b.id ? "Cancelling..." : "Cancel Booking"}
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default MyBookings;
