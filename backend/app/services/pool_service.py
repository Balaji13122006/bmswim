from sqlalchemy.orm import Session
from sqlalchemy import or_, and_, func
from typing import Optional

from .. import models


def list_pools(
    db: Session,
    search: Optional[str] = None,
    date: Optional[str] = None,
    start_time: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    page: int = 1,
    page_size: int = 12,
):
    query = db.query(models.SwimmingPool)

    if search:
        search_term = f"%{search}%"
        query = query.filter(
            or_(
                models.SwimmingPool.name.ilike(search_term),
                models.SwimmingPool.location.ilike(search_term),
            )
        )

    if date:
        query = query.join(models.TimeSlot).filter(models.TimeSlot.date == date)
        if start_time:
            query = query.filter(models.TimeSlot.start_time == start_time)

    if min_price is not None:
        query = query.filter(models.SwimmingPool.price_per_hour >= min_price)
    if max_price is not None:
        query = query.filter(models.SwimmingPool.price_per_hour <= max_price)

    total = query.count()
    pools = query.offset((page - 1) * page_size).limit(page_size).all()

    return pools, total


def get_pool_detail(db: Session, pool_id: int):
    return db.query(models.SwimmingPool).filter(models.SwimmingPool.id == pool_id).first()


def get_pool_slots(db: Session, pool_id: int, date_str: str):
    return (
        db.query(models.TimeSlot)
        .filter(
            and_(
                models.TimeSlot.pool_id == pool_id,
                models.TimeSlot.date == date_str,
            )
        )
        .order_by(models.TimeSlot.start_time)
        .all()
    )
