from sqlmodel import SQLModel, create_engine, Session
from typing import Generator

DATABASE_URL = "sqlite:///./expenses.db"

engine = create_engine(
    DATABASE_URL,
    echo=True,
    connect_args={"check_same_thread": False},
)

def create_db_and_tables():
    from app.models import User, Expense
    print("✅ Creating database tables...")
    SQLModel.metadata.create_all(engine)
    print("✅ Tables created successfully!")

def get_session() -> Generator[Session, None, None]:
    with Session(engine) as session:
        yield session
