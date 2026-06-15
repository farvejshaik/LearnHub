# Security and Authentication

> JWT, OAuth2, and password hashing

**Level:** Advanced | **Time:** 4h

[Back to Index](../README.md) | [Previous: Database](./05-database-integration.md)

---

## Table of Contents

1. [Introduction to API Security](#introduction-to-api-security)
2. [OAuth2 with FastAPI](#oauth2-with-fastapi)
3. [Password Hashing](#password-hashing)
4. [JWT Tokens](#jwt-tokens)
5. [Access and Refresh Tokens](#access-and-refresh-tokens)
6. [Protected Endpoints](#protected-endpoints)
7. [Role-Based Access Control](#role-based-access-control)
8. [CORS Configuration](#cors-configuration)
9. [Security Headers](#security-headers)
10. [Exercises](#exercises)

---

## Introduction to API Security

Securing your API is critical. This chapter covers industry-standard practices for authentication and authorization in FastAPI.

### Security Fundamentals

- **Authentication**: Verifying who the user is
- **Authorization**: Determining what the user can do
- **Confidentiality**: Ensuring data is not exposed to unauthorized parties
- **Integrity**: Ensuring data has not been tampered with

### Security Stack

```
Client Request
    ↓
CORS Middleware
    ↓
Rate Limiter
    ↓
Authentication (JWT)
    ↓
Authorization (Roles)
    ↓
Endpoint Handler
    ↓
Response
```

---

## OAuth2 with FastAPI

FastAPI provides built-in OAuth2 support through `fastapi.security`.

### OAuth2PasswordBearer

```python
from fastapi import Depends, FastAPI
from fastapi.security import OAuth2PasswordBearer

app = FastAPI()

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")


@app.get("/items/")
async def read_items(token: str = Depends(oauth2_scheme)):
    return {"token": token}
```

The `tokenUrl` parameter specifies where the client should obtain the token. This automatically adds the `Authorization: Bearer <token>` header to Swagger UI.

### OAuth2 with Forms

```python
from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from . import crud, models, schemas
from .database import get_db

app = FastAPI()


@app.post("/token")
async def login_for_access_token(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
    user = crud.authenticate_user(
        db, username=form_data.username, password=form_data.password
    )
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token = crud.create_access_token(data={"sub": user.username})
    return {"access_token": access_token, "token_type": "bearer"}
```

### Scopes

```python
from fastapi.security import OAuth2PasswordBearer

oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl="token",
    scopes={"me": "Read information about current user", "admin": "Admin operations"},
)


@app.get("/users/me/", scopes=["me"])
async def read_current_user(token: str = Depends(oauth2_scheme)):
    return {"token": token}
```

---

## Password Hashing

Never store passwords in plain text. Use `passlib` with bcrypt.

### Installation

```bash
pip install passlib[bcrypt] python-multipart
```

### Hashing Passwords

```python
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)
```

### Usage in Models

```python
from pydantic import BaseModel


class UserCreate(BaseModel):
    username: str
    email: str
    password: str


class UserInDB(BaseModel):
    username: str
    email: str
    hashed_password: str


def create_user(user: UserCreate) -> UserInDB:
    hashed_password = get_password_hash(user.password)
    return UserInDB(
        username=user.username,
        email=user.email,
        hashed_password=hashed_password,
    )


# Verification
user = create_user(UserCreate(username="alice", email="alice@example.com", password="secret"))
is_valid = verify_password("secret", user.hashed_password)  # True
is_invalid = verify_password("wrong", user.hashed_password)  # False
```

### Alternative Hashers

```python
from passlib.context import CryptContext

# SHA-256 (less secure, but faster)
pwd_context_sha = CryptContext(schemes=["sha256_crypt"], deprecated="auto")

# Argon2 (most secure)
pwd_context_argon = CryptContext(schemes=["argon2"], deprecated="auto")

# pbkdf2_sha256
pwd_context_pbkdf2 = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")
```

---

## JWT Tokens

JSON Web Tokens (JWT) are the standard for stateless authentication.

### Installation

```bash
pip install python-jose[cryptography]
```

### Creating Tokens

```python
from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt

SECRET_KEY = "your-secret-key-keep-it-secret"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt
```

### Decoding Tokens

```python
from jose import JWTError, jwt


def decode_token(token: str) -> dict:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except JWTError:
        raise ValueError("Invalid token")


# Usage
token = create_access_token(data={"sub": "alice"})
payload = decode_token(token)
print(payload["sub"])  # alice
```

### Token Structure

A JWT consists of three parts:

```
Header.Payload.Signature

Header: {"alg": "HS256", "typ": "JWT"}
Payload: {"sub": "alice", "exp": 1700000000}
Signature: HMACSHA256(base64(header) + "." + base64(payload), secret)
```

---

## Access and Refresh Tokens

Separate short-lived access tokens from long-lived refresh tokens.

### Token Pair

```python
from datetime import datetime, timedelta
from typing import Optional
from jose import jwt
from pydantic import BaseModel


SECRET_KEY = "your-secret-key"
REFRESH_SECRET_KEY = "your-refresh-secret-key"
ALGORITHM = "HS256"


class TokenPair(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


def create_token_pair(data: dict) -> TokenPair:
    # Access token: 30 minutes
    access_expire = datetime.utcnow() + timedelta(minutes=30)
    access_payload = {**data, "exp": access_expire, "type": "access"}
    access_token = jwt.encode(access_payload, SECRET_KEY, algorithm=ALGORITHM)

    # Refresh token: 7 days
    refresh_expire = datetime.utcnow() + timedelta(days=7)
    refresh_payload = {**data, "exp": refresh_expire, "type": "refresh"}
    refresh_token = jwt.encode(refresh_payload, REFRESH_SECRET_KEY, algorithm=ALGORITHM)

    return TokenPair(access_token=access_token, refresh_token=refresh_token)


def refresh_access_token(refresh_token: str) -> str:
    try:
        payload = jwt.decode(refresh_token, REFRESH_SECRET_KEY, algorithms=[ALGORITHM])
        if payload.get("type") != "refresh":
            raise ValueError("Invalid token type")
        new_access_expire = datetime.utcnow() + timedelta(minutes=30)
        new_payload = {
            "sub": payload["sub"],
            "exp": new_access_expire,
            "type": "access",
        }
        return jwt.encode(new_payload, SECRET_KEY, algorithm=ALGORITHM)
    except Exception:
        raise ValueError("Invalid refresh token")
```

### Refresh Endpoint

```python
from fastapi import HTTPException, status


@app.post("/refresh", response_model=schemas.Token)
async def refresh_token(token: str):
    try:
        new_access_token = refresh_access_token(token)
        return {"access_token": new_access_token, "token_type": "bearer"}
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token",
        )
```

---

## Protected Endpoints

Use dependencies to protect endpoints.

### get_current_user Dependency

```python
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from sqlalchemy.orm import Session

from . import models, schemas
from .database import get_db

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")


async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> models.User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception

    user = db.query(models.User).filter(models.User.username == username).first()
    if user is None:
        raise credentials_exception
    return user


async def get_current_active_user(
    current_user: models.User = Depends(get_current_user),
) -> models.User:
    if current_user.is_active:
        return current_user
    raise HTTPException(status_code=400, detail="Inactive user")
```

### Using in Endpoints

```python
@app.get("/users/me/", response_model=schemas.User)
async def read_users_me(
    current_user: models.User = Depends(get_current_active_user),
):
    return current_user


@app.get("/users/me/items/")
async def read_own_items(
    current_user: models.User = Depends(get_current_active_user),
):
    return [{"item_id": "Foo", "owner": current_user.username}]
```

### Full Authentication Flow

```python
from datetime import datetime, timedelta
from typing import Optional

from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from jose import JWTError, jwt
from passlib.context import CryptContext
from pydantic import BaseModel

app = FastAPI()

SECRET_KEY = "your-secret-key-keep-it-secret"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")


# Fake database
fake_users_db = {
    "alice": {
        "username": "alice",
        "full_name": "Alice Smith",
        "email": "alice@example.com",
        "hashed_password": pwd_context.hash("secret"),
        "disabled": False,
    }
}


class Token(BaseModel):
    access_token: str
    token_type: str


class User(BaseModel):
    username: str
    email: Optional[str] = None
    full_name: Optional[str] = None
    disabled: Optional[bool] = None


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)


def get_user(db: dict, username: str) -> Optional[dict]:
    if username in db:
        user_dict = db[username]
        return User(**user_dict)
    return None


def authenticate_user(db: dict, username: str, password: str) -> Optional[User]:
    user = get_user(db, username)
    if not user:
        return None
    if not verify_password(password, fake_users_db[username]["hashed_password"]):
        return None
    return user


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


async def get_current_user(token: str = Depends(oauth2_scheme)) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    user = get_user(fake_users_db, username=username)
    if user is None:
        raise credentials_exception
    return user


@app.post("/token", response_model=Token)
async def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends()):
    user = authenticate_user(fake_users_db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}


@app.get("/users/me/", response_model=User)
async def read_users_me(current_user: User = Depends(get_current_user)):
    return current_user
```

---

## Role-Based Access Control

Implement RBAC to restrict access based on user roles.

### Role Definitions

```python
from enum import Enum


class Role(str, Enum):
    ADMIN = "admin"
    MANAGER = "manager"
    USER = "user"


class UserWithRole(User):
    role: Role = Role.USER
```

### Role Checker Dependency

```python
from functools import wraps
from typing import List


def require_roles(allowed_roles: List[Role]):
    async def role_checker(
        current_user: models.User = Depends(get_current_user),
    ) -> models.User:
        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Insufficient permissions",
            )
        return current_user
    return role_checker


# Usage
@app.get("/admin/dashboard/")
async def admin_dashboard(
    current_user: models.User = Depends(require_roles([Role.ADMIN])),
):
    return {"message": f"Welcome to admin dashboard, {current_user.username}"}


@app.get("/manager/reports/")
async def manager_reports(
    current_user: models.User = Depends(require_roles([Role.ADMIN, Role.MANAGER])),
):
    return {"message": f"Reports for {current_user.username}"}
```

### Permission-Based Access

```python
from typing import Set


PERMISSIONS = {
    Role.ADMIN: {"users:read", "users:write", "users:delete", "tasks:read", "tasks:write"},
    Role.MANAGER: {"users:read", "tasks:read", "tasks:write"},
    Role.USER: {"tasks:read"},
}


def require_permission(permission: str):
    async def permission_checker(
        current_user: models.User = Depends(get_current_user),
    ) -> models.User:
        user_permissions = PERMISSIONS.get(current_user.role, set())
        if permission not in user_permissions:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Permission '{permission}' required",
            )
        return current_user
    return permission_checker


# Usage
@app.delete("/users/{user_id}")
async def delete_user(
    user_id: int,
    current_user: models.User = Depends(require_permission("users:delete")),
):
    return {"message": f"User {user_id} deleted by {current_user.username}"}
```

---

## CORS Configuration

Cross-Origin Resource Sharing controls which domains can access your API.

### Basic Setup

```python
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Allowed origins
    allow_credentials=True,  # Allow cookies
    allow_methods=["*"],  # Allow all methods
    allow_headers=["*"],  # Allow all headers
)
```

### Production CORS

```python
ALLOWED_ORIGINS = [
    "https://yourdomain.com",
    "https://www.yourdomain.com",
    "https://admin.yourdomain.com",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "PATCH"],
    allow_headers=["Authorization", "Content-Type"],
    expose_headers=["X-Total-Count"],
    max_age=600,  # Cache preflight requests for 10 minutes
)
```

---

## Security Headers

Add security headers to protect against common attacks.

### Security Headers Middleware

```python
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        response: Response = await call_next(request)

        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Strict-Transport-Security"] = (
            "max-age=31536000; includeSubDomains"
        )
        response.headers["Content-Security-Policy"] = "default-src 'self'"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = (
            "camera=(), microphone=(), geolocation=()"
        )

        return response


app.add_middleware(SecurityHeadersMiddleware)
```

### Rate Limiting Headers

```python
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from collections import defaultdict
import time


class RateLimitMiddleware(BaseHTTPMiddleware):
    def __init__(self, app, max_requests: int = 100, window_seconds: int = 60):
        super().__init__(app)
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self.requests = defaultdict(list)

    async def dispatch(self, request: Request, call_next):
        client_ip = request.client.host
        now = time.time()

        # Clean old requests
        self.requests[client_ip] = [
            req_time for req_time in self.requests[client_ip]
            if now - req_time < self.window_seconds
        ]

        if len(self.requests[client_ip]) >= self.max_requests:
            return Response(
                content="Rate limit exceeded",
                status_code=429,
                headers={
                    "Retry-After": str(self.window_seconds),
                    "X-RateLimit-Limit": str(self.max_requests),
                    "X-RateLimit-Remaining": "0",
                },
            )

        self.requests[client_ip].append(now)
        response = await call_next(request)
        remaining = self.max_requests - len(self.requests[client_ip])
        response.headers["X-RateLimit-Limit"] = str(self.max_requests)
        response.headers["X-RateLimit-Remaining"] = str(remaining)
        return response
```

---

## Exercises

### Exercise 1: Complete Auth System
Build a full authentication system with:
- User registration with password hashing
- Login endpoint returning JWT
- Protected `/users/me` endpoint
- Token refresh endpoint

### Exercise 2: Role-Based Access
Extend Exercise 1 with:
- Three roles: admin, editor, viewer
- Admin can manage all users
- Editor can create and edit content
- Viewer can only read content

### Exercise 3: Security Hardening
Implement the following:
- Rate limiting (100 requests per minute)
- Security headers
- CORS configuration for production
- Input validation on all endpoints

### Exercise 4: OAuth2 Integration
Create OAuth2 integration with Google:
- Redirect to Google for authentication
- Handle callback with authorization code
- Exchange code for access token
- Create or retrieve user from database

---

**Next → [Middleware and Exception Handling](./07-middleware-exceptions.md)**

[Back to Index](../README.md) | [Previous: Database](./05-database-integration.md)
