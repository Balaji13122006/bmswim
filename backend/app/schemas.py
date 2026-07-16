from __future__ import annotations

from datetime import date, datetime, time
from typing import List, Optional

from pydantic import BaseModel, Field


# ---------- Auth Schemas ----------

class UserRegister(BaseModel):
    username: str = Field(..., min_length=3, max_length=100)
    password: str = Field(..., min_length=4, max_length=100)


class UserLogin(BaseModel):
    username: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    username: str
    user_id: int


class UserOut(BaseModel):
    id: int
    username: str
    created_at: datetime

    model_config = {"from_attributes": True}


# ---------- Pool Schemas ----------

class FacilityOut(BaseModel):
    id: int
    facility_name: str

    model_config = {"from_attributes": True}


class SlotBase(BaseModel):
    id: int
    date: date
    start_time: time
    end_time: time
    available_slots: int

    model_config = {"from_attributes": True}


class PoolSummary(BaseModel):
    id: int
    name: str
    location: str
    description: str
    image_url: str
    rating: float
    price_per_hour: float
    facilities: List[str] = []

    model_config = {"from_attributes": True}


class PoolDetail(PoolSummary):
    slots: List[SlotBase] = []


class PaginatedPools(BaseModel):
    pools: List[PoolSummary]
    total: int
    page: int
    page_size: int


# ---------- Slot Schemas ----------

class SlotOut(BaseModel):
    id: int
    date: date
    start_time: time
    end_time: time
    available_slots: int

    model_config = {"from_attributes": True}


class SlotList(BaseModel):
    pool_id: int
    date: date
    slots: List[SlotOut]


# ---------- Booking Schemas ----------

class BookingCreate(BaseModel):
    pool_id: int
    time_slot_id: int
    customer_name: str = Field(..., min_length=2, max_length=200)
    phone: str = Field(..., min_length=6, max_length=20, pattern=r"^[0-9+\-\s()]+$")
    number_of_people: int = Field(..., gt=0, le=100)
    special_requests: Optional[str] = Field(default="", max_length=500)


class BookingResponse(BaseModel):
    id: int
    booking_ref: str
    pool_id: int
    pool_name: str
    date: date
    start_time: time
    end_time: time
    customer_name: str
    phone: str
    number_of_people: int
    price_per_hour: float
    total_price: float
    special_requests: str
    status: str

    model_config = {"from_attributes": True}
