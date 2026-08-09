from database import SessionLocal
import models

db = SessionLocal()

buyers = [
    # Textile
    models.Buyer(name="EcoTex Recycling", accepted_categories="textile",
                 location="Chennai", lat=13.0827, lng=80.2707, is_verified=True),
    models.Buyer(name="Threadwell Textiles", accepted_categories="textile",
                 location="Coimbatore", lat=11.0168, lng=76.9558, is_verified=True),
    models.Buyer(name="Fabrico Reuse", accepted_categories="textile",
                 location="Mumbai", lat=19.0760, lng=72.8777, is_verified=False),

    # Metal
    models.Buyer(name="MetalLoop Industries", accepted_categories="metal",
                 location="Bengaluru", lat=12.9716, lng=77.5946, is_verified=True),
    models.Buyer(name="IronCycle Works", accepted_categories="metal",
                 location="Pune", lat=18.5204, lng=73.8567, is_verified=True),
    models.Buyer(name="ScrapSmith Metals", accepted_categories="metal",
                 location="Ahmedabad", lat=23.0225, lng=72.5714, is_verified=False),

    # Plastic
    models.Buyer(name="CircularPack Solutions", accepted_categories="plastic",
                 location="Hyderabad", lat=17.3850, lng=78.4867, is_verified=True),
    models.Buyer(name="PolyRenew", accepted_categories="plastic",
                 location="Delhi", lat=28.7041, lng=77.1025, is_verified=True),
    models.Buyer(name="GreenPlast Recyclers", accepted_categories="plastic",
                 location="Kolkata", lat=22.5726, lng=88.3639, is_verified=True),

    # Organic
    models.Buyer(name="BioCompost Collective", accepted_categories="organic",
                 location="Coimbatore", lat=11.0168, lng=76.9558, is_verified=True),

    # Wood
    models.Buyer(name="WoodWorks Reclaim", accepted_categories="wood",
                 location="Pune", lat=18.5204, lng=73.8567, is_verified=True),
]

for b in buyers:
    db.add(b)

db.commit()
print(f"Seeded {len(buyers)} buyers.")
db.close()