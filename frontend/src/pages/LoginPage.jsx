import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser, registerUser } from "../api/api";
import { useAuth } from "../context/AuthContext";
import "./LoginPage.css";

function LoginPage() {
    const [isRegister, setIsRegister] = useState(false);
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            const fn = isRegister ? registerUser : loginUser;
            const data = await fn(username, password);
            login(data.access_token, data.username, data.user_id);
            navigate("/");
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page login-page">
            <div className="login-card">
                <h2>{isRegister ? "Create Account" : "Sign In"}</h2>
                <p className="login-subtitle">
                    {isRegister ? "Register to save your bookings" : "Login to see your bookings"}
                </p>

                {error && <div className="error-msg">{error}</div>}

                <form onSubmit={handleSubmit} className="login-form">
                    <div className="form-group">
                        <label>Username</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Enter username"
                            required
                            minLength={3}
                        />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter password"
                            required
                            minLength={4}
                        />
                    </div>
                    <button type="submit" className="btn btn-primary login-btn" disabled={loading}>
                        {loading ? "Please wait..." : isRegister ? "Register" : "Sign In"}
                    </button>
                </form>

                <p className="login-toggle">
                    {isRegister ? "Already have an account?" : "Don't have an account?"}{" "}
                    <button
                        type="button"
                        className="toggle-btn"
                        onClick={() => { setIsRegister(!isRegister); setError(""); }}
                    >
                        {isRegister ? "Sign In" : "Register"}
                    </button>
                </p>

                <div className="login-hint">
                    <p>Test accounts:</p>
                    <code>alice / pass123</code>
                    <code>bob / pass123</code>
                    <code>charlie / pass123</code>
                </div>
            </div>
        </div>
    );
}

export default LoginPage;
