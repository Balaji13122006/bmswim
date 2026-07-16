import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

function Navbar() {
    const { isLoggedIn, username, logout } = useAuth();

    return (
        <nav className="navbar">
            <div className="navbar-inner container">
                <Link to="/" className="navbar-brand">
                    🏊 PoolBook
                </Link>
                <div className="navbar-links">
                    <Link to="/" className="nav-link">Home</Link>
                    {isLoggedIn ? (
                        <>
                            <Link to="/my-bookings" className="nav-link">My Bookings</Link>
                            <span className="nav-user">👤 {username}</span>
                            <button className="nav-link nav-logout" onClick={logout}>Logout</button>
                        </>
                    ) : (
                        <Link to="/login" className="nav-link">Sign In</Link>
                    )}
                </div>
            </div>
        </nav>
    );
}

export default Navbar;
