from sqlalchemy import (
    Column, Integer, String, Text, Date, Time, Float,
    ForeignKey, TIMESTAMP
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from .database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    username = Column(String(100), unique=True, nullable=False, index=True)
    password_hash = Column(String(256), nullable=False)
    created_at = Column(TIMESTAMP, server_default=func.now())

    bookings = relationship("Booking", back_populates="user")


class SwimmingPool(Base):
    __tablename__ = "swimming_pools"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(200), nullable=False)
    location = Column(String(300), nullable=False)
    description = Column(Text, default="")
    image_url = Column(String(500), default="")
    rating = Column(Float, default=0.0)
    price_per_hour = Column(Float, nullable=False)
    created_at = Column(TIMESTAMP, server_default=func.now())

    facilities = relationship("PoolFacility", back_populates="pool", cascade="all, delete-orphan")
    time_slots = relationship("TimeSlot", back_populates="pool", cascade="all, delete-orphan")
    bookings = relationship("Booking", back_populates="pool", cascade="all, delete-orphan")


class PoolFacility(Base):
    __tablename__ = "pool_facilities"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    pool_id = Column(Integer, ForeignKey("swimming_pools.id", ondelete="CASCADE"), nullable=False)
    facility_name = Column(String(100), nullable=False)

    pool = relationship("SwimmingPool", back_populates="facilities")


class TimeSlot(Base):
    __tablename__ = "time_slots"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    pool_id = Column(Integer, ForeignKey("swimming_pools.id", ondelete="CASCADE"), nullable=False)
    date = Column(Date, nullable=False)
    start_time = Column(Time, nullable=False)
    end_time = Column(Time, nullable=False)
    total_slots = Column(Integer, nullable=False)
    available_slots = Column(Integer, nullable=False)

    pool = relationship("SwimmingPool", back_populates="time_slots")
    bookings = relationship("Booking", back_populates="time_slot")


class Booking(Base):
    __tablename__ = "bookings"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    pool_id = Column(Integer, ForeignKey("swimming_pools.id", ondelete="CASCADE"), nullable=False)
    time_slot_id = Column(Integer, ForeignKey("time_slots.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    customer_name = Column(String(200), nullable=False)
    phone = Column(String(20), nullable=False)
    number_of_people = Column(Integer, nullable=False)
    special_requests = Column(Text, default="")
    booking_ref = Column(String(20), unique=True, nullable=False)
    status = Column(String(20), default="confirmed")
    created_at = Column(TIMESTAMP, server_default=func.now())

    pool = relationship("SwimmingPool", back_populates="bookings")
    time_slot = relationship("TimeSlot", back_populates="bookings")
    user = relationship("User", back_populates="bookings")
