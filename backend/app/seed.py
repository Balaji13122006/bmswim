"""Seed script to populate the database with sample swimming pools, facilities, and time slots.

Run: python -m app.seed
"""
from datetime import date, time, timedelta

from .database import SessionLocal, engine, Base
from .models import SwimmingPool, PoolFacility, TimeSlot, User
from .services.auth_service import hash_password

# Ensure tables exist
Base.metadata.create_all(bind=engine)

POOLS_DATA = [
    {
        "name": "Blue Lagoon Pool",
        "location": "Koramangala, Bangalore",
        "description": "A stunning Olympic-size pool surrounded by lush greenery. Perfect for both serious swimmers and families. Crystal clear water maintained at ideal temperature year-round.",
        "image_url": "/images/pool1.svg",
        "rating": 4.5,
        "price_per_hour": 300.00,
        "facilities": ["Changing Rooms", "Lockers", "Parking", "Kids Pool", "Cafe"],
    },
    {
        "name": "Aqua Splash Family Pool",
        "location": "Indiranagar, Bangalore",
        "description": "Family-friendly pool complex with water slides, wave pool, and dedicated kids' area. Ideal for a fun day out with the whole family.",
        "image_url": "/images/pool2.svg",
        "rating": 4.2,
        "price_per_hour": 250.00,
        "facilities": ["Changing Rooms", "Lockers", "Parking", "Kids Pool", "Water Slides"],
    },
    {
        "name": "Serenity Waters Club",
        "location": "Whitefield, Bangalore",
        "description": "Premium swimming facility offering a tranquil environment. Features a heated infinity pool, spa-adjacent lounging area, and professional coaching.",
        "image_url": "/images/pool3.svg",
        "rating": 4.8,
        "price_per_hour": 500.00,
        "facilities": ["Changing Rooms", "Lockers", "Parking", "Heated Pool", "Spa", "Cafe"],
    },
    {
        "name": "Splash City Water Park",
        "location": "JP Nagar, Bangalore",
        "description": "A thrilling water park experience with multiple pools, lazy river, and adventure slides. Great for groups and parties.",
        "image_url": "/images/pool4.svg",
        "rating": 4.0,
        "price_per_hour": 200.00,
        "facilities": ["Changing Rooms", "Lockers", "Parking", "Kids Pool", "Water Slides", "Lazy River"],
    },
    {
        "name": "The Lap Pool",
        "location": "MG Road, Bangalore",
        "description": "Competition-grade lap pool designed for serious swimmers and triathlon training. Clean, well-maintained, with professional lane markers.",
        "image_url": "/images/pool5.svg",
        "rating": 4.6,
        "price_per_hour": 350.00,
        "facilities": ["Changing Rooms", "Lockers", "Parking", "Gym", "Cafe"],
    },
    {
        "name": "Sunset Beach Pool",
        "location": "HSR Layout, Bangalore",
        "description": "Beautiful resort-style pool with a sandy beach entry, cabanas, and a swim-up bar. Transports you to a tropical vacation in the heart of the city.",
        "image_url": "/images/pool6.svg",
        "rating": 4.3,
        "price_per_hour": 400.00,
        "facilities": ["Changing Rooms", "Lockers", "Parking", "Cabanas", "Swim-up Bar", "Kids Pool"],
    },
]

# Time slots: 6:00 to 20:00, 1-hour slots
TIME_SLOTS = [
    (time(6, 0), time(7, 0)),
    (time(7, 0), time(8, 0)),
    (time(8, 0), time(9, 0)),
    (time(9, 0), time(10, 0)),
    (time(10, 0), time(11, 0)),
    (time(11, 0), time(12, 0)),
    (time(12, 0), time(13, 0)),
    (time(13, 0), time(14, 0)),
    (time(14, 0), time(15, 0)),
    (time(15, 0), time(16, 0)),
    (time(16, 0), time(17, 0)),
    (time(17, 0), time(18, 0)),
    (time(18, 0), time(19, 0)),
    (time(19, 0), time(20, 0)),
]


def seed():
    db = SessionLocal()
    try:
        # Clear existing data (order matters for FK constraints)
        db.query(TimeSlot).delete()
        db.query(PoolFacility).delete()
        db.query(SwimmingPool).delete()
        db.query(User).delete()
        db.commit()

        # Seed sample users
        SAMPLE_USERS = [
            ("alice", "pass123"),
            ("bob", "pass123"),
            ("charlie", "pass123"),
        ]
        for uname, pwd in SAMPLE_USERS:
            salt_hex, hash_hex = hash_password(pwd)
            db.add(User(username=uname, password_hash=f"{salt_hex}:{hash_hex}"))
        db.commit()
        print(f"Seeded {len(SAMPLE_USERS)} sample users (alice:pass123, bob:pass123, charlie:pass123)")

        today = date.today()

        for pdata in POOLS_DATA:
            pool = SwimmingPool(
                name=pdata["name"],
                location=pdata["location"],
                description=pdata["description"],
                image_url=pdata["image_url"],
                rating=pdata["rating"],
                price_per_hour=pdata["price_per_hour"],
            )
            db.add(pool)
            db.flush()

            # Add facilities
            for fname in pdata["facilities"]:
                db.add(PoolFacility(pool_id=pool.id, facility_name=fname))

            # Add time slots for the next 14 days
            for day_offset in range(14):
                slot_date = today + timedelta(days=day_offset)
                for start, end in TIME_SLOTS:
                    # 8:00-9:00 slots have slightly fewer total slots (simulate peak hours)
                    if start.hour in (8, 9, 17, 18):
                        total = 4
                    else:
                        total = 6
                    db.add(TimeSlot(
                        pool_id=pool.id,
                        date=slot_date,
                        start_time=start,
                        end_time=end,
                        total_slots=total,
                        available_slots=total,
                    ))

        db.commit()
        print(f"Seeded {len(POOLS_DATA)} pools with facilities and 14 days of time slots.")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
