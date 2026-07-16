import { useState, useEffect } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import BookingForm from "../components/BookingForm";
import { fetchPoolDetail, createBooking } from "../api/api";
import { useAuth } from "../context/AuthContext";
import "./Booking.css";

function Booking() {
    const { poolId } = useParams();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { token } = useAuth();

    const slotId = searchParams.get("slot");
    const date = searchParams.get("date");

    const [pool, setPool] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const load = async () => {
            try {
                const data = await fetchPoolDetail(poolId);
                setPool(data);
            } catch {
                setError("Failed to load pool details.");
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [poolId]);

    // Find the selected slot from pool data
    const slot = pool?.slots?.find((s) => s.id === Number(slotId));

    const handleSubmit = async (formData) => {
        setSubmitting(true);
        setError("");
        try {
            const booking = await createBooking(formData, token);
            navigate(`/confirmation/${booking.id}`);
        } catch (err) {
            setError(err.message || "Booking failed. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="page"><p className="loading">Loading...</p></div>;
    if (error && !pool) return <div className="page"><p className="error-msg">{error}</p></div>;
    if (!pool) return <div className="page"><p className="error-msg">Pool not found.</p></div>;
    if (!slot) return <div className="page"><p className="error-msg">No slot selected. Please go back and choose a time slot.</p></div>;

    return (
        <div className="page booking-page">
            <button className="btn btn-outline back-btn" onClick={() => navigate(`/pool/${poolId}`)}>
                ← Back to Pool Details
            </button>

            <h1>Complete Your Booking</h1>

            <div className="booking-layout">
                <div className="booking-summary-card">
                    <h3>Booking Summary</h3>
                    <div className="summary-item">
                        <span className="summary-label">Pool</span>
                        <span className="summary-value">{pool.name}</span>
                    </div>
                    <div className="summary-item">
                        <span className="summary-label">Location</span>
                        <span className="summary-value">{pool.location}</span>
                    </div>
                    <div className="summary-item">
                        <span className="summary-label">Date</span>
                        <span className="summary-value">{date}</span>
                    </div>
                    <div className="summary-item">
                        <span className="summary-label">Time</span>
                        <span className="summary-value">{slot.start_time} - {slot.end_time}</span>
                    </div>
                    <div className="summary-item">
                        <span className="summary-label">Price</span>
                        <span className="summary-value price">₹{Number(pool.price_per_hour).toFixed(0)} / hour</span>
                    </div>
                </div>

                <div className="booking-form-card">
                    <h3>Your Details</h3>
                    {error && <div className="error-msg">{error}</div>}
                    <BookingForm
                        pool={pool}
                        slot={slot}
                        date={date}
                        onSubmit={handleSubmit}
                        loading={submitting}
                    />
                </div>
            </div>
        </div>
    );
}

export default Booking;
