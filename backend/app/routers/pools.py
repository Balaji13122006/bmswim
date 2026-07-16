from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from typing import Optional

from ..database import get_db
from ..schemas import PaginatedPools, PoolDetail, PoolSummary, SlotList, SlotOut
from ..services import pool_service

router = APIRouter(prefix="/api/pools", tags=["pools"])


@router.get("", response_model=PaginatedPools)
def list_pools(
    search: Optional[str] = Query(None, description="Search by name or location"),
    date: Optional[str] = Query(None, description="Filter by date (YYYY-MM-DD)"),
    start_time: Optional[str] = Query(None, description="Filter by start time (HH:MM)"),
    min_price: Optional[float] = Query(None, description="Minimum price per hour"),
    max_price: Optional[float] = Query(None, description="Maximum price per hour"),
    page: int = Query(1, ge=1),
    page_size: int = Query(12, ge=1, le=100),
    db: Session = Depends(get_db),
):
    pools, total = pool_service.list_pools(
        db, search=search, date=date, start_time=start_time,
        min_price=min_price, max_price=max_price, page=page, page_size=page_size,
    )
    summary = []
    for p in pools:
        summary.append(PoolSummary(
            id=p.id,
            name=p.name,
            location=p.location,
            description=p.description or "",
            image_url=p.image_url or "",
            rating=float(p.rating) if p.rating else 0.0,
            price_per_hour=float(p.price_per_hour),
            facilities=[f.facility_name for f in p.facilities],
        ))
    return PaginatedPools(pools=summary, total=total, page=page, page_size=page_size)


@router.get("/{pool_id}", response_model=PoolDetail)
def get_pool(pool_id: int, db: Session = Depends(get_db)):
    pool = pool_service.get_pool_detail(db, pool_id)
    if not pool:
        raise HTTPException(status_code=404, detail="Pool not found")
    return PoolDetail(
        id=pool.id,
        name=pool.name,
        location=pool.location,
        description=pool.description or "",
        image_url=pool.image_url or "",
        rating=float(pool.rating) if pool.rating else 0.0,
        price_per_hour=float(pool.price_per_hour),
        facilities=[f.facility_name for f in pool.facilities],
        slots=[SlotOut(
            id=s.id,
            date=s.date,
            start_time=s.start_time,
            end_time=s.end_time,
            available_slots=s.available_slots,
        ) for s in pool.time_slots],
    )


@router.get("/{pool_id}/slots", response_model=SlotList)
def get_slots(pool_id: int, date: str = Query(..., description="Date (YYYY-MM-DD)"), db: Session = Depends(get_db)):
    pool = pool_service.get_pool_detail(db, pool_id)
    if not pool:
        raise HTTPException(status_code=404, detail="Pool not found")
    slots = pool_service.get_pool_slots(db, pool_id, date)
    return SlotList(
        pool_id=pool_id,
        date=date,
        slots=[SlotOut(
            id=s.id,
            date=s.date,
            start_time=s.start_time,
            end_time=s.end_time,
            available_slots=s.available_slots,
        ) for s in slots],
    )
