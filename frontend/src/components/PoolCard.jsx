import { Link } from "react-router-dom";
import "./PoolCard.css";

const POOL_COLORS = [
    "linear-gradient(135deg, #0077b6, #00b4d8)",
    "linear-gradient(135deg, #023e8a, #48cae4)",
    "linear-gradient(135deg, #0096c7, #90e0ef)",
    "linear-gradient(135deg, #0077b6, #caf0f8)",
    "linear-gradient(135deg, #03045e, #00b4d8)",
    "linear-gradient(135deg, #023e8a, #ade8f4)",
];

function PoolCard({ pool }) {
    const bgGradient = POOL_COLORS[(pool.id - 1) % POOL_COLORS.length];

    return (
        <div className="pool-card">
            <div className="pool-card-image" style={{ background: bgGradient }}>
                <img
                    src={pool.image_url}
                    alt={pool.name}
                    onError={(e) => { e.target.style.display = "none"; }}
                />
                <span className="pool-placeholder-emoji">🏊</span>
                <span className="pool-rating">⭐ {pool.rating}</span>
            </div>
            <div className="pool-card-body">
                <h3 className="pool-name">{pool.name}</h3>
                <p className="pool-location">📍 {pool.location}</p>
                <p className="pool-description">
                    {pool.description?.length > 100
                        ? pool.description.slice(0, 100) + "..."
                        : pool.description}
                </p>
                <div className="pool-facilities">
                    {pool.facilities?.slice(0, 3).map((f, i) => (
                        <span key={i} className="facility-tag">{f}</span>
                    ))}
                    {pool.facilities?.length > 3 && (
                        <span className="facility-tag">+{pool.facilities.length - 3}</span>
                    )}
                </div>
                <div className="pool-card-footer">
                    <span className="pool-price">₹{Number(pool.price_per_hour).toFixed(0)}/hr</span>
                    <Link to={`/pool/${pool.id}`} className="btn btn-primary btn-sm">View Details</Link>
                </div>
            </div>
        </div>
    );
}

export default PoolCard;
