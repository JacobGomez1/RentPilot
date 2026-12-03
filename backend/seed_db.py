
from database import SessionLocal
from models import Property

db = SessionLocal()

sample_properties = [
    {
        "name": "Sunset Apartments",
        "location": "Austin, Texas",
        "units": 12,
        "occupied": 10,
        "rent": 18000,
    },
    {
        "name": "Oak Ridge Townhomes",
        "location": "Round Rock, Texas",
        "units": 8,
        "occupied": 8,
        "rent": 12000,
    },
]

try:
    for property_data in sample_properties:
        existing_property = (
            db.query(Property)
            .filter(Property.name == property_data["name"])
            .first()
        )

        if not existing_property:
            db.add(Property(**property_data))

    db.commit()
    print("Sample properties added successfully!")

finally:
    db.close()
