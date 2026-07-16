# Swimming Pool Booking App — Implementation Plan

## 1. Project Overview

A no-authentication Swimming Pool Booking App where users can browse pools, search/filter, check availability, and make bookings. Built with React + Vite (frontend), FastAPI (backend), and PostgreSQL (database).

---

## 2. Folder Structure

```
c:/AIWORKS/
├── plans/                          # Planning documents
│   └── implementation-plan.md
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                 # FastAPI entry point, CORS config
│   │   ├── config.py               # DB connection, env settings
│   │   ├── database.py             # SQLAlchemy engine, session, Base
│   │   ├── models.py               # SQLAlchemy ORM models
│   │   ├── schemas.py              # Pydantic request/response schemas
│   │   ├── routers/
│   │   │   ├── __init__.py
│   │   │   ├── pools.py            # /api/pools endpoints
│   │   │   └── bookings.py         # /api/bookings endpoints
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   ├── pool_service.py     # Business logic for pools
│   │   │   └── booking_service.py  # Booking logic & slot management
│   │   └── seed.py                 # Seed script for sample data
│   ├── requirements.txt
│   └── alembic/                    # DB migrations (optional, can use raw SQL)
│       └── ...
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── public/
│   │   └── images/                 # Static pool images
│   └── src/
│       ├── main.jsx                # React entry point
│       ├── App.jsx                 # Root component + routing
│       ├── App.css                 # Global styles
│       ├── api/
│       │   └── api.js              # Axios/fetch wrapper for backend calls
│       ├── components/
│       │   ├── Navbar.jsx          # Top navigation bar
│       │   ├── Navbar.css
│       │   ├── PoolCard.jsx        # Pool listing card
│       │   ├── PoolCard.css
│       │   ├── SearchBar.jsx       # Search by name/location
│       │   ├── SearchBar.css
│       │   ├── FilterPanel.jsx     # Filter by date, time slot, price
│       │   ├── FilterPanel.css
│       │   ├── BookingForm.jsx     # Booking input form
│       │   ├── BookingForm.css
│       │   ├── SlotPicker.jsx      # Date/time slot selection
│       │   ├── SlotPicker.css
│       │   └── Footer.jsx
│       ├── pages/
│       │   ├── Home.jsx            # Pool listings + search + filters
│       │   ├── Home.css
│       │   ├── PoolDetails.jsx     # Single pool details + availability
│       │   ├── PoolDetails.css
│       │   ├── Booking.jsx         # Booking form page
│       │   ├── Booking.css
│       │   ├── Confirmation.jsx    # Booking confirmation page
│       │   └── Confirmation.css
│       └── index.css               # Global/reset styles
└── README.md
```

---

## 3. Database Schema

### Table: `swimming_pools`
| Column       | Type         | Constraints          | Description                  |
|-------------|-------------|---------------------|------------------------------|
| id          | SERIAL       | PK                  | Auto-increment pool ID       |
| name        | VARCHAR(200) | NOT NULL            | Pool name                    |
| location    | VARCHAR(300) | NOT NULL            | Address / area               |
| description | TEXT         |                     | Detailed description         |
| image_url   | VARCHAR(500) |                     | Path or URL to image         |
| rating      | DECIMAL(2,1) | DEFAULT 0.0         | Average rating (0.0-5.0)    |
| price_per_hour | DECIMAL(8,2)| NOT NULL            | Base hourly rate             |
| created_at  | TIMESTAMP    | DEFAULT NOW()       | Record creation timestamp    |

### Table: `pool_facilities`
| Column        | Type         | Constraints                  | Description                         |
|--------------|-------------|-----------------------------|-------------------------------------|
| id           | SERIAL       | PK                          | Auto-increment ID                   |
| pool_id      | INTEGER      | FK → swimming_pools.id      | Belongs to pool                     |
| facility_name| VARCHAR(100) | NOT NULL                    | e.g., "Changing Rooms", "Parking"   |

### Table: `time_slots`
| Column          | Type         | Constraints                  | Description                       |
|----------------|-------------|-----------------------------|-----------------------------------|
| id             | SERIAL       | PK                          | Auto-increment ID                  |
| pool_id        | INTEGER      | FK → swimming_pools.id      | Belongs to pool                    |
| date           | DATE         | NOT NULL                    | Booking date                       |
| start_time     | TIME         | NOT NULL                    | e.g., "09:00"                      |
| end_time       | TIME         | NOT NULL                    | e.g., "10:00"                      |
| total_slots    | INTEGER      | NOT NULL                    | Max concurrent bookings            |
| available_slots| INTEGER      | NOT NULL                    | Remaining slots (decremented)      |

**UNIQUE constraint** on `(pool_id, date, start_time, end_time)`.

