# 🏊 PoolBook — Swimming Pool Booking App

A simple, no-authentication swimming pool booking application built with **React + Vite** (frontend), **FastAPI** (backend), and **PostgreSQL** (database).

---

## Features

- 🔍 Browse & search pools by name or location
- 📅 Filter pools by date, time slot, and price range
- 🕐 View real-time available time slots
- 📋 Book pools with customer name, phone, party size, and special requests
- ✅ Instant booking confirmation with unique reference number
- 🔒 Slot availability managed with row-level locking (prevents double-booking)
- 📱 Fully responsive design — works on desktop, tablet, and mobile

---

## Project Structure

```
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI entry point + CORS
│   │   ├── config.py            # DB & server configuration
│   │   ├── database.py          # SQLAlchemy engine, session, Base
│   │   ├── models.py            # ORM models (SwimmingPool, TimeSlot, Booking, PoolFacility)
│   │   ├── schemas.py           # Pydantic request/response schemas
│   │   ├── seed.py              # Seed script with 6 pools, facilities, and 14-day slots
│   │   ├── routers/
│   │   │   ├── pools.py         # GET /api/pools, GET /api/pools/{id}, GET /api/pools/{id}/slots
│   │   │   └── bookings.py      # POST /api/bookings, GET /api/bookings/{id}
│   │   └── services/
│   │       ├── pool_service.py   # Pool listing, filtering, search logic
│   │       └── booking_service.py # Booking creation with transactional slot decrement
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.jsx              # Root component with React Router
│   │   ├── main.jsx             # Entry point
│   │   ├── api/api.js           # API helper functions
│   │   ├── components/          # Navbar, Footer, PoolCard, SearchBar, FilterPanel, SlotPicker, BookingForm
│   │   └── pages/               # Home, PoolDetails, Booking, Confirmation
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## Database Schema

| Table | Description |
|-------|-------------|
| `swimming_pools` | Pool name, location, description, image, rating, price_per_hour |
| `pool_facilities` | Facilities per pool (e.g., Changing Rooms, Parking, Kids Pool) |
| `time_slots` | Date/time slots with `total_slots` and `available_slots` counters |
| `bookings` | Customer bookings with `booking_ref`, status, and party details |

**Relationships:**
- `swimming_pools` 1→N `pool_facilities`
- `swimming_pools` 1→N `time_slots`
- `swimming_pools` 1→N `bookings`
- `time_slots` 1→N `bookings`

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/pools?search=&date=&start_time=&min_price=&max_price=&page=&page_size=` | List pools with search and filters |
| `GET` | `/api/pools/{id}` | Pool details + facilities + all slots |
| `GET` | `/api/pools/{id}/slots?date=YYYY-MM-DD` | Available time slots for a specific date |
| `POST` | `/api/bookings` | Create a booking (decrements slot with `SELECT ... FOR UPDATE`) |
| `GET` | `/api/bookings/{id}` | Booking confirmation details |

---

## Setup & Run

### Prerequisites

- **Node.js** 18+
- **Python** 3.10+
- **PostgreSQL** 14+

### 1. Clone & Setup Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate    # Windows
# source venv/bin/activate   # macOS/Linux

pip install -r requirements.txt 
```

### 2. Setup PostgreSQL

Create the database:
```sql
CREATE DATABASE pool_booking;
```

Default connection: `postgresql://postgres:postgres@localhost:5432/pool_booking`

Override via environment variable:
```bash
set DATABASE_URL=postgresql://user:password@host:5432/pool_booking
```

### 3. Seed Sample Data

```bash
cd backend
python -m app.seed
```

This creates 6 swimming pools with facilities and 14 days of time slots (6:00 AM – 8:00 PM, hourly).

### 4. Start Backend

```bash
cd backend
uvicorn app.main:app --reload --port 8000
```

API available at: **http://localhost:8000**
API docs at: **http://localhost:8000/docs**

### 5. Setup & Start Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend available at: **http://localhost:5173**

---

## Booking Flow

1. **Home Page** → Browse/search pools, apply filters
2. **Pool Details** → View facilities, pick a date, see available slots
3. **Booking Page** → Enter customer details, submit booking
4. **Confirmation Page** → View booking reference and full summary

The booking endpoint uses a **database transaction** with `SELECT ... FOR UPDATE` row-level locking on the time slot to ensure no two users can book the last remaining slot simultaneously.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite, React Router v6 |
| Backend | Python, FastAPI, SQLAlchemy 2.0, Pydantic v2 |
| Database | PostgreSQL (with row-level locking for booking safety) |
| Styling | Plain CSS with CSS custom properties (no framework dependency) |
