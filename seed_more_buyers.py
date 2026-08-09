from database import SessionLocal
import models

db = SessionLocal()

buyers = [
    models.Buyer(name="Sundar Organic Bioenergy", accepted_categories="organic",
                 location="Jaipur", lat=26.9124, lng=75.7873, is_verified=True),
    models.Buyer(name="GreenCycle Compost Co.", accepted_categories="organic",
                 location="Lucknow", lat=26.8467, lng=80.9462, is_verified=False),

    models.Buyer(name="TimberReborn", accepted_categories="wood",
                 location="Kochi", lat=9.9312, lng=76.2673, is_verified=True),
    models.Buyer(name="Reclaimed Wood Traders", accepted_categories="wood",
                 location="Chandigarh", lat=30.7333, lng=76.7794, is_verified=True),

    models.Buyer(name="TexReuse Mills", accepted_categories="textile",
                 location="Surat", lat=21.1702, lng=72.8311, is_verified=True),
    models.Buyer(name="ForgeCycle Metals", accepted_categories="metal",
                 location="Jamshedpur", lat=22.8046, lng=86.2029, is_verified=True),
    models.Buyer(name="EcoPoly Traders", accepted_categories="plastic",
                 location="Indore", lat=22.7196, lng=75.8577, is_verified=False),
]

for b in buyers:
    db.add(b)

db.commit()
print(f"Added {len(buyers)} more buyers.")
db.close()