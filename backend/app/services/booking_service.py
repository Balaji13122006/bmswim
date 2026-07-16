import secrets
import string

from sqlalchemy.orm import Session

from .. import models
from ..schemas import BookingCreate


def generate_booking_ref() -> str:
    """Generate a short unique alphanumeric booking reference."""
    suffix = "".join(secrets.choice(string.ascii_uppercase + string.digits) for _ in range(5))
    return f"BK-{suffix}"


def create_booking(db: Session, data: BookingCreate, user_id: int | None = None) -> models.Booking:
    """Create a booking with transactional slot decrement.

    SQLite serializes all writes by default, preventing double-booking at the
    database level. For PostgreSQL, add WITH_FOR_UPDATE row-level locking.
    """
    slot = db.query(models.TimeSlot).filter(models.TimeSlot.id == data.time_slot_id).first()

    if not slot:
        raise ValueError("Time slot not found.")
    if slot.pool_id != data.pool_id:
        raise ValueError("Time slot does not belong to the selected pool.")
    if slot.available_slots <= 0:
        raise ValueError("No available slots for this time period.")

    # Decrement availability
    slot.available_slots -= 1

    # Fetch pool for pricing
    pool = db.query(models.SwimmingPool).filter(models.SwimmingPool.id == data.pool_id).first()
    if not pool:
        raise ValueError("Pool not found.")

    booking = models.Booking(
        pool_id=data.pool_id,
        time_slot_id=data.time_slot_id,
        user_id=user_id,
        customer_name=data.customer_name,
        phone=data.phone,
        number_of_people=data.number_of_people,
        special_requests=data.special_requests or "",
        booking_ref=generate_booking_ref(),
        status="confirmed",
    )
    db.add(booking)
    db.flush()  # Obtain booking.id before commit
    return booking


def get_booking_detail(db: Session, booking_id: int) -> models.Booking | None:
    return db.query(models.Booking).filter(models.Booking.id == booking_id).first()


def get_user_bookings(db: Session, user_id: int) -> list[models.Booking]:
    return (
        db.query(models.Booking)
        .filter(models.Booking.user_id == user_id)
        .order_by(models.Booking.created_at.desc())
        .all()
    )


def cancel_booking(db: Session, booking_id: int) -> models.Booking:
    """Cancel a booking and restore the slot availability."""
    booking = db.query(models.Booking).filter(models.Booking.id == booking_id).first()
    if not booking:
        raise ValueError("Booking not found.")
    if booking.status == "cancelled":
        raise ValueError("Booking is already cancelled.")

    booking.status = "cancelled"

    # Restore slot availability
    slot = booking.time_slot
    if slot:
        slot.available_slots += 1

    db.flush()
    return booking
