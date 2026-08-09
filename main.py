from fastapi import FastAPI, Depends, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import whisper
import tempfile
import os
import hashlib

import models, schemas
from database import get_db
from matching import classify_and_flag, run_matching

whisper_model = whisper.load_model("base")

app = FastAPI(title="TradeScrap API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()


@app.get("/api/health")
def health_check():
    return {"status": "ok"}


@app.post("/api/login")
def login(creds: schemas.LoginRequest, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == creds.email).first()
    if not user or user.password_hash != hash_password(creds.password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    return {"id": user.id, "name": user.name, "email": user.email, "role": user.role}


@app.post("/api/waste")
def create_waste(waste: schemas.WasteCreate, db: Session = Depends(get_db)):
    from matching import check_ambiguity

    question = check_ambiguity(waste.description)
    if question:
        return {"needs_clarification": True, "question": question}

    category, is_hazardous, confidence = classify_and_flag(waste.description)
    db_waste = models.WasteListing(
        **waste.dict(),
        category=category,
        is_hazardous=is_hazardous,
        review_status="pending_review" if is_hazardous else "approved",
    )
    db.add(db_waste)
    db.commit()
    db.refresh(db_waste)

    if not is_hazardous:
        run_matching(db_waste, db)

    return schemas.WasteOut.model_validate(db_waste).model_dump()


@app.post("/api/transcribe")
async def transcribe_audio(audio: UploadFile = File(...)):
    with tempfile.NamedTemporaryFile(suffix=".webm", delete=False) as tmp:
        content = await audio.read()
        tmp.write(content)
        tmp_path = tmp.name

    try:
        result = whisper_model.transcribe(tmp_path)
        return {"text": result["text"], "language": result["language"]}
    finally:
        os.remove(tmp_path)


@app.get("/api/waste", response_model=list[schemas.WasteOut])
def browse_waste(db: Session = Depends(get_db)):
    return db.query(models.WasteListing).filter(
        models.WasteListing.review_status == "approved"
    ).all()


@app.get("/api/waste/pending", response_model=list[schemas.WasteOut])
def pending_waste(db: Session = Depends(get_db)):
    return db.query(models.WasteListing).filter(
        models.WasteListing.review_status == "pending_review"
    ).all()


@app.get("/api/dashboard/stats")
def dashboard_stats(db: Session = Depends(get_db)):
    from sqlalchemy import func
    total_waste = db.query(func.sum(models.WasteListing.quantity_kg)).scalar() or 0
    total_co2 = db.query(func.sum(models.Match.co2_avoided_kg)).scalar() or 0
    total_value = db.query(func.sum(models.Match.benefit_inr)).scalar() or 0
    match_count = db.query(models.Match).count()
    return {
        "waste_diverted_kg": total_waste,
        "co2_avoided_kg": total_co2,
        "economic_value_inr": total_value,
        "successful_matches": match_count,
    }


@app.get("/api/matches")
def match_history(db: Session = Depends(get_db)):
    matches = db.query(models.Match).order_by(models.Match.created_at.desc()).all()
    result = []
    for m in matches:
        result.append({
            "id": m.id,
            "material": m.waste.description,
            "buyer": m.buyer.name,
            "buyer_verified": m.buyer.is_verified,
            "match_score": m.match_score,
            "reasoning": m.reasoning,
            "benefit_inr": m.benefit_inr,
            "co2_avoided_kg": m.co2_avoided_kg,
            "created_at": m.created_at.strftime("%b %d, %Y"),
            "buyer_lat": m.buyer.lat,
            "buyer_lng": m.buyer.lng,
            "waste_lat": m.waste.lat,
            "waste_lng": m.waste.lng,
        })
    return result


@app.post("/api/matches/{match_id}/messages")
def send_message(match_id: int, message: schemas.MessageCreate, db: Session = Depends(get_db)):
    msg = models.Message(
        match_id=match_id,
        sender_role=message.sender_role,
        content=message.content,
    )
    db.add(msg)
    db.commit()
    db.refresh(msg)
    return {
        "id": msg.id,
        "match_id": msg.match_id,
        "sender_role": msg.sender_role,
        "content": msg.content,
        "created_at": msg.created_at.strftime("%I:%M %p"),
    }


@app.get("/api/matches/{match_id}/messages")
def get_messages(match_id: int, db: Session = Depends(get_db)):
    messages = db.query(models.Message).filter(
        models.Message.match_id == match_id
    ).order_by(models.Message.created_at.asc()).all()
    return [{
        "id": m.id,
        "match_id": m.match_id,
        "sender_role": m.sender_role,
        "content": m.content,
        "created_at": m.created_at.strftime("%I:%M %p"),
    } for m in messages]