### Table: `bookings`
| Column           | Type         | Constraints                  | Description                      |
|-----------------|-------------|-----------------------------|----------------------------------|
| id              | SERIAL       | PK                          | Auto-increment booking ID        |
| pool_id         | INTEGER      | FK → swimming_pools.id      | Pool booked                      |
| time_slot_id    | INTEGER      | FK → time_slots.id          | Chosen time slot                 |
| customer_name   | VARCHAR(200) | NOT NULL                    | Customer's full name             |
| phone           | VARCHAR(20)  | NOT NULL                    | Contact number                   |
| number_of_people| INTEGER      | NOT NULL                    | Party size                       |
| special_requests| TEXT         |                             | Any special requirements         |
| booking_ref     | VARCHAR(20)  | UNIQUE, NOT NULL            | Human-readable reference (e.g., "BK-XXXXX") |
| status          | VARCHAR(20)  | DEFAULT 'confirmed'         | confirmed / cancelled             |
| created_at      | TIMESTAMP    | DEFAULT NOW()               | When booking was made             |

### Entity Relationship Diagram (Text)

```
swimming_pools (1) ────< (N) pool_facilities
swimming_pools (1) ────< (N) time_slots
swimming_pools (1) ────< (N) bookings
time_slots (1) ──────< (N) bookings
```

---

## 4. API Endpoints

| Method | Path | Description | Query Params | Request Body |
|--------|------|-------------|--------------|--------------|
| GET | `/api/pools` | List pools with search & filter | `?search=`, `?date=`, `?start_time=`, `?min_price=`, `?max_price=` | — |
| GET | `/api/pools/{id}` | Pool details + facilities | — | — |
| GET | `/api/pools/{id}/slots` | Available time slots for a pool on a date | `?date=YYYY-MM-DD` | — |
| POST | `/api/bookings` | Create a new booking | — | `{pool_id, time_slot_id, customer_name, phone, number_of_people, special_requests}` |
| GET | `/api/bookings/{id}` | Get booking details (confirmation) | — | — |

### Response Shapes (Pydantic Schemas)

**GET /api/pools** → `PaginatedPoolList`
```json
{
  "pools": [
    {
      "id": 1,
      "name": "Blue Lagoon",
      "location": "Downtown",
      "description": "...",
      "image_url": "/images/pool1.jpg",
      "rating": 4.5,
      "price_per_hour": 25.00,
      "facilities": ["Changing Rooms", "Parking", "Kids Pool"]
    }
  ],
  "total": 20,
  "page": 1,
  "page_size": 12
}
```

**GET /api/pools/{id}** → `PoolDetail`
```json
{
  "id": 1,
  "name": "Blue Lagoon",
  "location": "Downtown",
  "description": "...",
  "image_url": "/images/pool1.jpg",
  "rating": 4.5,
  "price_per_hour": 25.00,
  "facilities": ["Changing Rooms", "Parking", "Kids Pool", "Lockers"],
  "slots": [
    {
      "id": 101,
      "date": "2026-07-20",
      "start_time": "09:00",
      "end_time": "10:00",
      "available_slots": 4
    }
  ]
}
```

**GET /api/pools/{id}/slots?date=2026-07-20** → `SlotList`
```json
{
  "pool_id": 1,
  "date": "2026-07-20",
  "slots": [
    {"id": 101, "start_time": "09:00", "end_time": "10:00", "available_slots": 4},
    {"id": 102, "start_time": "10:00", "end_time": "11:00", "available_slots": 2}
  ]
}
```

**POST /api/bookings** → `BookingResponse`
```json
// Request
{
  "pool_id": 1,
  "time_slot_id": 101,
  "customer_name": "John Doe",
  "phone": "9876543210",
  "number_of_people": 3,
  "special_requests": "Need a trainer"
}
// Response
{
  "id": 5001,
  "booking_ref": "BK-7A3F2",
  "pool_name": "Blue Lagoon",
  "date": "2026-07-20",
  "start_time": "09:00",
  "end_time": "10:00",
  "customer_name": "John Doe",
  "phone": "9876543210",
  "number_of_people": 3,
  "price_per_hour": 25.00,
  "total_price": 25.00,
  "special_requests": "Need a trainer",
  "status": "confirmed"
}
```

**GET /api/bookings/{id}** → `BookingResponse` (same as above)

### Booking Logic (Critical)

When `POST /api/bookings` is called:
1. Validate all required fields.
2. Check that `time_slot_id` exists and belongs to `pool_id`.
3. Check that `available_slots > 0` on the time slot.
4. Use a **database transaction** with `SELECT ... FOR UPDATE` to lock the row.
5. Decrement `available_slots` by 1.
6. Insert the booking record.
7. Commit transaction.
8. Return booking confirmation.

