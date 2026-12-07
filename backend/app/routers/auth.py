from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import or_
from ..database import get_db
from ..models import User
from ..schemas import SignupRequest, VerifyRequest, LoginRequest, TokenResponse, UserResponse
from ..security import hash_secret, verify_secret, create_access_token
from ..otp import generate_otp, send_email_otp, send_sms_otp
from ..config import settings

router = APIRouter(prefix="/api/auth", tags=["authentication"])

@router.post("/signup", status_code=202)
def signup(payload: SignupRequest, db: Session = Depends(get_db)):
    if payload.password != payload.confirm_password:
        raise HTTPException(422, "Passwords do not match")

    username = payload.email.split("@", 1)[0].lower()
    if db.query(User).filter(or_(
        User.email == payload.email.lower(),
        User.username == username,
        User.cnic == payload.cnic,
        User.phone == payload.phone,
    )).first():
        raise HTTPException(409, "An account with this email, username, CNIC, or phone already exists.")

    email_code, phone_code = generate_otp(), generate_otp()
    user = User(
        username=username,
        first_name=payload.first_name.strip(),
        last_name=payload.last_name.strip(),
        cnic=payload.cnic,
        phone=payload.phone,
        email=payload.email.lower(),
        password_hash=hash_secret(payload.password),
        email_otp_hash=hash_secret(email_code),
        phone_otp_hash=hash_secret(phone_code),
        otp_expires_at=datetime.utcnow() + timedelta(minutes=settings.otp_expire_minutes),
    )
    db.add(user)
    db.commit()
    try:
        send_email_otp(user.email, email_code)
        send_sms_otp(user.phone, phone_code)
    except Exception as exc:
        db.delete(user)
        db.commit()
        raise HTTPException(503, f"Could not deliver verification codes. Check provider configuration. ({type(exc).__name__})")
    return {"message": "Verification codes sent to your email and phone.", "email": user.email}

@router.post("/verify", response_model=TokenResponse)
def verify_signup(payload: VerifyRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email.lower()).first()
    if not user or user.is_verified:
        raise HTTPException(404, "Pending account not found.")
    if not user.otp_expires_at or user.otp_expires_at < datetime.utcnow():
        raise HTTPException(400, "Verification codes expired. Please sign up again.")
    if not user.email_otp_hash or not verify_secret(payload.email_otp, user.email_otp_hash):
        raise HTTPException(400, "Email verification code is incorrect.")
    if not user.phone_otp_hash or not verify_secret(payload.phone_otp, user.phone_otp_hash):
        raise HTTPException(400, "Phone verification code is incorrect.")

    user.is_verified = True
    user.email_otp_hash = None
    user.phone_otp_hash = None
    user.otp_expires_at = None
    db.commit()
    token = create_access_token(str(user.id))
    return TokenResponse(access_token=token, user=user)

@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    identifier = payload.identifier.strip().lower()
    user = db.query(User).filter(or_(User.email == identifier, User.username == identifier)).first()
    if not user or not verify_secret(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid username/email or password.")
    if not user.is_verified:
        raise HTTPException(status_code=403, detail="Please verify both your email and phone before logging in.")
    token = create_access_token(str(user.id))
    return TokenResponse(access_token=token, user=user)

from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import JWTError, jwt
from ..security import ALGORITHM

bearer = HTTPBearer(auto_error=False)

@router.get("/me", response_model=UserResponse)
def get_me(credentials: HTTPAuthorizationCredentials = Depends(bearer), db: Session = Depends(get_db)):
    if not credentials:
        raise HTTPException(401, "Authentication required.")
    try:
        subject = jwt.decode(credentials.credentials, settings.secret_key, algorithms=[ALGORITHM]).get("sub")
        user_id = int(subject)
    except (JWTError, TypeError, ValueError):
        raise HTTPException(401, "Invalid or expired session.")
    user = db.query(User).filter(User.id == user_id, User.is_verified.is_(True)).first()
    if not user:
        raise HTTPException(401, "User session is no longer valid.")
    return user
