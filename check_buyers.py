from database import SessionLocal
import models

db = SessionLocal()
buyers = db.query(models.Buyer).all()
print(f"Found {len(buyers)} buyer(s):")
for b in buyers:
    print(f"  id={b.id}, name={b.name}, accepted_categories={b.accepted_categories}")
db.close()