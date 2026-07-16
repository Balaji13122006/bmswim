const API_BASE = "http://localhost:8000";

export async function fetchPools({ search, date, start_time, min_price, max_price, page = 1, page_size = 12 } = {}) {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (date) params.set("date", date);
    if (start_time) params.set("start_time", start_time);
    if (min_price != null) params.set("min_price", min_price);
    if (max_price != null) params.set("max_price", max_price);
    params.set("page", page);
    params.set("page_size", page_size);

    const res = await fetch(`${API_BASE}/api/pools?${params.toString()}`);
    if (!res.ok) throw new Error("Failed to fetch pools");
    return res.json();
}

export async function fetchPoolDetail(id) {
    const res = await fetch(`${API_BASE}/api/pools/${id}`);
    if (!res.ok) throw new Error("Pool not found");
    return res.json();
}

export async function fetchPoolSlots(id, date) {
    const res = await fetch(`${API_BASE}/api/pools/${id}/slots?date=${date}`);
    if (!res.ok) throw new Error("Failed to fetch slots");
    return res.json();
}

export async function createBooking(data, token) {
    const headers = { "Content-Type": "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;
    const res = await fetch(`${API_BASE}/api/bookings`, {
        method: "POST",
        headers,
        body: JSON.stringify(data),
    });
    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "Booking failed");
    }
    return res.json();
}

export async function fetchBooking(id) {
    const res = await fetch(`${API_BASE}/api/bookings/${id}`);
    if (!res.ok) throw new Error("Booking not found");
    return res.json();
}

// ---------- Auth ----------

export async function loginUser(username, password) {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
    });
    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "Login failed");
    }
    return res.json();
}

export async function registerUser(username, password) {
    const res = await fetch(`${API_BASE}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
    });
    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "Registration failed");
    }
    return res.json();
}

export async function fetchMyBookings(token) {
    const res = await fetch(`${API_BASE}/api/bookings/my`, {
        headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error("Failed to fetch your bookings");
    return res.json();
}

export async function cancelBooking(bookingId) {
    const res = await fetch(`${API_BASE}/api/bookings/${bookingId}/cancel`, {
        method: "POST",
    });
    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "Cancellation failed");
    }
    return res.json();
}
