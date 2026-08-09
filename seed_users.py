from database import SessionLocal
import models
import hashlib

def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()

db = SessionLocal()

users = [
    models.User(name="Amit (Producer)", email="producer@tradescrap.com",
                role="producer", is_verified=True,
                password_hash=hash_password("demo123")),
    models.User(name="Priya (Buyer)", email="buyer@tradescrap.com",
                role="buyer", is_verified=True,
                password_hash=hash_password("demo123")),
]
for u in users:
    db.add(u)
db.commit()
print("Seeded demo logins: producer@tradescrap.com / buyer@tradescrap.com — password: demo123")
db.close()