---

## 5. Frontend Pages & Component Tree

### Page 1: Home (`/`)
```
<Navbar />
<SearchBar />             → calls GET /api/pools?search=...
<FilterPanel />           → date picker, time filter, price range
<PoolCardList>
  <PoolCard />            → image, name, location, rating, price, "View Details" button
  <PoolCard />
  ...
</PoolCardList>
<Footer />
```

### Page 2: Pool Details (`/pool/:id`)
```
<Navbar />
<PoolHeader />            → image, name, rating, location
<PoolInfo />              → description, price_per_hour
<FacilityList />          → list of facilities
<SlotPicker />            → date picker + available time slots (GET /pools/:id/slots?date=...)
<BookingCTA />            → "Book Now" → navigates to /booking/:id?slot=101&date=2026-07-20
<Footer />
```

### Page 3: Booking (`/booking/:poolId?slot=...&date=...`)
```
<Navbar />
<PoolSummary />           → pool name, date, time, price
<BookingForm />           → name, phone, number of people, special requests
                         → POST /api/bookings on submit
                         → on success → navigate to /confirmation/:bookingId
<Footer />
```

### Page 4: Confirmation (`/confirmation/:bookingId`)
```
<Navbar />
<ConfirmationCard />     → booking_ref, pool name, date, time, customer name, price, status
                         → fetched from GET /api/bookings/:id
<Footer />
```

### Routing Table (React Router v6)
| Path | Component | Description |
|------|-----------|-------------|
| `/` | `Home` | Pool listings, search, filters |
| `/pool/:id` | `PoolDetails` | Single pool + slots |
| `/booking/:poolId` | `Booking` | Booking form (reads slot & date from query params) |
| `/confirmation/:bookingId` | `Confirmation` | Booking confirmation |

---

## 6. System Architecture (Mermaid)

```mermaid
flowchart TD
    subgraph Browser
        A[React SPA - Vite]
        A1[Home Page]
        A2[Pool Details]
        A3[Booking Page]
        A4[Confirmation Page]
    end

    subgraph Backend
        B[FastAPI Server]
        B1[GET /api/pools]
        B2[GET /api/pools/id]
        B3[GET /api/pools/id/slots]
        B4[POST /api/bookings]
        B5[GET /api/bookings/id]
    end

    subgraph Database
        C[PostgreSQL]
        C1[swimming_pools]
        C2[pool_facilities]
        C3[time_slots]
        C4[bookings]
    end

    A1 --> B1
    A1 --> B3
    A2 --> B2
    A2 --> B3
    A3 --> B4
    A4 --> B5

    B1 --> C1
    B2 --> C1
    B2 --> C2
    B3 --> C3
    B4 --> C3
    B4 --> C4
    B5 --> C4
```

---

## 7. Development Milestones & Todo Checklist

1.  Project scaffolding (Vite React app + FastAPI app structure)
2.  PostgreSQL database setup and SQL schema creation
3.  SQLAlchemy models & Pydantic schemas
4.  Seed script with sample pool data (5-8 pools with facilities and time slots)
5.  GET /api/pools — list with search, filter, and pagination
6.  GET /api/pools/{id} — pool details + facilities
7.  GET /api/pools/{id}/slots — available time slots by date
8.  POST /api/bookings — booking creation with slot decrement (transactional)
9.  GET /api/bookings/{id} — booking confirmation details
10. Frontend: Navbar, Footer, API helper, React Router setup
11. Frontend: Home page (PoolCard, SearchBar, FilterPanel)
12. Frontend: Pool Details page (slot picker, facility list)
13. Frontend: Booking page with form validation
14. Frontend: Confirmation page
15. Styling — responsive CSS (mobile-first), modern UI
16. End-to-end testing of booking flows and error handling
17. README with setup instructions

---

## 8. Key Design Decisions

- **No authentication** — bookings are tracked by `customer_name` + `phone`.
- **Slot availability is managed via `available_slots` counter** with row-level locking (`SELECT ... FOR UPDATE`) to prevent double-booking. Only decremented; never goes below 0.
- **`booking_ref`** is a short unique alphanumeric reference (e.g., `BK-7A3F2`) generated at booking time for easy reference.
- **Frontend uses React Router v6** for client-side routing, `fetch` or `axios` for API calls.
- **CORS** is enabled on FastAPI to allow the Vite dev server (port 5173) to call the backend (port 8000).
- **Responsive CSS** using CSS modules or plain CSS with flexbox/grid. No CSS framework dependency to keep it simple.
- **Seed data** includes realistic Indian pool names, locations, facilities, and pricing.
