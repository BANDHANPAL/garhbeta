from __future__ import annotations

from pydantic import BaseModel, Field


class BookingCreate(BaseModel):
    hotelId: int = Field(gt=0)
    hotelName: str
    guestName: str
    phone: str
    checkIn: str
    checkOut: str
    guests: int = Field(gt=0)


class Booking(BookingCreate):
    id: int
    createdAt: str
