import secrets
import smtplib
from email.message import EmailMessage
from twilio.rest import Client
from .config import settings

def generate_otp() -> str:
    return f"{secrets.randbelow(1_000_000):06d}"

def send_email_otp(destination: str, code: str) -> None:
    if settings.smtp_host and settings.smtp_username and settings.smtp_password and settings.smtp_from:
        msg = EmailMessage()
        msg["Subject"] = "Your Sentinel AI verification code"
        msg["From"] = settings.smtp_from
        msg["To"] = destination
        msg.set_content(
            f"Your Sentinel AI email verification code is {code}. "
            f"It expires in {settings.otp_expire_minutes} minutes. Do not share this code."
        )
        with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=20) as server:
            if settings.smtp_starttls:
                server.starttls()
            server.login(settings.smtp_username, settings.smtp_password)
            server.send_message(msg)
    elif settings.dev_otp_mode:
        print(f"[DEV ONLY] Sentinel AI EMAIL OTP for {destination}: {code}")
    else:
        raise RuntimeError("Email OTP provider is not configured.")

def send_sms_otp(destination: str, code: str) -> None:
    if settings.twilio_account_sid and settings.twilio_auth_token and settings.twilio_from_number:
        client = Client(settings.twilio_account_sid, settings.twilio_auth_token)
        client.messages.create(
            body=f"Your Sentinel AI phone verification code is {code}. "
                 f"It expires in {settings.otp_expire_minutes} minutes. Do not share it.",
            from_=settings.twilio_from_number,
            to=destination,
        )
    elif settings.dev_otp_mode:
        print(f"[DEV ONLY] Sentinel AI SMS OTP for {destination}: {code}")
    else:
        raise RuntimeError("SMS OTP provider is not configured.")
