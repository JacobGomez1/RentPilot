
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from database import engine, SessionLocal, Base
from models import Property

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="RentPilot API",
    description="Backend API for the RentPilot property management application",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Data model for creating a property.
class PropertyCreate(BaseModel):
    name: str = Field(min_length=1)
    location: str = Field(min_length=1)
    units: int = Field(gt=0)
    occupied: int = Field(ge=0)
    rent: float = Field(gt=0)


# Database session dependency.
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Retrieve all properties.
@app.get("/properties")
def get_properties(db: Session = Depends(get_db)):
    return db.query(Property).all()


# Create a new property.
@app.post("/properties")
def create_property(
    property: PropertyCreate,
    db: Session = Depends(get_db),
):
    if property.occupied > property.units:
        raise HTTPException(
            status_code=400,
            detail="Occupied units cannot exceed total units.",
        )

    new_property = Property(**property.model_dump())

    db.add(new_property)
    db.commit()
    db.refresh(new_property)

    return new_property


@app.get("/")
def home():
    return {
        "message": "Welcome to RentPilot API!",
        "status": "running",
    }
