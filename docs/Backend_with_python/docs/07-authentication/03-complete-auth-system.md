# Complete Authentication System

> Register, login, RBAC, and more

**Level:** Advanced | **Time:** 4h

[Back to Index](../README.md) | [Previous: JWT Tokens](./02-jwt-tokens.md)

---

## Table of Contents

1. [Project Structure](#project-structure)
2. [Configuration](#configuration)
3. [User Registration](#user-registration)
4. [Email Verification](#email-verification)
5. [Login Endpoint](#login-endpoint)
6. [Logout](#logout)
7. [Token Refresh](#token-refresh)
8. [Forgot/Reset Password](#forgotreset-password)
9. [Change Password](#change-password)
10. [Role-Based Access Control (RBAC)](#role-based-access-control-rbac)
11. [Permission Decorators](#permission-decorators)
12. [Session Management](#session-management)
13. [Security Best Practices](#security-best-practices)
14. [API Key Authentication](#api-key-authentication)
15. [Exercises](#exercises)
16. [Summary](#summary)
17. [Navigation](#navigation)

---

## Project Structure

```
auth_system/
├── app/
│   ├── main.py
│   ├── config.py
│   ├── database.py
│   ├── models/user.py
│   ├── schemas/auth.py
│   ├── services/auth_service.py
│   ├── routers/auth.py
│   ├── middleware/auth.py
│   └── utils/security.py
├── tests/
│   └── test_auth.py
├── requirements.txt
└── .env.example
```

---

## Configuration

```python
# app/config.py
from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    APP_NAME: str = "Auth System"
    DEBUG: bool = False
    DATABASE_URL: str = "postgresql+asyncpg://user:password@localhost:5432/auth_db"
    REDIS_URL: str = "redis://localhost:6379/0"
    JWT_SECRET_KEY: str = "your-secret-key-change-in-production"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    BCRYPT_ROUNDS: int = 12
    MAX_LOGIN_ATTEMPTS: int = 5
    LOCKOUT_DURATION_MINUTES: int = 30
    RATE_LIMIT_REQUESTS: int = 100
    RATE_LIMIT_WINDOW_SECONDS: int = 60

    class Config:
        env_file = ".env"

settings = Settings()
```

---

## User Registration

### User Model

```python
# app/models/user.py
from sqlalchemy import Column, String, Boolean, DateTime, Integer, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
import uuid

Base = declarative_base()

class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String(255), unique=True, nullable=False, index=True)
    username = Column(String(50), unique=True, nullable=False, index=True)
    full_name = Column(String(100), nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(20), default="user", nullable=False)
    is_active = Column(Boolean, default=False)
    is_verified = Column(Boolean, default=False)
    failed_login_attempts = Column(Integer, default=0)
    locked_until = Column(DateTime, nullable=True)
    password_changed_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    last_login_at = Column(DateTime, nullable=True)

    sessions = relationship("Session", back_populates="user", cascade="all, delete-orphan")

    @property
    def is_locked(self) -> bool:
        if self.locked_until and self.locked_until > datetime.now(timezone.utc):
            return True
        return False
```

### Registration Schema and Endpoint

```python
# app/schemas/auth.py
from pydantic import BaseModel, EmailStr, Field

class UserRegistration(BaseModel):
    email: EmailStr
    username: str = Field(..., min_length=3, max_length=30, pattern=r'^[a-zA-Z0-9_]+$')
    password: str = Field(..., min_length=8, max_length=128)
    full_name: str = Field(..., min_length=2, max_length=100)

# app/routers/auth.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.services.auth_service import AuthService

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=dict, status_code=status.HTTP_201_CREATED)
async def register(registration: UserRegistration, db: AsyncSession = Depends(get_db)):
    auth_service = AuthService(db)
    try:
        user = await auth_service.register(
            email=registration.email,
            username=registration.username,
            password=registration.password,
            full_name=registration.full_name
        )
        return {"message": "User registered successfully", "user_id": str(user.id)}
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
```

### Registration Service

```python
# app/services/auth_service.py
from app.models.user import User
from app.utils.security import get_password_hash
from sqlalchemy import select

class AuthService:
    def __init__(self, db):
        self.db = db

    async def register(self, email, username, password, full_name) -> User:
        existing = await self.db.execute(select(User).where(User.email == email))
        if existing.scalar_one_or_none():
            raise ValueError("Email already registered")

        existing = await self.db.execute(select(User).where(User.username == username))
        if existing.scalar_one_or_none():
            raise ValueError("Username already taken")

        user = User(
            email=email, username=username, full_name=full_name,
            hashed_password=get_password_hash(password),
            is_active=False, is_verified=False
        )
        self.db.add(user)
        await self.db.commit()
        await self.db.refresh(user)
        return user
```

---

## Email Verification

```python
# app/services/email_service.py
import secrets
from datetime import datetime, timedelta, timezone

class EmailService:
    async def send_verification_email(self, email: str, user_id: str):
        token = secrets.token_urlsafe(32)
        expires_at = datetime.now(timezone.utc) + timedelta(hours=24)
        # Store token in database
        # Send verification email with token link
        verification_url = f"http://localhost:8000/verify-email?token={token}"
        # await send_email(to=email, subject="Verify your email", body=f"Click: {verification_url}")

    async def verify_email(self, token: str) -> bool:
        # Find token in database, check expiry
        # Update user: is_verified=True, is_active=True
        # Delete used token
        return True

@router.get("/verify-email")
async def verify_email(token: str):
    email_service = EmailService()
    if not await email_service.verify_email(token):
        raise HTTPException(status_code=400, detail="Invalid or expired token")
    return {"message": "Email verified successfully"}
```

---

## Login Endpoint

```python
# app/schemas/auth.py
class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int

# app/services/auth_service.py
async def login(self, email, password, ip_address=None, user_agent=None) -> dict:
    user = await self.get_user_by_email(email)
    if not user:
        raise ValueError("Invalid credentials")
    if user.is_locked:
        raise ValueError("Account is locked. Try again later")
    if not verify_password(password, user.hashed_password):
        await self.handle_failed_login(user)
        raise ValueError("Invalid credentials")
    if not user.is_verified:
        raise ValueError("Email not verified")

    user.failed_login_attempts = 0
    user.locked_until = None
    user.last_login_at = datetime.now(timezone.utc)
    await self.db.commit()

    access_token = create_access_token(data={"sub": str(user.id), "role": user.role})
    refresh_token = create_refresh_token(data={"sub": str(user.id)})

    return {"access_token": access_token, "refresh_token": refresh_token,
            "token_type": "bearer", "expires_in": settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60}

async def handle_failed_login(self, user):
    user.failed_login_attempts += 1
    if user.failed_login_attempts >= settings.MAX_LOGIN_ATTEMPTS:
        user.locked_until = datetime.now(timezone.utc) + timedelta(minutes=settings.LOCKOUT_DURATION_MINUTES)
    await self.db.commit()

# app/routers/auth.py
from fastapi.security import OAuth2PasswordRequestForm

@router.post("/login", response_model=TokenResponse)
async def login(request: Request, form_data: OAuth2PasswordRequestForm = Depends(), db=Depends(get_db)):
    auth_service = AuthService(db)
    try:
        result = await auth_service.login(form_data.username, form_data.password, request.client.host)
        return TokenResponse(**result)
    except ValueError as e:
        raise HTTPException(status_code=401, detail=str(e))
```

---

## Logout

```python
# app/services/token_blacklist.py
import redis.asyncio as redis

class TokenBlacklist:
    def __init__(self, redis_url="redis://localhost:6379"):
        self.redis = redis.from_url(redis_url)

    async def blacklist_token(self, token, expires_at):
        ttl = int((expires_at - datetime.now(timezone.utc)).total_seconds())
        if ttl > 0:
            await self.redis.setex(f"blacklist:{token}", ttl, "blacklisted")

    async def is_blacklisted(self, token):
        return await self.redis.get(f"blacklist:{token}") is not None

blacklist = TokenBlacklist()

@router.post("/logout")
async def logout(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    payload = jwt.decode(token, settings.JWT_SECRET_KEY, algorithms=[settings.JWT_ALGORITHM])
    expires_at = datetime.fromtimestamp(payload["exp"], tz=timezone.utc)
    await blacklist.blacklist_token(token, expires_at)
    return {"message": "Successfully logged out"}
```

---

## Token Refresh

```python
# app/schemas/auth.py
class RefreshTokenRequest(BaseModel):
    refresh_token: str

# app/services/auth_service.py
async def refresh_token(self, refresh_token: str) -> dict:
    payload = decode_token(refresh_token)
    if not payload or payload.get("type") != "refresh":
        raise ValueError("Invalid refresh token")

    user = await self.get_user_by_id(payload.get("sub"))
    if not user or not user.is_active:
        raise ValueError("User not found or inactive")

    return {
        "access_token": create_access_token({"sub": str(user.id), "role": user.role}),
        "refresh_token": create_refresh_token({"sub": str(user.id)}),
        "token_type": "bearer"
    }

@router.post("/refresh", response_model=TokenResponse)
async def refresh_token(request: RefreshTokenRequest, db=Depends(get_db)):
    try:
        result = await AuthService(db).refresh_token(request.refresh_token)
        return TokenResponse(**result)
    except ValueError as e:
        raise HTTPException(status_code=401, detail=str(e))
```

---

## Forgot/Reset Password

```python
# app/schemas/auth.py
class PasswordResetRequest(BaseModel):
    email: EmailStr

class PasswordReset(BaseModel):
    token: str
    new_password: str = Field(..., min_length=8)

# app/services/auth_service.py
async def forgot_password(self, email: str):
    user = await self.get_user_by_email(email)
    if not user:
        return  # Don't reveal if user exists

    reset_token = secrets.token_urlsafe(32)
    expires_at = datetime.now(timezone.utc) + timedelta(hours=1)
    # Store reset token in database
    # Send reset email: f"http://localhost:8000/reset-password?token={reset_token}"

async def reset_password(self, token: str, new_password: str):
    # Find token in database, check expiry, validate not used
    # Update password: hashed_password = get_password_hash(new_password)
    # Mark token as used
    pass

@router.post("/forgot-password")
async def forgot_password(request: PasswordResetRequest, db=Depends(get_db)):
    await AuthService(db).forgot_password(request.email)
    return {"message": "If the email exists, a reset link has been sent"}

@router.post("/reset-password")
async def reset_password(request: PasswordReset, db=Depends(get_db)):
    try:
        await AuthService(db).reset_password(request.token, request.new_password)
        return {"message": "Password reset successfully"}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
```

---

## Change Password

```python
# app/schemas/auth.py
class ChangePassword(BaseModel):
    current_password: str
    new_password: str = Field(..., min_length=8)

# app/services/auth_service.py
async def change_password(self, user_id, current_password, new_password):
    user = await self.get_user_by_id(user_id)
    if not verify_password(current_password, user.hashed_password):
        raise ValueError("Current password is incorrect")
    user.hashed_password = get_password_hash(new_password)
    user.password_changed_at = datetime.now(timezone.utc)
    await self.db.commit()

@router.post("/change-password")
async def change_password(request: ChangePassword, current_user=Depends(get_current_user), db=Depends(get_db)):
    try:
        await AuthService(db).change_password(current_user["id"], request.current_password, request.new_password)
        return {"message": "Password changed successfully"}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
```

---

## Role-Based Access Control (RBAC)

```python
from enum import Enum

class Role(str, Enum):
    USER = "user"
    MODERATOR = "moderator"
    ADMIN = "admin"
    SUPER_ADMIN = "super_admin"

class Permission(str, Enum):
    READ_OWN_PROFILE = "read_own_profile"
    UPDATE_OWN_PROFILE = "update_own_profile"
    CREATE_POST = "create_post"
    READ_POST = "read_post"
    UPDATE_POST = "update_post"
    DELETE_POST = "delete_post"
    READ_ALL_USERS = "read_all_users"
    UPDATE_USER = "update_user"
    DELETE_USER = "delete_user"
    MANAGE_ROLES = "manage_roles"

ROLE_PERMISSIONS = {
    Role.USER: [Permission.READ_OWN_PROFILE, Permission.UPDATE_OWN_PROFILE, Permission.CREATE_POST, Permission.READ_POST],
    Role.MODERATOR: [Permission.READ_OWN_PROFILE, Permission.UPDATE_OWN_PROFILE, Permission.READ_POST, Permission.UPDATE_POST, Permission.DELETE_POST],
    Role.ADMIN: [Permission.READ_OWN_PROFILE, Permission.UPDATE_OWN_PROFILE, Permission.READ_ALL_USERS, Permission.UPDATE_USER, Permission.DELETE_USER],
    Role.SUPER_ADMIN: [Permission.READ_OWN_PROFILE, Permission.UPDATE_OWN_PROFILE, Permission.READ_ALL_USERS, Permission.UPDATE_USER, Permission.DELETE_USER, Permission.MANAGE_ROLES],
}

class AccessControl:
    def has_permission(self, user_role: Role, permission: Permission) -> bool:
        return permission in ROLE_PERMISSIONS.get(user_role, [])

access_control = AccessControl()
```

---

## Permission Decorators

```python
from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

security = HTTPBearer()

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    payload = decode_token(credentials.credentials)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token")
    return payload

def require_permission(permission: Permission):
    async def checker(current_user: dict = Depends(get_current_user)):
        user_role = Role(current_user.get("role", "user"))
        if not access_control.has_permission(user_role, permission):
            raise HTTPException(status_code=403, detail=f"Missing permission: {permission.value}")
        return current_user
    return checker

def require_role(role: Role):
    async def checker(current_user: dict = Depends(get_current_user)):
        user_role = Role(current_user.get("role", "user"))
        if user_role != role and user_role != Role.SUPER_ADMIN:
            raise HTTPException(status_code=403, detail=f"Required role: {role.value}")
        return current_user
    return checker

# Usage
@app.delete("/posts/{post_id}")
async def delete_post(post_id: str, user=Depends(require_permission(Permission.DELETE_POST))):
    return {"message": "Post deleted"}

@app.get("/admin/users")
async def get_all_users(user=Depends(require_role(Role.ADMIN))):
    return {"users": []}
```

---

## Session Management

### In-Memory Sessions

```python
import secrets
from datetime import datetime, timedelta, timezone

class Session:
    def __init__(self, session_id, user_id, created_at, expires_at, ip_address=None, user_agent=None):
        self.session_id = session_id
        self.user_id = user_id
        self.created_at = created_at
        self.expires_at = expires_at
        self.ip_address = ip_address
        self.user_agent = user_agent

    def is_expired(self):
        return datetime.now(timezone.utc) > self.expires_at

class SessionManager:
    def __init__(self):
        self.sessions = {}

    def create_session(self, user_id, ip_address=None, user_agent=None, ttl_hours=24):
        session_id = secrets.token_urlsafe(32)
        now = datetime.now(timezone.utc)
        session = Session(session_id, user_id, now, now + timedelta(hours=ttl_hours), ip_address, user_agent)
        self.sessions[session_id] = session
        return session

    def get_session(self, session_id):
        session = self.sessions.get(session_id)
        if session and not session.is_expired():
            return session
        return None

    def delete_user_sessions(self, user_id):
        self.sessions = {k: v for k, v in self.sessions.items() if v.user_id != user_id}
```

### Redis Sessions

```python
import redis.asyncio as redis
import json

class RedisSessionManager:
    def __init__(self, redis_url="redis://localhost:6379"):
        self.redis = redis.from_url(redis_url)
        self.prefix = "session:"

    async def create_session(self, user_id, data=None, ttl_hours=24):
        session_id = secrets.token_urlsafe(32)
        session_data = {"user_id": user_id, "created_at": datetime.now(timezone.utc).isoformat(), **(data or {})}
        await self.redis.setex(f"{self.prefix}{session_id}", timedelta(hours=ttl_hours), json.dumps(session_data))
        return session_id

    async def get_session(self, session_id):
        data = await self.redis.get(f"{self.prefix}{session_id}")
        return json.loads(data) if data else None

    async def delete_session(self, session_id):
        await self.redis.delete(f"{self.prefix}{session_id}")

    async def delete_user_sessions(self, user_id):
        cursor = 0
        while True:
            cursor, keys = await self.redis.scan(cursor=cursor, match=f"{self.prefix}*", count=100)
            for key in keys:
                data = await self.redis.get(key)
                if data and json.loads(data).get("user_id") == user_id:
                    await self.redis.delete(key)
            if cursor == 0:
                break
```

---

## Security Best Practices

### CORS Configuration

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:3000", "https://yourdomain.com"],
    allow_credentials=True, allow_methods=["*"], allow_headers=["Authorization", "Content-Type"])
```

### CSRF Protection

```python
from starlette.middleware.base import BaseHTTPMiddleware

class CSRFMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request, call_next):
        if request.method in ["POST", "PUT", "DELETE", "PATCH"]:
            if request.headers.get("Authorization", "").startswith("Bearer "):
                return await call_next(request)
            csrf_token = request.headers.get("X-CSRF-Token")
            if not csrf_token:
                return Response(content="Missing CSRF token", status_code=403)
        return await call_next(request)
```

### Rate Limiting

```python
from collections import defaultdict
import time

class RateLimiter:
    def __init__(self):
        self.requests = defaultdict(list)

    def is_rate_limited(self, identifier, max_requests=100, window_seconds=60):
        now = time.time()
        self.requests[identifier] = [t for t in self.requests[identifier] if t > now - window_seconds]
        if len(self.requests[identifier]) >= max_requests:
            return True
        self.requests[identifier].append(now)
        return False

rate_limiter = RateLimiter()

class RateLimitMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request, call_next):
        if rate_limiter.is_rate_limited(request.client.host):
            return Response(content="Rate limit exceeded", status_code=429)
        return await call_next(request)
```

### Security Headers

```python
class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request, call_next):
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        response.headers["Content-Security-Policy"] = "default-src 'self'"
        return response
```

---

## API Key Authentication

```python
import secrets
import hashlib

class APIKeyManager:
    def __init__(self):
        self.api_keys = {}

    def generate_api_key(self, user_id, name, permissions=None, rate_limit=1000):
        raw_key = f"sk_{secrets.token_hex(32)}"
        key_hash = hashlib.sha256(raw_key.encode()).hexdigest()
        api_key = {"id": str(uuid.uuid4()), "key_hash": key_hash, "name": name,
                    "user_id": user_id, "permissions": permissions or [], "rate_limit": rate_limit,
                    "is_active": True, "created_at": datetime.now(timezone.utc)}
        self.api_keys[api_key["id"]] = api_key
        return raw_key, api_key

    def validate_api_key(self, raw_key):
        key_hash = hashlib.sha256(raw_key.encode()).hexdigest()
        for api_key in self.api_keys.values():
            if api_key["key_hash"] == key_hash and api_key["is_active"]:
                return api_key
        return None

from fastapi import Security
from fastapi.security import APIKeyHeader

API_KEY_HEADER = APIKeyHeader(name="X-API-Key", auto_error=False)

async def validate_api_key(api_key: str = Security(API_KEY_HEADER)):
    if not api_key:
        raise HTTPException(status_code=401, detail="API key required")
    validated = APIKeyManager().validate_api_key(api_key)
    if not validated:
        raise HTTPException(status_code=401, detail="Invalid API key")
    return validated

@app.get("/api/data")
async def get_data(api_key=Depends(validate_api_key)):
    return {"data": "sensitive data"}
```

---

## Exercises

### Exercise 1: Complete Auth System

Build a complete authentication system with all endpoints: register, login, logout, email verification, password reset, change password, and token refresh.

### Exercise 2: RBAC System

Implement a full role-based access control system with roles, permissions, middleware, and admin routes.

### Exercise 3: Session Management

Build a session management system with Redis sessions, session rotation, and suspicious activity detection.

### Exercise 4: Rate Limiting

Implement comprehensive rate limiting: IP-based, API key-based, and user-based with sliding window algorithm.

### Exercise 5: Security Audit

Conduct a security audit: test for vulnerabilities, implement all security headers, add CSRF protection, set up monitoring.

---

## Summary

- **Registration**: Validate input, hash password, send verification email
- **Login**: Verify credentials, check lockout, issue tokens
- **Logout**: Blacklist tokens, invalidate sessions
- **Token Refresh**: Rotate tokens, detect reuse
- **Password Reset**: Secure tokens, time-limited, single-use
- **RBAC**: Define roles, check permissions on every request
- **Sessions**: Use Redis for scalability, implement invalidation
- **Security**: HTTPS, CORS, CSRF, XSS, rate limiting, headers

---

## Navigation

**Previous:** [JWT Tokens](./02-jwt-tokens.md) | **Next:** Advanced Patterns

---

*Part of the [Backend with Python](../README.md) series*
