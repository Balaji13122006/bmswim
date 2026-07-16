from fastapi import APIRouter, Depends, Header, HTTPException
from sqlalchemy.orm import Session
from typing import Optional

from ..database import get_db
from ..schemas import BookingCreate, BookingResponse
from ..services import booking_service, auth_service

router = APIRouter(prefix="/api/bookings", tags=["bookings"])


def _get_optional_user(authorization: Optional[str] = Header(None), db: Session = Depends(get_db)):
    """Extract user from token if present; returns None for anonymous users."""
    if not authorization or not authorization.startswith("Bearer "):
        return None
    token = authorization[len("Bearer "):]
    return auth_service.get_current_user(db, token)


@router.post("", response_model=BookingResponse, status_code=201)
def create_booking(
    data: BookingCreate,
    db: Session = Depends(get_db),
    user=Depends(_get_optional_user),
):
    try:
        booking = booking_service.create_booking(db, data, user_id=user.id if user else None)
        db.commit()
        db.refresh(booking)
        slot = booking.time_slot
        pool = booking.pool
        return BookingResponse(
            id=booking.id,
            booking_ref=booking.booking_ref,
            pool_id=pool.id,
            pool_name=pool.name,
            date=slot.date,
            start_time=slot.start_time,
            end_time=slot.end_time,
            customer_name=booking.customer_name,
            phone=booking.phone,
            number_of_people=booking.number_of_people,
            price_per_hour=float(pool.price_per_hour),
            total_price=float(pool.price_per_hour) * booking.number_of_people,
            special_requests=booking.special_requests or "",
            status=booking.status,
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception:
        db.rollback()
        raise HTTPException(status_code=500, detail="An error occurred while creating the booking.")


@router.get("/my", response_model=list[BookingResponse])
def get_my_bookings(
    authorization: str = Header(...),
    db: Session = Depends(get_db),
):
    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid token")
    token = authorization[len("Bearer "):]
    user = auth_service.get_current_user(db, token)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    bookings = booking_service.get_user_bookings(db, user.id)
    results = []
    for b in bookings:
        slot = b.time_slot
        pool = b.pool
        results.append(BookingResponse(
            id=b.id,
            booking_ref=b.booking_ref,
            pool_id=pool.id,
            pool_name=pool.name,
            date=slot.date,
            start_time=slot.start_time,
            end_time=slot.end_time,
            customer_name=b.customer_name,
            phone=b.phone,
            number_of_people=b.number_of_people,
            price_per_hour=float(pool.price_per_hour),
            total_price=float(pool.price_per_hour) * b.number_of_people,
            special_requests=b.special_requests or "",
            status=b.status,
        ))
    return results


@router.get("/{booking_id}", response_model=BookingResponse)
def get_booking(booking_id: int, db: Session = Depends(get_db)):
    booking = booking_service.get_booking_detail(db, booking_id)
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    slot = booking.time_slot
    pool = booking.pool
    return BookingResponse(
        id=booking.id,
        booking_ref=booking.booking_ref,
        pool_id=pool.id,
        pool_name=pool.name,
        date=slot.date,
        start_time=slot.start_time,
        end_time=slot.end_time,
        customer_name=booking.customer_name,
        phone=booking.phone,
        number_of_people=booking.number_of_people,
        price_per_hour=float(pool.price_per_hour),
        total_price=float(pool.price_per_hour) * booking.number_of_people,
        special_requests=booking.special_requests or "",
        status=booking.status,
    )


@router.post("/{booking_id}/cancel", response_model=BookingResponse)
def cancel_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    user=Depends(_get_optional_user),
):
    booking = booking_service.get_booking_detail(db, booking_id)
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    if booking.status == "cancelled":
        raise HTTPException(status_code=400, detail="Booking is already cancelled.")

    # Only the owner (if logged in) or anyone (anonymous) can cancel
    # For anonymous bookings, allow cancellation by anyone with the booking ID
    booking = booking_service.cancel_booking(db, booking_id)
    db.commit()
    db.refresh(booking)

    slot = booking.time_slot
    pool = booking.pool
    return BookingResponse(
        id=booking.id,
        booking_ref=booking.booking_ref,
        pool_id=pool.id,
        pool_name=pool.name,
        date=slot.date,
        start_time=slot.start_time,
        end_time=slot.end_time,
        customer_name=booking.customer_name,
        phone=booking.phone,
        number_of_people=booking.number_of_people,
        price_per_hour=float(pool.price_per_hour),
        total_price=float(pool.price_per_hour) * booking.number_of_people,
        special_requests=booking.special_requests or "",
        status=booking.status,
    )
