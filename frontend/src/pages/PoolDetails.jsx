import { useState, useEffect } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import SlotPicker from "../components/SlotPicker";
import { fetchPoolDetail, fetchPoolSlots } from "../api/api";
import "./PoolDetails.css";

const POOL_COLORS = [
    "linear-gradient(135deg, #0077b6, #00b4d8)",
    "linear-gradient(135deg, #023e8a, #48cae4)",
    "linear-gradient(135deg, #0096c7, #90e0ef)",
    "linear-gradient(135deg, #0077b6, #caf0f8)",
    "linear-gradient(135deg, #03045e, #00b4d8)",
    "linear-gradient(135deg, #023e8a, #ade8f4)",
];

function PoolDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const [pool, setPool] = useState(null);
    const [slots, setSlots] = useState([]);
    const [selectedDate, setSelectedDate] = useState(searchParams.get("date") || "");
    const [selectedSlotId, setSelectedSlotId] = useState(null);
    const [selectedSlot, setSelectedSlot] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const load = async () => {
            try {
                const data = await fetchPoolDetail(id);
                setPool(data);
            } catch {
                setError("Failed to load pool details.");
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [id]);

    useEffect(() => {
        if (!selectedDate || !id) return;
        const loadSlots = async () => {
            try {
                const data = await fetchPoolSlots(id, selectedDate);
                setSlots(data.slots);
                setSelectedSlotId(null);
                setSelectedSlot(null);
            } catch {
                setError("Failed to load slots.");
            }
        };
        loadSlots();
    }, [id, selectedDate]);

    const handleBookNow = () => {
        if (!selectedSlot) return;
        navigate(`/booking/${id}?slot=${selectedSlot.id}&date=${selectedDate}`);
    };

    if (loading) return <div className="page"><p className="loading">Loading...</p></div>;
    if (error) return <div className="page"><p className="error-msg">{error}</p></div>;
    if (!pool) return <div className="page"><p className="error-msg">Pool not found.</p></div>;

    return (
        <div className="page pool-detail-page">
            <button className="btn btn-outline back-btn" onClick={() => navigate("/")}>
                ← Back to Listings
            </button>

            <div className="pool-detail-header">
                <div className="pool-detail-image" style={{ background: POOL_COLORS[(pool.id - 1) % POOL_COLORS.length] }}>
                    <img
                        src={pool.image_url}
                        alt={pool.name}
                        onError={(e) => { e.target.style.display = "none"; }}
                    />
                    <span className="pool-placeholder-emoji">🏊</span>
                    <span className="pool-detail-rating">⭐ {pool.rating}</span>
                </div>
                <div className="pool-detail-info">
                    <h1>{pool.name}</h1>
                    <p className="pool-detail-location">📍 {pool.location}</p>
                    <p className="pool-detail-desc">{pool.description}</p>
                    <p className="pool-detail-price">
                        <strong>₹{Number(pool.price_per_hour).toFixed(0)}</strong> / hour
                    </p>
                </div>
            </div>

            <div className="facilities-section">
                <h3>Facilities</h3>
                <div className="facility-tags">
                    {pool.facilities?.map((f, i) => (
                        <span key={i} className="facility-tag-large">{f}</span>
                    ))}
                </div>
            </div>

            <div className="booking-section">
                <h3>Book a Slot</h3>
                <div className="date-picker-row">
                    <label>Select Date:</label>
                    <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="date-input"
                        min={new Date().toISOString().split("T")[0]}
                    />
                </div>

                {selectedDate && (
                    <SlotPicker
                        slots={slots}
                        selectedSlotId={selectedSlotId}
                        onSelect={(slot) => {
                            setSelectedSlotId(slot.id);
                            setSelectedSlot(slot);
                        }}
                    />
                )}

                {selectedSlot && (
                    <button className="btn btn-primary book-now-btn" onClick={handleBookNow}>
                        Book Now — {selectedSlot.start_time} - {selectedSlot.end_time}
                    </button>
                )}
            </div>
        </div>
    );
}

export default PoolDetails;
