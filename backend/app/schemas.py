from pydantic import BaseModel, EmailStr, Field, field_validator
import re

class SignupRequest(BaseModel):
    first_name: str = Field(min_length=1, max_length=80)
    last_name: str = Field(min_length=1, max_length=80)
    cnic: str = Field(min_length=5, max_length=32)
    phone: str = Field(min_length=8, max_length=32)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    confirm_password: str

    @field_validator("cnic")
    @classmethod
    def clean_cnic(cls, value):
        cleaned = re.sub(r"[\s-]", "", value)
        if not cleaned.isdigit() or len(cleaned) not in (13,):
            raise ValueError("CNIC must contain exactly 13 digits")
        return cleaned

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, value):
        cleaned = value.strip().replace(" ", "").replace("-", "")
        if not re.fullmatch(r"\+[1-9]\d{7,14}", cleaned):
            raise ValueError("Use international format, e.g. +923001234567")
        return cleaned

    @field_validator("confirm_password")
    @classmethod
    def matching_passwords(cls, value, info):
        if info.data.get("password") and value != info.data["password"]:
            raise ValueError("Passwords do not match")
        return value

class VerifyRequest(BaseModel):
    email: EmailStr
    email_otp: str = Field(pattern=r"^\d{6}$")
    phone_otp: str = Field(pattern=r"^\d{6}$")

class LoginRequest(BaseModel):
    identifier: str = Field(min_length=1, max_length=254)
    password: str = Field(min_length=1, max_length=128)

class UserResponse(BaseModel):
    id: int
    username: str
    first_name: str
    last_name: str
    email: EmailStr
    is_verified: bool

    class Config:
        from_attributes = True

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
