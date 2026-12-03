
from sqlalchemy import Column, Integer, String, Float
from database import Base


class Property(Base):
    __tablename__ = "properties"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    location = Column(String, nullable=False)
    units = Column(Integer, nullable=False)
    occupied = Column(Integer, nullable=False)
    rent = Column(Float, nullable=False)
