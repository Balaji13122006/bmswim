"""Authentication router — register, login endpoints."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..schemas import UserRegister, UserLogin, TokenResponse
from ..services import auth_service

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", response_model=TokenResponse)
def register(data: UserRegister, db: Session = Depends(get_db)):
    try:
        user = auth_service.create_user(db, data.username, data.password)
        db.commit()
        token = auth_service.create_access_token(user.id, user.username)
        return TokenResponse(
            access_token=token,
            username=user.username,
            user_id=user.id,
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/login", response_model=TokenResponse)
def login(data: UserLogin, db: Session = Depends(get_db)):
    user = auth_service.authenticate_user(db, data.username, data.password)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid username or password.")
    token = auth_service.create_access_token(user.id, user.username)
    return TokenResponse(
        access_token=token,
        username=user.username,
        user_id=user.id,
    )
