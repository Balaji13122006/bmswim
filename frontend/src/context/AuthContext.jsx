import { createContext, useContext, useState, useEffect, useCallback } from "react";

const AuthContext = createContext(null);

const TOKEN_KEY = "poolbook_token";
const USER_KEY = "poolbook_user";

export function AuthProvider({ children }) {
    const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || null);
    const [username, setUsername] = useState(() => localStorage.getItem(USER_KEY) || null);
    const [userId, setUserId] = useState(() => localStorage.getItem("poolbook_user_id") || null);

    const isLoggedIn = !!token;

    const login = useCallback((accessToken, user, id) => {
        localStorage.setItem(TOKEN_KEY, accessToken);
        localStorage.setItem(USER_KEY, user);
        localStorage.setItem("poolbook_user_id", String(id));
        setToken(accessToken);
        setUsername(user);
        setUserId(String(id));
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        localStorage.removeItem("poolbook_user_id");
        setToken(null);
        setUsername(null);
        setUserId(null);
    }, []);

    return (
        <AuthContext.Provider value={{ token, username, userId, isLoggedIn, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used within AuthProvider");
    return ctx;
}
