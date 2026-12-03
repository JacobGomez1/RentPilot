
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(
    title="RentPilot API",
    description="Backend API for the RentPilot property management application",
    version="1.0.0",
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


# Temporary in-memory property storage.
properties = [
    {
        "id": 1,
        "name": "Sunset Apartments",
        "location": "Austin, Texas",
        "units": 12,
        "occupied": 10,
        "rent": 18000,
    },
    {
        "id": 2,
        "name": "Oak Ridge Townhomes",
        "location": "Round Rock, Texas",
        "units": 8,
        "occupied": 8,
        "rent": 12000,
    },
]


@app.get("/")
def home():
    return {
        "message": "Welcome to RentPilot API!",
        "status": "running",
    }


@app.get("/properties")
def get_properties():
    return properties


@app.post("/properties")
def create_property(property: PropertyCreate):
    if property.occupied > property.units:
        from fastapi import HTTPException
        raise HTTPException(
            status_code=400,
            detail="Occupied units cannot exceed total units.",
        )

    new_property = {
        "id": max(
            (item["id"] for item in properties),
            default=0,
        ) + 1,
        **property.model_dump(),
    }

    properties.append(new_property)

    return new_property
