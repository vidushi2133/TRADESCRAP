from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True)
    name = Column(String)
    email = Column(String, unique=True)
    role = Column(String)          # "producer" or "buyer"
    is_verified = Column(Boolean, default=False)
    password_hash = Column(String, nullable=True)

class Buyer(Base):
    __tablename__ = "buyers"
    id = Column(Integer, primary_key=True)
    name = Column(String)
    accepted_categories = Column(String)
    location = Column(String)
    lat = Column(Float)
    lng = Column(Float)
    is_verified = Column(Boolean, default=False)
    matches = relationship("Match", back_populates="buyer")

class WasteListing(Base):
    __tablename__ = "waste_listings"
    id = Column(Integer, primary_key=True)
    producer_id = Column(Integer, ForeignKey("users.id"))
    description = Column(String)
    category = Column(String, nullable=True)
    quantity_kg = Column(Float)
    frequency = Column(String)
    location = Column(String)
    lat = Column(Float, nullable=True)
    lng = Column(Float, nullable=True)
    is_hazardous = Column(Boolean, default=False)
    review_status = Column(String, default="approved")
    created_at = Column(DateTime, default=datetime.utcnow)
    matches = relationship("Match", back_populates="waste")

class Match(Base):
    __tablename__ = "matches"
    id = Column(Integer, primary_key=True)
    waste_id = Column(Integer, ForeignKey("waste_listings.id"))
    buyer_id = Column(Integer, ForeignKey("buyers.id"))
    match_score = Column(Float)
    benefit_inr = Column(Float)
    co2_avoided_kg = Column(Float)
    distance_km = Column(Float)
    reasoning = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    waste = relationship("WasteListing", back_populates="matches")
    buyer = relationship("Buyer", back_populates="matches")

class Message(Base):
    __tablename__ = "messages"
    id = Column(Integer, primary_key=True)
    match_id = Column(Integer, ForeignKey("matches.id"))
    sender_role = Column(String)  # "producer" or "buyer"
    content = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)