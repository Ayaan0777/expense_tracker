from fastapi import FastAPI, Depends, HTTPException, Form, UploadFile, File
from sqlmodel import Session, select
from datetime import datetime
from contextlib import asynccontextmanager
from typing import Generator, Optional
from pydantic import BaseModel
from app.database import get_session, create_db_and_tables
from app.models import User, Expense
from app.auth import hash_password, verify_password, create_access_token, get_current_user
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
import os
import pandas as pd
import numpy as np

# ==============================
# 🔧 Uploads Folder
# ==============================
UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

# ==============================
# 🌱 Initialize FastAPI
# ==============================
@asynccontextmanager
async def lifespan(app: FastAPI) -> Generator:
    create_db_and_tables()
    print("✅ Database and tables created successfully!")
    yield


app = FastAPI(
    title="💸 Expense Tracker API",
    version="5.2.0",
    lifespan=lifespan,
)

# ==============================
# 🌐 Allow React Frontend
# ==============================
origins = ["http://localhost:5173", "http://127.0.0.1:5173"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==============================
# 🏠 Root Endpoint
# ==============================
@app.get("/")
def root():
    return {"message": "🚀 Expense Tracker API is running!"}

# ==============================
# 🧍 Signup
# ==============================
@app.post("/signup")
def signup(
    username: str = Form(...),
    email: str = Form(...),
    password: str = Form(...),
    session: Session = Depends(get_session),
):
    existing_user = session.exec(select(User).where(User.email == email.strip())).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed_password = hash_password(password.strip())
    user = User(
        username=username.strip(),
        email=email.strip(),
        password_hash=hashed_password,
        income=0.0,
    )
    session.add(user)
    session.commit()
    session.refresh(user)

    print(f"✅ User created: {user.username}")
    return {"message": "Signup successful!", "user": user.username}

# ==============================
# 🔐 Login
# ==============================
@app.post("/login")
def login(
    username: str = Form(...),
    password: str = Form(...),
    session: Session = Depends(get_session),
):
    user = session.exec(select(User).where(User.username == username.strip())).first()
    if not user:
        raise HTTPException(status_code=401, detail="User not found")

    if not verify_password(password.strip(), user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = create_access_token({"sub": user.username})
    print(f"✅ Login successful for {user.username}")
    return {"access_token": token, "token_type": "bearer"}

# ==============================
# 👤 Current User Info
# ==============================
@app.get("/me")
def get_me(current_user: User = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "username": current_user.username,
        "email": current_user.email,
        "income": float(current_user.income or 0),
        "profile_photo": current_user.profile_photo,
    }

# ==============================
# ==============================
# 💸 Add Expense (Fixed Version)
# ==============================
@app.post("/expenses")
async def add_expense(
    amount: float = Form(...),
    category: str = Form(...),
    is_income: str = Form("false"),   # ✅ string, not bool
    payment_type: str = Form("cash"),
    photo: Optional[UploadFile] = File(None),
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    if not current_user:
        raise HTTPException(status_code=401, detail="Unauthorized")

    # ✅ Convert string to proper boolean
    is_income_bool = str(is_income).lower() in ["true", "1", "yes", "on"]

    photo_path = None
    if photo:
        photo_filename = f"{current_user.username}_{datetime.utcnow().timestamp()}_{photo.filename}"
        photo_path = os.path.join(UPLOAD_DIR, photo_filename)
        with open(photo_path, "wb") as buffer:
            buffer.write(await photo.read())

    expense = Expense(
        user_id=current_user.id,
        amount=amount,
        category=category.strip(),
        is_income=is_income_bool,  # ✅ use converted bool
        payment_type=payment_type.strip(),
        date=datetime.utcnow(),
        photo_path=photo_path,
    )

    session.add(expense)
    session.commit()
    session.refresh(expense)

    print(f"✅ Expense added for {current_user.username}: ₹{expense.amount} ({'Income' if is_income_bool else 'Expense'})")

    return {
        "message": "Expense added successfully!",
        "expense_id": expense.id,
        "photo_url": f"/uploads/{os.path.basename(photo_path)}" if photo_path else None,
    }

# ==============================
# 📊 List Expenses + Summary
# ==============================
@app.get("/expenses")
def get_expenses(session: Session = Depends(get_session), current_user: User = Depends(get_current_user)):
    expenses = session.exec(select(Expense).where(Expense.user_id == current_user.id)).all()
    total_income = sum(exp.amount for exp in expenses if exp.is_income)
    total_expense = sum(exp.amount for exp in expenses if not exp.is_income)

    try:
        income_val = float(current_user.income or 0)
    except:
        income_val = 0.0

    balance = round(income_val + total_income - total_expense, 2)

    expense_list = []
    for exp in expenses:
        expense_list.append({
            "id": exp.id,
            "amount": exp.amount,
            "category": exp.category,
            "is_income": exp.is_income,
            "payment_type": exp.payment_type,
            "date": exp.date,
            "photo_url": f"/uploads/{os.path.basename(exp.photo_path)}" if exp.photo_path else None
        })

    return {
        "expenses": expense_list,
        "summary": {
            "set_income": round(income_val, 2),
            "total_income": round(total_income, 2),
            "total_expense": round(total_expense, 2),
            "balance": balance,
        },
    }

# ==============================
# 🗑️ Delete Expense
# ==============================
@app.delete("/expenses/{expense_id}")
def delete_expense(
    expense_id: int,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    expense = session.get(Expense, expense_id)
    if not expense or expense.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Expense not found")

    if expense.photo_path and os.path.exists(expense.photo_path):
        os.remove(expense.photo_path)

    session.delete(expense)
    session.commit()
    print(f"🗑️ Deleted expense {expense_id} for {current_user.username}")
    return {"message": "Expense deleted successfully!"}

# ==============================
# 🖼️ Serve Uploaded Photos
# ==============================
@app.get("/uploads/{filename}")
def get_uploaded_file(filename: str):
    file_path = os.path.join(UPLOAD_DIR, filename)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(file_path)

# ==============================
# 💰 Update Monthly Income
# ==============================
class IncomeUpdate(BaseModel):
    income: float


@app.post("/update_income")
def update_income(
    data: IncomeUpdate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    user = session.get(User, current_user.id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    try:
        income_val = float(data.income)
    except:
        raise HTTPException(status_code=400, detail="Invalid income value")

    user.income = income_val
    session.add(user)
    session.commit()
    print(f"💰 Updated monthly income for {user.username}: ₹{income_val}")
    return {"message": "Income updated successfully", "income": income_val}

# ==============================
# 📈 Monthly Analysis (NumPy + Pandas)
# ==============================
@app.get("/analyze")
def analyze_expenses(
    year: int,
    month: int,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    expenses = session.exec(
        select(Expense).where(Expense.user_id == current_user.id)
    ).all()

    if not expenses:
        return {"summary": []}

    df = pd.DataFrame([{
        "amount": e.amount,
        "category": e.category,
        "is_income": e.is_income,
        "date": e.date,
    } for e in expenses])

    df["date"] = pd.to_datetime(df["date"], errors="coerce")
    df = df.dropna(subset=["date"])

    df_filtered = df[(df["date"].dt.year == year) & (df["date"].dt.month == month)]

    if df_filtered.empty:
        return {"summary": []}

    category_summary = (
        df_filtered.groupby(["category", "is_income"])["amount"]
        .sum()
        .reset_index()
        .sort_values("amount", ascending=False)
    )

    result = category_summary.to_dict(orient="records")
    return {"summary": result}





# ==============================
# 📊 Monthly Expense Analysis
# ==============================


@app.get("/analyze")
def analyze_expenses(
    year: int,
    month: int,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    """Returns category-wise total spending for a given month."""
    expenses = session.exec(
        select(Expense).where(Expense.user_id == current_user.id)
    ).all()

    if not expenses:
        return {"summary": []}

    # Convert to DataFrame for analysis
    df = pd.DataFrame([{
        "amount": e.amount,
        "category": e.category,
        "is_income": e.is_income,
        "date": e.date,
    } for e in expenses])

    # Ensure valid datetime
    df["date"] = pd.to_datetime(df["date"], errors="coerce")
    df = df.dropna(subset=["date"])

    # Filter by selected month/year
    df_filtered = df[(df["date"].dt.year == year) & (df["date"].dt.month == month)]
    df_filtered = df_filtered[df_filtered["is_income"] == False]

    if df_filtered.empty:
        return {"summary": []}

    # Group by category
    category_summary = (
        df_filtered.groupby("category")["amount"].sum().reset_index().sort_values("amount", ascending=False)
    )

    result = category_summary.to_dict(orient="records")
    return {"summary": result}

# ==============================
# 📈 Expense Trend Comparison
# ==============================
@app.get("/analyze_trend")
def analyze_trend(
    period: str = "monthly",  # "weekly" | "monthly" | "yearly"
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    expenses = session.exec(
        select(Expense).where(Expense.user_id == current_user.id)
    ).all()

    if not expenses:
        return []

    df = pd.DataFrame([{
        "amount": e.amount,
        "is_income": e.is_income,
        "date": e.date,
    } for e in expenses])

    df["date"] = pd.to_datetime(df["date"], errors="coerce")
    df = df.dropna(subset=["date"])

    # Only expenses (not income)
    df = df[df["is_income"] == False]

    if period == "weekly":
        df["period"] = df["date"].dt.strftime("%Y-W%U")
    elif period == "monthly":
        df["period"] = df["date"].dt.strftime("%Y-%m")
    elif period == "yearly":
        df["period"] = df["date"].dt.year
    else:
        raise HTTPException(status_code=400, detail="Invalid period type")

    trend = (
        df.groupby("period")["amount"]
        .sum()
        .reset_index()
        .sort_values("period")
        .rename(columns={"amount": "expense"})
    )

    result = trend.to_dict(orient="records")
    return result

# ==============================
# 🥧 Income vs Expense Pie Analysis
# ==============================
@app.get("/analyze_pie")
def analyze_pie(
    year: int,
    month: int,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    """
    Returns total income vs total expenses for the given month
    (used to generate a pie chart in frontend)
    """
    expenses = session.exec(
        select(Expense).where(Expense.user_id == current_user.id)
    ).all()

    if not expenses:
        return {"income": 0, "expense": 0, "balance": 0}

    df = pd.DataFrame([{
        "amount": e.amount,
        "is_income": e.is_income,
        "date": e.date,
    } for e in expenses])

    df["date"] = pd.to_datetime(df["date"], errors="coerce")
    df = df.dropna(subset=["date"])

    # Filter by year and month
    df_filtered = df[(df["date"].dt.year == year) & (df["date"].dt.month == month)]
    if df_filtered.empty:
        return {"income": 0, "expense": 0, "balance": 0}

    total_income = df_filtered[df_filtered["is_income"] == True]["amount"].sum()
    total_expense = df_filtered[df_filtered["is_income"] == False]["amount"].sum()
    balance = round(total_income - total_expense, 2)

    return {
        "income": round(total_income, 2),
        "expense": round(total_expense, 2),
        "balance": balance
    }

