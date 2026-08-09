from database import engine
from sqlalchemy import text

with engine.connect() as conn:
    conn.execute(text("ALTER TABLE users ADD COLUMN password_hash VARCHAR"))
    conn.commit()

print("Added password_hash column to users table.")