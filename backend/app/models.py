from sqlmodel import SQLModel, Field, Relationship
from typing import Optional, List
from datetime import datetime

class Expense(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="user.id")
    amount: float
    category: str
    is_income: bool = False
    payment_type: str
    date: datetime = Field(default_factory=datetime.utcnow)
    photo_path: Optional[str] = Field(default=None)  # ✅ added field

    user: Optional["User"] = Relationship(back_populates="expenses")


class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    username: str
    email: str
    password_hash: str
    profile_photo: Optional[str] = Field(default=None)

    expenses: List[Expense] = Relationship(back_populates="user")
    income: Optional[float] = Field(default=None)
    monthly_income: Optional[float] = Field(default=0)

    


