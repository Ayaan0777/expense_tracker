from sqlmodel import Session, select
from app.models import User, Expense
from app.auth import hash_password
from datetime import datetime

# ✅ Create a new user
def create_user(session: Session, username: str, email: str, password: str) -> User:
    user = User(username=username, email=email, password_hash=hash_password(password))
    session.add(user)
    session.commit()
    session.refresh(user)
    return user

# ✅ Get user by username
def get_user_by_username(session: Session, username: str) -> User | None:
    return session.exec(select(User).where(User.username == username)).first()

# ✅ Create an expense
def create_expense(session: Session, user_id: int, amount: float, category: str, is_income: bool, payment_type: str):
    expense = Expense(
        user_id=user_id,
        amount=amount,
        category=category,
        is_income=is_income,
        payment_type=payment_type,
        date=datetime.utcnow()
    )
    session.add(expense)
    session.commit()
    session.refresh(expense)
    return expense

# ✅ List all expenses for a user
def list_expenses(session: Session, user_id: int):
    return session.exec(select(Expense).where(Expense.user_id == user_id)).all()

# ✅ Delete expense
def delete_expense(session: Session, expense_id: int, user_id: int):
    expense = session.get(Expense, expense_id)
    if not expense or expense.user_id != user_id:
        return None
    session.delete(expense)
    session.commit()
    return True
