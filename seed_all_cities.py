from database import SessionLocal
import models

db = SessionLocal()

buyers = [
    models.Buyer(name="Nagpur Textile Reclaim", accepted_categories="textile",
                 location="Nagpur", lat=21.1458, lng=79.0882, is_verified=True),
    models.Buyer(name="Bhopal MetalWorks", accepted_categories="metal",
                 location="Bhopal", lat=23.2599, lng=77.4126, is_verified=True),
    models.Buyer(name="Patna Plastics Reuse", accepted_categories="plastic",
                 location="Patna", lat=25.5941, lng=85.1376, is_verified=False),
    models.Buyer(name="Vadodara Organic Traders", accepted_categories="organic",
                 location="Vadodara", lat=22.3072, lng=73.1812, is_verified=True),
    models.Buyer(name="Vizag Wood Recyclers", accepted_categories="wood",
                 location="Visakhapatnam", lat=17.6868, lng=83.2185, is_verified=True),

    models.Buyer(name="Guwahati Textile Hub", accepted_categories="textile",
                 location="Guwahati", lat=26.1445, lng=91.7362, is_verified=False),
    models.Buyer(name="Bhubaneswar Steel Reclaim", accepted_categories="metal",
                 location="Bhubaneswar", lat=20.2961, lng=85.8245, is_verified=True),
    models.Buyer(name="Ludhiana Polymer Traders", accepted_categories="plastic",
                 location="Ludhiana", lat=30.9010, lng=75.8573, is_verified=True),
    models.Buyer(name="Kanpur Leather & Textile Co.", accepted_categories="textile",
                 location="Kanpur", lat=26.4499, lng=80.3319, is_verified=True),
    models.Buyer(name="Nashik Agro Organics", accepted_categories="organic",
                 location="Nashik", lat=19.9975, lng=73.7898, is_verified=True),

    models.Buyer(name="Varanasi Wood Traders", accepted_categories="wood",
                 location="Varanasi", lat=25.3176, lng=82.9739, is_verified=False),
    models.Buyer(name="Amritsar Metal Recyclers", accepted_categories="metal",
                 location="Amritsar", lat=31.6340, lng=74.8723, is_verified=True),
    models.Buyer(name="Raipur Plastics Collective", accepted_categories="plastic",
                 location="Raipur", lat=21.2514, lng=81.6296, is_verified=True),
    models.Buyer(name="Ranchi Textile Reuse", accepted_categories="textile",
                 location="Ranchi", lat=23.3441, lng=85.3096, is_verified=False),
    models.Buyer(name="Mysuru Organic Recyclers", accepted_categories="organic",
                 location="Mysuru", lat=12.2958, lng=76.6394, is_verified=True),

    models.Buyer(name="Madurai Metal Traders", accepted_categories="metal",
                 location="Madurai", lat=9.9252, lng=78.1198, is_verified=True),
    models.Buyer(name="Vijayawada Wood Co.", accepted_categories="wood",
                 location="Vijayawada", lat=16.5062, lng=80.6480, is_verified=True),
]

for b in buyers:
    db.add(b)

db.commit()
print(f"Added {len(buyers)} buyers across major cities.")
db.close()