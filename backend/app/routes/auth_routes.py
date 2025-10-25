from fastapi import APIRouter, HTTPException, Depends
from sqlmodel import Session, select
from app.models import User
from app.database import get_session
from app.auth import hash_password, verify_password, create_access_token
from fastapi.responses import JSONResponse

router = APIRouter()

@router.post("/signup")
def signup(user: User, session: Session = Depends(get_session)):
    existing_user = session.exec(select(User).where(User.email == user.email)).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed_pw = hash_password(user.password_hash)
    new_user = User(username=user.username, email=user.email, password_hash=hashed_pw)
    session.add(new_user)
    session.commit()
    session.refresh(new_user)

    access_token = create_access_token(data={"sub": new_user.username})
    return JSONResponse(
        content={
            "message": "Signup successful",
            "access_token": access_token,
            "token_type": "bearer",
            "user": {"id": new_user.id, "username": new_user.username, "email": new_user.email},
        },
        status_code=200,
    )


@router.post("/login")
def login(user: User, session: Session = Depends(get_session)):
    db_user = session.exec(select(User).where(User.username == user.username)).first()
    if not db_user or not verify_password(user.password_hash, db_user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid username or password")

    access_token = create_access_token(data={"sub": db_user.username})
    return JSONResponse(
        content={
            "message": "Login successful",
            "access_token": access_token,
            "token_type": "bearer",
            "user": {"id": db_user.id, "username": db_user.username, "email": db_user.email},
        },
        status_code=200,
    )
