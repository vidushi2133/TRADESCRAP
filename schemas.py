from pydantic import BaseModel
from typing import Optional

class WasteCreate(BaseModel):
    producer_id: int
    description: str
    quantity_kg: float
    frequency: str
    location: str

class WasteOut(BaseModel):
    id: int
    description: str
    category: Optional[str]
    quantity_kg: float
    location: str
    is_hazardous: bool
    review_status: str

    class Config:
        from_attributes = True

class MessageCreate(BaseModel):
    match_id: int
    sender_role: str
    content: str

class MessageOut(BaseModel):
    id: int
    match_id: int
    sender_role: str
    content: str
    created_at: str

class Config:
    from_attributes = True

class LoginRequest(BaseModel):
    email: str
    password: str