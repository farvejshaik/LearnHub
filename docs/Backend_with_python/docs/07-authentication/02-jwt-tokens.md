# JWT Tokens

> JSON Web Tokens for stateless authentication

**Level:** Advanced | **Time:** 3h

[Back to Index](../README.md) | [Previous: Password Security](./01-password-security.md)

---

## Table of Contents

1. [What is JWT](#what-is-jwt)
2. [JWT Structure](#jwt-structure)
3. [JWT Types](#jwt-types)
4. [Token Creation in Python](#token-creation-in-python)
5. [Token Validation](#token-validation)
6. [Token Expiration](#token-expiration)
7. [Token Refresh Flow](#token-refresh-flow)
8. [Security Best Practices](#security-best-practices)
9. [JWT vs Session Tokens](#jwt-vs-session-tokens)
10. [Exercises](#exercises)
11. [Summary](#summary)
12. [Navigation](#navigation)

---

## What is JWT

JWT (JSON Web Token) is a compact, URL-safe means of representing claims between two parties. It is an open standard (RFC 7519) commonly used for authentication and information exchange.

### Key Characteristics

- **Self-contained**: The token itself contains all necessary information
- **Stateless**: No server-side session storage required
- **Compact**: Can be passed in URLs, HTTP headers, or cookies
- **Tamper-proof**: The signature ensures data integrity

### When to Use JWT

- API authentication (REST, GraphQL)
- Microservices communication
- Single Sign-On (SSO)
- Third-party API authorization

---

## JWT Structure

A JWT consists of three parts separated by dots: `Header.Payload.Signature`

```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjE1MTYyNDI2MjJ9.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c
```

### Header

Contains metadata about the token, typically the signing algorithm and token type.

```json
{
  "alg": "HS256",
  "typ": "JWT"
}
```

Common algorithms:
- `HS256`: HMAC using SHA-256 (symmetric — same key signs and verifies)
- `HS384`: HMAC using SHA-384
- `HS512`: HMAC using SHA-512
- `RS256`: RSASSA using SHA-256 (asymmetric — public/private key pair)
- `RS384`: RSASSA using SHA-384
- `RS512`: RSASSA using SHA-512
- `ES256`: ECDSA using P-256 curve

### Payload

Contains claims — statements about the entity and additional data.

```json
{
  "sub": "1234567890",
  "name": "John Doe",
  "email": "john@example.com",
  "role": "admin",
  "iat": 1516239022,
  "exp": 1516242622
}
```

**Registered claims** (recommended):

| Claim | Description |
|-------|-------------|
| `iss` | Issuer — who created the token |
| `sub` | Subject — the user or entity the token represents |
| `aud` | Audience — who the token is intended for |
| `exp` | Expiration time (Unix timestamp) |
| `nbf` | Not before — token not valid before this time |
| `iat` | Issued at — when the token was created |
| `jti` | JWT ID — unique identifier for the token |

### Signature

Used to verify the sender and ensure the message wasn't changed.

```python
import hmac
import hashlib
import base64

def create_signature(header: str, payload: str, secret: str) -> str:
    signing_input = f"{header}.{payload}"
    signature = hmac.new(
        secret.encode(),
        signing_input.encode(),
        hashlib.sha256
    ).digest()
    return base64.urlsafe_b64encode(signature).rstrip(b'=').decode()
```

---

## JWT Types

### Access Token

- **Purpose**: Used to access protected resources
- **Lifespan**: Short-lived (15-30 minutes)
- **Contains**: User identity, permissions, token type
- **Storage**: Memory or short-lived cookie

### Refresh Token

- **Purpose**: Used to obtain new access tokens
- **Lifespan**: Long-lived (7-30 days)
- **Contains**: User identifier, token type
- **Storage**: Secure storage (httpOnly cookie)

### Why Two Tokens

1. **Security**: Short-lived access tokens limit damage if stolen
2. **UX**: Users don't need to re-login frequently
3. **Revocation**: Refresh tokens can be revoked to force logout
4. **Performance**: Access tokens are validated without database lookups

---

## Token Creation in Python

### Installation

```bash
pip install python-jose[cryptography]
```

### Token Configuration

```python
from datetime import datetime, timedelta, timezone
from jose import JWTError, jwt
from pydantic import BaseModel

class TokenConfig:
    SECRET_KEY = "your-secret-key-keep-it-safe"
    ALGORITHM = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES = 30
    REFRESH_TOKEN_EXPIRE_DAYS = 7
```

### Creating Access Tokens

```python
def create_access_token(data: dict, expires_delta: timedelta | None = None) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (
        expires_delta or timedelta(minutes=TokenConfig.ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    to_encode.update({
        "exp": expire,
        "iat": datetime.now(timezone.utc),
        "type": "access"
    })
    return jwt.encode(to_encode, TokenConfig.SECRET_KEY, algorithm=TokenConfig.ALGORITHM)
```

### Creating Refresh Tokens

```python
def create_refresh_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(days=TokenConfig.REFRESH_TOKEN_EXPIRE_DAYS)
    to_encode.update({
        "exp": expire,
        "iat": datetime.now(timezone.utc),
        "type": "refresh"
    })
    return jwt.encode(to_encode, TokenConfig.SECRET_KEY, algorithm=TokenConfig.ALGORITHM)
```

### Usage

```python
# Create tokens for a user
access_token = create_access_token({"sub": "user@example.com", "role": "user"})
refresh_token = create_refresh_token({"sub": "user@example.com"})

print(f"Access token: {access_token}")
print(f"Refresh token: {refresh_token}")
```

### With FastAPI Security

```python
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

security = HTTPBearer()

async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
) -> dict:
    token = credentials.credentials
    payload = decode_token(token)
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token"
        )
    return payload
```

---

## Token Validation

### Basic Validation

```python
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

security = HTTPBearer()

def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    token = credentials.credentials
    try:
        payload = jwt.decode(
            token,
            TokenConfig.SECRET_KEY,
            algorithms=[TokenConfig.ALGORITHM]
        )
        if payload.get("type") != "access":
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token type"
            )
        return payload
    except JWTError as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Token validation failed: {str(e)}"
        )
```

### Token Decode Utility

```python
from jose import JWTError, jwt
from typing import Optional

def decode_token(token: str) -> Optional[dict]:
    try:
        payload = jwt.decode(
            token,
            TokenConfig.SECRET_KEY,
            algorithms=[TokenConfig.ALGORITHM]
        )
        return payload
    except JWTError:
        return None
```

### Validation Checks

When validating a JWT, always check:

1. **Signature**: Is the token signed with the correct secret?
2. **Expiration**: Has the token expired (`exp` claim)?
3. **Not Before**: Is the token valid yet (`nbf` claim)?
4. **Issuer**: Was it issued by a trusted issuer (`iss` claim)?
5. **Audience**: Is it intended for this service (`aud` claim)?
6. **Token Type**: Is it the right type (access vs refresh)?

---

## Token Expiration

### Checking Expiration

```python
from datetime import datetime, timedelta, timezone

def check_token_expiration(token: str) -> dict:
    try:
        payload = jwt.decode(
            token,
            TokenConfig.SECRET_KEY,
            algorithms=[TokenConfig.ALGORITHM],
            options={"verify_exp": True}
        )
        exp = datetime.fromtimestamp(payload["exp"], tz=timezone.utc)
        if exp < datetime.now(timezone.utc):
            return {"valid": False, "reason": "Token expired"}
        return {"valid": True, "expires_at": exp.isoformat()}
    except JWTError:
        return {"valid": False, "reason": "Invalid token"}
```

### Token Lifetime Management

```python
from datetime import datetime, timedelta, timezone

class TokenManager:
    def __init__(self, access_expire_minutes: int = 30, refresh_expire_days: int = 7):
        self.access_expire_minutes = access_expire_minutes
        self.refresh_expire_days = refresh_expire_days

    def get_access_token_expiry(self) -> datetime:
        return datetime.now(timezone.utc) + timedelta(minutes=self.access_expire_minutes)

    def get_refresh_token_expiry(self) -> datetime:
        return datetime.now(timezone.utc) + timedelta(days=self.refresh_expire_days)

    def token_seconds_until_expiry(self, token: dict) -> int:
        exp = datetime.fromtimestamp(token["exp"], tz=timezone.utc)
        now = datetime.now(timezone.utc)
        delta = exp - now
        return max(0, int(delta.total_seconds()))
```

---

## Token Refresh Flow

### How It Works

1. Client sends expired access token
2. Server returns 401 Unauthorized
3. Client sends refresh token to `/refresh` endpoint
4. Server validates refresh token and issues new access + refresh tokens
5. Client stores new tokens and retries the original request

### Implementation

```python
from fastapi import HTTPException, status

async def refresh_access_token(refresh_token: str) -> dict:
    try:
        payload = jwt.decode(
            refresh_token,
            TokenConfig.SECRET_KEY,
            algorithms=[TokenConfig.ALGORITHM]
        )
        if payload.get("type") != "refresh":
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token type"
            )

        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token payload"
            )

        new_access_token = create_access_token({"sub": user_id})
        new_refresh_token = create_refresh_token({"sub": user_id})

        return {
            "access_token": new_access_token,
            "refresh_token": new_refresh_token,
            "token_type": "bearer"
        }
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token"
        )
```

### FastAPI Endpoint

```python
from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()

class RefreshTokenRequest(BaseModel):
    refresh_token: str

class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"

@router.post("/refresh", response_model=TokenResponse)
async def refresh_token(request: RefreshTokenRequest):
    result = await refresh_access_token(request.refresh_token)
    return TokenResponse(**result)
```

### Token Rotation

Best practice: issue a new refresh token each time one is used (token rotation).

```python
async def refresh_with_rotation(refresh_token: str) -> dict:
    # Decode and validate
    payload = jwt.decode(
        refresh_token,
        TokenConfig.SECRET_KEY,
        algorithms=[TokenConfig.ALGORITHM]
    )

    if payload.get("type") != "refresh":
        raise HTTPException(status_code=401, detail="Invalid token type")

    # Check if refresh token was already used (token reuse detection)
    jti = payload.get("jti")
    if await is_refresh_token_used(jti):
        # Potential token theft — invalidate all user tokens
        await invalidate_all_user_tokens(payload.get("sub"))
        raise HTTPException(status_code=401, detail="Token reuse detected")

    # Mark current refresh token as used
    await mark_refresh_token_used(jti)

    # Issue new tokens
    user_id = payload.get("sub")
    new_access = create_access_token({"sub": user_id})
    new_refresh = create_refresh_token({"sub": user_id})

    return {
        "access_token": new_access,
        "refresh_token": new_refresh,
        "token_type": "bearer"
    }
```

---

## Security Best Practices

### 1. Never Store Sensitive Data in JWT

JWTs are base64-encoded, not encrypted. Anyone can decode the payload.

```python
# BAD — exposes sensitive data
token = create_access_token({
    "sub": user_id,
    "password_hash": "...",  # NEVER do this
    "ssn": "123-45-6789"     # NEVER do this
})

# GOOD — only include necessary, non-sensitive claims
token = create_access_token({
    "sub": user_id,
    "role": "user"
})
```

### 2. Use HTTPS

Always transmit tokens over HTTPS to prevent interception.

### 3. Keep Tokens Short-Lived

```python
# Access token: 15-30 minutes
ACCESS_TOKEN_EXPIRE_MINUTES = 30

# Refresh token: 7-30 days
REFRESH_TOKEN_EXPIRE_DAYS = 7
```

### 4. Validate All Claims

```python
payload = jwt.decode(
    token,
    SECRET_KEY,
    algorithms=[ALGORITHM],
    options={
        "verify_exp": True,
        "verify_nbf": True,
        "verify_iat": True,
        "verify_aud": True,
    },
    audience="your-api",
    issuer="your-auth-server"
)
```

### 5. Rotate Secrets Periodically

```python
# Support multiple secret keys for graceful rotation
VALID_SECRET_KEYS = [
    "current-secret-key",
    "previous-secret-key"  # Keep old key during rotation
]

def decode_token_with_key_rotation(token: str) -> dict:
    for key in VALID_SECRET_KEYS:
        try:
            payload = jwt.decode(token, key, algorithms=[ALGORITHM])
            return payload
        except JWTError:
            continue
    raise JWTError("Invalid token")
```

### 6. Use Strong Algorithms

```python
# Single server: HS256 is fine
ALGORITHM = "HS256"

# Distributed systems: use RS256 (asymmetric)
# Private key signs, public key verifies
ALGORITHM = "RS256"
```

### 7. Store Tokens Securely

```javascript
// Frontend: prefer httpOnly cookies over localStorage
// httpOnly cookies are immune to XSS attacks
// localStorage is accessible to JavaScript

// If using localStorage, be extra careful about XSS
localStorage.setItem("access_token", token); // Less secure
```

---

## JWT vs Session Tokens

| Feature | JWT | Session Tokens |
|---------|-----|----------------|
| Storage | Client-side (localStorage/cookie) | Server-side (memory/DB) |
| Scalability | Horizontal (stateless) | Requires shared store |
| Size | Larger (contains claims) | Smaller (just ID) |
| Performance | No server lookup | Database lookup on every request |
| Revocation | Difficult (needs blacklist) | Easy (delete session) |
| Cross-domain | Supported | Limited |
| Mobile support | Excellent | Poor |

### When to Use JWT

- Stateless APIs
- Microservices architectures
- Third-party API authorization
- Mobile applications

### When to Use Sessions

- Traditional web applications
- When easy revocation is critical
- Server-rendered applications
- When you need real-time session control

---

## Exercises

### Exercise 1: Basic JWT Implementation

Create a simple JWT authentication system with:
- User registration and login endpoints
- Access and refresh token generation
- Token validation middleware
- Password hashing with bcrypt

### Exercise 2: Token Refresh Flow

Implement a complete token refresh flow:
- Access token expires after 15 minutes
- Refresh token expires after 7 days
- Implement token rotation on refresh
- Handle refresh token reuse detection

### Exercise 3: JWT with RSA Keys

Implement JWT authentication using RS256:
- Generate RSA key pair
- Sign tokens with private key
- Verify tokens with public key
- Distribute public key to resource servers

### Exercise 4: Token Blacklist

Build a token blacklisting system:
- Blacklist tokens on logout
- Store blacklisted tokens in Redis with TTL
- Check blacklist on every request
- Clean up expired blacklisted tokens

### Exercise 5: JWT Security Audit

Write a security audit script that:
- Decodes a JWT without verification
- Checks for common security issues
- Validates all claims
- Reports potential vulnerabilities

---

## Summary

- **JWT = Header + Payload + Signature**
- **Access tokens** are short-lived (15-30 min)
- **Refresh tokens** are long-lived (7-30 days)
- **Always validate** signature, expiration, and claims
- **Never store sensitive data** in JWT payload
- **Use HTTPS** and **rotate secrets** regularly
- **Token rotation** on refresh prevents token reuse attacks

---

## Navigation

**Previous:** [Password Security](./01-password-security.md) | **Next:** [Complete Auth System](./03-complete-auth-system.md)

---

*Part of the [Backend with Python](../README.md) series*
