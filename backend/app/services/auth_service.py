"""Authentication service — PBKDF2 password hashing and JWT token management."""

import hashlib
import os
from datetime import datetime, timedelta, timezone

import jwt

from sqlalchemy.orm import Session

from .. import models
from ..config import JWT_SECRET, JWT_ALGORITHM, JWT_EXPIRE_MINUTES


def hash_password(password: str) -> (str, str):
    """Hash a password using PBKDF2 with a random salt.

    Returns (salt_hex, hash_hex) tuple. Store both concatenated as 'salt:hash'.
    """
    salt = os.urandom(32)
    key = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 100000)
    return salt.hex(), key.hex()


def verify_password(password: str, salt_hex: str, hash_hex: str) -> bool:
    """Verify password against stored salt and hash."""
    salt = bytes.fromhex(salt_hex)
    expected_hash = hash_hex
    actual_key = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 100000)
    return actual_key.hex() == expected_hash


def create_user(db: Session, username: str, password: str) -> models.User:
    """Register a new user with hashed password."""
    existing = db.query(models.User).filter(models.User.username == username).first()
    if existing:
        raise ValueError("Username already taken.")
    salt_hex, hash_hex = hash_password(password)
    user = models.User(
        username=username,
        password_hash=f"{salt_hex}:{hash_hex}",
    )
    db.add(user)
    db.flush()
    return user


def authenticate_user(db: Session, username: str, password: str) -> models.User | None:
    """Verify credentials and return the User or None."""
    user = db.query(models.User).filter(models.User.username == username).first()
    if not user:
        return None
    try:
        salt_hex, hash_hex = user.password_hash.split(":", 1)
    except ValueError:
        return None
    if verify_password(password, salt_hex, hash_hex):
        return user
    return None


def create_access_token(user_id: int, username: str) -> str:
    """Generate a JWT access token."""
    payload = {
        "sub": str(user_id),
        "username": username,
        "exp": datetime.now(timezone.utc) + timedelta(minutes=JWT_EXPIRE_MINUTES),
        "iat": datetime.now(timezone.utc),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def decode_access_token(token: str) -> dict | None:
    """Decode and validate a JWT; returns payload or None."""
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None


def get_current_user(db: Session, token: str) -> models.User | None:
    """Parse token and return the corresponding User."""
    payload = decode_access_token(token)
    if not payload:
        return None
    user_id = payload.get("sub")
    if not user_id:
        return None
    return db.query(models.User).filter(models.User.id == int(user_id)).first()
