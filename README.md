<<<<<<< HEAD
# Sentinel AI — Authentication Module

A starter authentication module for the Sentinel AI FYP using **React + Vite** and **FastAPI**.

## Included
- Animated welcome screen with split-panel transition
- Sign-up form: first name, last name, CNIC, phone, email, password, confirm password
- Separate email and SMS OTP delivery and verification
- Login with username **or email** plus password
- English, Spanish, and Urdu interface translations (Urdu uses RTL layout)
- Dark navy futuristic security theme and light/dark toggle
- FastAPI backend, SQLAlchemy models, JWT access tokens, password hashing
- SQLite by default; PostgreSQL supported through `DATABASE_URL`
- SMTP email and Twilio SMS provider integrations
- Protected starter dashboard
- `.env.example` files and setup instructions

## Project structure
```text
sentinel-ai-auth/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   ├── security.py
│   │   ├── otp.py
│   │   └── routers/auth.py
│   ├── .env.example
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── App.jsx
    │   ├── api.js
    │   ├── translations.js
    │   ├── main.jsx
    │   └── styles.css
    ├── .env.example
    ├── index.html
    └── package.json
```

## Requirements
- Python 3.10+
- Node.js 18+
- PostgreSQL (optional; SQLite is used by default)

## 1. Configure the backend
```bash
cd backend
python -m venv .venv
# macOS/Linux:
source .venv/bin/activate
# Windows PowerShell:
# .venv\Scripts\Activate.ps1

pip install -r requirements.txt
cp .env.example .env
```

Edit `backend/.env`:
- Set a long, random `SECRET_KEY`.
- Configure SMTP settings to send email OTPs.
- Configure Twilio credentials and a Twilio phone number to send SMS OTPs.
- Set `DATABASE_URL` to PostgreSQL if desired.

Example PostgreSQL URL:
```env
DATABASE_URL=postgresql+psycopg://sentinel_user:your_password@localhost:5432/sentinel_ai
```

### Email OTP (SMTP)
Use an SMTP account/provider that permits authenticated sending. For Gmail, create an App Password with 2-Step Verification enabled; do not use your normal Gmail password.

### SMS OTP (Twilio)
Create a Twilio account, obtain Account SID and Auth Token, and use a Twilio phone number capable of sending SMS. Enter these in `.env`. Phone numbers should be entered in international E.164 format, e.g. `+923001234567`.

### Development-only OTP mode
If SMTP/Twilio are not configured and `DEV_OTP_MODE=true`, OTPs are printed in the backend terminal for local testing. **This is not production delivery.** Set `DEV_OTP_MODE=false` when deploying.

Run the API:
```bash
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```
API docs: http://127.0.0.1:8000/docs

## 2. Configure the frontend
In another terminal:
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Open the Vite URL shown in the terminal (usually http://localhost:5173).

If the API is hosted elsewhere, update `VITE_API_URL` in `frontend/.env`.

## 3. Signup and verification flow
1. Submit the signup form.
2. Backend creates a pending account and sends a six-digit email OTP and a separate SMS OTP.
3. Enter both codes in the verification view.
4. Backend marks the account verified only after both codes match.
5. Frontend signs the user in and opens the dashboard.

The pending account is stored before verification. A new signup using the same email or username is rejected until the pending record is removed or verified. For a production deployment, add a cleanup job for expired pending accounts.

## 4. Login
Login accepts the account's email address or username in the identifier field. The signup form currently derives the username from the email prefix; users can log in with either.

## Security and production checklist
This is an FYP starter implementation, not a completed security audit. Before production:
- Use HTTPS and secure deployment secrets.
- Use PostgreSQL and database migrations (Alembic) rather than relying on `create_all`.
- Add rate limiting, CAPTCHA/abuse controls, OTP resend cooldowns, lockouts, and audit logging.
- Store OTPs as keyed hashes rather than plaintext; add cleanup of expired OTPs and pending users.
- Consider using a dedicated SMS/OTP provider and verified sender configuration.
- Add password reset, email/phone change verification, refresh-token rotation, and session revocation.
- Review CNIC collection, retention, encryption, and access controls; collect only what the project genuinely needs.
- Configure CORS to the exact deployed frontend origin.
- Do not commit `.env` files or provider credentials.

## Notes
- The dashboard is a protected placeholder landing page for the next FYP phase.
- This starter uses one email OTP and one SMS OTP, both required. OTP delivery requires real provider credentials.
- Twilio trial accounts may only send messages to verified destination numbers.
=======
# Safesphere-AI
FYP-PROJECT
>>>>>>> 3fc69ebf7d3d709e05df6c50561847afc4c337e6
