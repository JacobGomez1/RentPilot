
from database import engine, Base
from models import Property

# Create all database tables
Base.metadata.create_all(bind=engine)

print("RentPilot database initialized successfully!")
