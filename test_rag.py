from database import SessionLocal
import models
from vector_store import retrieve_top_buyers

db = SessionLocal()
buyers = db.query(models.Buyer).all()
results = retrieve_top_buyers("leftover trimmings from our tailoring line", buyers, category="textile")
for b in results:
    print(b.name, b.accepted_categories)
db.close()