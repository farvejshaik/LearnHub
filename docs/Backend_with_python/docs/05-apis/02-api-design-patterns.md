# API Design Patterns

> Pagination, versioning, error handling, and documentation

**Level:** Intermediate | **Time:** 3h

[Back to Index](../README.md) | [Previous: HTTP Fundamentals](./01-http-rest-fundamentals.md)

---

## Table of Contents

1. [API Versioning](#1-api-versioning)
2. [Pagination](#2-pagination)
3. [Filtering and Sorting](#3-filtering-and-sorting)
4. [Error Handling](#4-error-handling)
5. [API Documentation](#5-api-documentation)
6. [Rate Limiting](#6-rate-limiting)
7. [CORS](#7-cors)
8. [API Security](#8-api-security)
9. [Mini-Project: Complete REST API](#9-mini-project-complete-rest-api)
10. [Exercises](#10-exercises)

---

## 1. API Versioning

### Why Version APIs?

- Backward compatibility for existing clients
- Gradual migration to new API versions
- Breaking changes without breaking existing integrations
- Multiple client versions coexisting

### URL-Based Versioning

The most common approach. Version is part of the URL path.

```
GET /api/v1/users
GET /api/v2/users
```

**Pros:**
- Simple to implement
- Easy to understand
- Cacheable
- Clear in browser/client

**Cons:**
- URL pollution
- Violates REST (same resource, different URLs)
- Harder to maintain many versions

### Header-Based Versioning

Version is specified in the request header.

```http
GET /api/users HTTP/1.1
Host: api.example.com
Accept: application/vnd.myapi.v2+json
```

Or using a custom header:

```http
GET /api/users HTTP/1.1
Api-Version: 2
```

**Pros:**
- Clean URLs
- Follows REST principles
- Easy to change version

**Cons:**
- Less visible/documented
- Harder to test in browser
- Cache key must include header

### Query Parameter Versioning

Version is a query parameter.

```
GET /api/users?version=2
GET /api/users?v=2
```

**Pros:**
- Easy to implement
- Visible in URL
- Easy to change

**Cons:**
- Pollutes query string
- Can be forgotten
- Cache complexity

### When to Version

**Version when:**
- Changing response structure
- Removing fields
- Changing field types
- Changing authentication methods
- Major behavioral changes

**Do not version when:**
- Adding new optional fields
- Adding new endpoints
- Bug fixes
- Documentation updates

### Breaking vs Non-Breaking Changes

```python
# v1 Response
{
  "name": "John Doe",
  "address": "123 Main St"  # Simple string
}

# v2 Response (breaking change)
{
  "name": "John Doe",
  "address": {
    "street": "123 Main St",
    "city": "Springfield",
    "state": "IL",
    "zip": "62701"
  }  # Changed to object
}
```

**Non-breaking changes (no version bump needed):**
- Adding new optional fields
- Adding new endpoints
- Adding new optional query parameters
- Adding new headers

---

## 2. Pagination

### Why Pagination?

- Reduces server load
- Decreases network bandwidth
- Improves response time
- Prevents memory issues
- Better user experience

### Page-Based Pagination

Uses page number and items per page.

**Request:**

```
GET /api/products?page=1&perPage=20
GET /api/products?page=2&perPage=20
```

**Response:**

```json
{
  "data": [...],
  "pagination": {
    "currentPage": 1,
    "perPage": 20,
    "totalItems": 150,
    "totalPages": 8,
    "hasNext": true,
    "hasPrev": false
  }
}
```

**Python Implementation:**

```python
from fastapi import FastAPI, Query
from typing import List, Optional
import math

app = FastAPI()

@app.get("/api/products")
async def get_products(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100)
):
    offset = (page - 1) * per_page

    products = await db.products.find().skip(offset).limit(per_page).to_list()
    total = await db.products.count_documents()

    return {
        "data": products,
        "pagination": {
            "currentPage": page,
            "perPage": per_page,
            "totalItems": total,
            "totalPages": math.ceil(total / per_page),
            "hasNext": page * per_page < total,
            "hasPrev": page > 1
        }
    }
```

### Cursor-Based Pagination

Uses a cursor (opaque string) pointing to a specific item.

**Request:**

```
GET /api/products?cursor=eyJpZCI6MTIzfQ&limit=20
GET /api/products?limit=20  # First page
```

**Response:**

```json
{
  "data": [...],
  "pagination": {
    "nextCursor": "eyJpZCI6MTQzfQ",
    "previousCursor": "eyJpZCI6MTAzfQ",
    "hasNext": true,
    "hasPrev": true,
    "limit": 20
  }
}
```

**Python Implementation:**

```python
import base64
import json
from fastapi import FastAPI, Query
from typing import Optional

app = FastAPI()

def encode_cursor(data: dict) -> str:
    return base64.b64encode(json.dumps(data).encode()).decode()

def decode_cursor(cursor: str) -> dict:
    return json.loads(base64.b64decode(cursor).decode())

@app.get("/api/products")
async def get_products(
    cursor: Optional[str] = None,
    limit: int = Query(20, ge=1, le=100)
):
    query = {}

    if cursor:
        cursor_data = decode_cursor(cursor)
        query["_id"] = {"$gt": cursor_data["id"]}

    products = await db.products.find(query).limit(limit + 1).to_list(limit + 1)

    has_next = len(products) > limit
    if has_next:
        products = products[:limit]

    next_cursor = None
    if has_next:
        next_cursor = encode_cursor({"id": products[-1]["_id"]})

    return {
        "data": products,
        "pagination": {
            "nextCursor": next_cursor,
            "hasNext": has_next,
            "limit": limit
        }
    }
```

### Offset Pagination

Similar to page-based but uses offset directly.

**Request:**

```
GET /api/products?offset=0&limit=20
GET /api/products?offset=20&limit=20
```

**Response:**

```json
{
  "data": [...],
  "pagination": {
    "offset": 0,
    "limit": 20,
    "total": 150
  }
}
```

### Keyset Pagination

Uses the last seen value of a sorted column.

**Request:**

```
GET /api/products?created_after=2024-01-15T10:30:00Z&limit=20
```

### Pagination Comparison

| Method | Pros | Cons | Best For |
|--------|------|------|----------|
| Page-based | Simple, intuitive | Performance issues with deep pages | Small datasets, UI pagination |
| Cursor-based | Consistent performance | Cannot jump to specific page | Infinite scroll, real-time feeds |
| Offset | Flexible | Same as page-based | Admin dashboards |
| Keyset | Very fast | Requires indexed column | Time-series data |

### Pagination Best Practices

```python
# Always set defaults and maximums
page = max(1, page)
per_page = min(per_page, 100)  # Cap at 100
per_page = max(1, per_page)    # Minimum 1

# Include pagination metadata
response = {
    "data": items,
    "pagination": {
        "page": page,
        "perPage": per_page,
        "total": total_count,
        "totalPages": math.ceil(total_count / per_page)
    }
}
```

---

## 3. Filtering and Sorting

### Query Parameter Design

**Simple filtering:**

```
GET /api/products?category=electronics
GET /api/products?status=active
GET /api/products?category=electronics&status=active
```

**Operators:**

```
GET /api/products?price[gte]=100&price[lte]=500
GET /api/products?created_at[gte]=2024-01-01
GET /api/products?name[contains]=laptop
GET /api/products?name[startswith]=Mac
```

**Array filtering:**

```
GET /api/products?category=electronics&category=books
GET /api/products?category[]=electronics&category[]=books
```

### Complex Filtering Implementation

```python
from fastapi import FastAPI, Query
from typing import List, Optional
from datetime import datetime

app = FastAPI()

@app.get("/api/products")
async def get_products(
    category: Optional[str] = None,
    min_price: Optional[float] = Query(None, ge=0),
    max_price: Optional[float] = Query(None, ge=0),
    brand: Optional[str] = None,
    in_stock: Optional[bool] = None,
    created_after: Optional[datetime] = None,
    search: Optional[str] = None
):
    query = {}

    if category:
        query["category"] = category

    if min_price is not None or max_price is not None:
        query["price"] = {}
        if min_price is not None:
            query["price"]["$gte"] = min_price
        if max_price is not None:
            query["price"]["$lte"] = max_price

    if brand:
        query["brand"] = brand

    if in_stock is not None:
        query["stock"] = {"$gt": 0} if in_stock else {"$eq": 0}

    if created_after:
        query["createdAt"] = {"$gte": created_after}

    if search:
        query["$text"] = {"$search": search}

    products = await db.products.find(query).to_list()
    return {"data": products}
```

### Sorting Patterns

**Single field sorting:**

```
GET /api/products?sort=price           # Ascending
GET /api/products?sort=-price          # Descending
```

**Multiple field sorting:**

```
GET /api/products?sort=category,-price  # Sort by category asc, then price desc
GET /api/products?sort=-createdAt,name  # Newest first, then alphabetical
```

**Implementation:**

```python
from fastapi import FastAPI, Query
from typing import Optional

app = FastAPI()

@app.get("/api/products")
async def get_products(
    sort: Optional[str] = Query(None, regex="^-?[a-z_]+(,-?[a-z_]+)*$")
):
    sort_config = []

    if sort:
        for field in sort.split(","):
            if field.startswith("-"):
                sort_config.append((field[1:], -1))
            else:
                sort_config.append((field, 1))
    else:
        sort_config = [("_id", -1)]  # Default: newest first

    products = await db.products.find().sort(sort_config).to_list()
    return {"data": products}
```

### Field Selection

**Include specific fields:**

```
GET /api/products?fields=id,name,price
```

**Exclude specific fields:**

```
GET /api/products?fields=-password,-__v
```

**Implementation:**

```python
@app.get("/api/products")
async def get_products(
    fields: Optional[str] = None
):
    projection = {}

    if fields:
        for field in fields.split(","):
            if field.startswith("-"):
                projection[field[1:]] = 0
            else:
                projection[field] = 1

    products = await db.products.find({}, projection).to_list()
    return {"data": products}
```

---

## 4. Error Handling

### Error Response Format

Use a consistent error format across your API:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": [
      {
        "field": "email",
        "message": "Invalid email format",
        "value": "not-an-email"
      },
      {
        "field": "password",
        "message": "Password must be at least 8 characters",
        "value": "123"
      }
    ],
    "timestamp": "2024-01-15T10:30:00Z",
    "requestId": "550e8400-e29b-41d4-a716-446655440000"
  }
}
```

### Validation Errors

```python
from fastapi import FastAPI, HTTPException, status
from pydantic import BaseModel, EmailStr, validator

app = FastAPI()

class CreateUserRequest(BaseModel):
    name: str
    email: EmailStr
    age: int

    @validator('age')
    def age_must_be_valid(cls, v):
        if v < 0 or v > 150:
            raise ValueError('Age must be between 0 and 150')
        return v

@app.post("/api/users", status_code=status.HTTP_201_CREATED)
async def create_user(user: CreateUserRequest):
    # Validation happens automatically via Pydantic
    # If validation fails, FastAPI returns 422 with details
    pass
```

**Custom validation error response:**

```python
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request, exc):
    errors = []
    for error in exc.errors():
        errors.append({
            "field": ".".join(str(loc) for loc in error["loc"]),
            "message": error["msg"],
            "type": error["type"]
        })

    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "error": {
                "code": "VALIDATION_ERROR",
                "message": "Request validation failed",
                "details": errors
            }
        }
    )
```

### Not Found Errors

```python
@app.get("/api/users/{user_id}")
async def get_user(user_id: str):
    user = await db.users.find_one({"_id": user_id})

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={
                "code": "USER_NOT_FOUND",
                "message": f"User with id {user_id} not found"
            }
        )

    return user
```

### Authentication Errors

```python
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

security = HTTPBearer()

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = decode_token(credentials.credentials)
        user = await db.users.find_one({"_id": payload["sub"]})

        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail={
                    "code": "INVALID_TOKEN",
                    "message": "Token is invalid or expired"
                },
                headers={"WWW-Authenticate": "Bearer"}
            )

        return user
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={
                "code": "INVALID_TOKEN",
                "message": "Token is invalid or expired"
            },
            headers={"WWW-Authenticate": "Bearer"}
        )

@app.get("/api/profile")
async def get_profile(user = Depends(get_current_user)):
    return user
```

### Rate Limit Errors

```python
@app.exception_handler(RateLimitExceeded)
async def rate_limit_handler(request, exc):
    return JSONResponse(
        status_code=status.HTTP_429_TOO_MANY_REQUESTS,
        content={
            "error": {
                "code": "RATE_LIMIT_EXCEEDED",
                "message": "Too many requests. Please try again later.",
                "retryAfter": 60
            }
        },
        headers={
            "Retry-After": "60",
            "X-RateLimit-Limit": "100",
            "X-RateLimit-Remaining": "0",
            "X-RateLimit-Reset": str(int(time.time()) + 60)
        }
    )
```

### Global Error Handler

```python
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from datetime import datetime

app = FastAPI()

class APIError(Exception):
    def __init__(self, code: str, message: str, status_code: int = 400, details: list = None):
        self.code = code
        self.message = message
        self.status_code = status_code
        self.details = details or []

@app.exception_handler(APIError)
async def api_error_handler(request: Request, exc: APIError):
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": {
                "code": exc.code,
                "message": exc.message,
                "details": exc.details,
                "timestamp": datetime.utcnow().isoformat() + "Z",
                "requestId": request.state.request_id if hasattr(request.state, 'request_id') else None
            }
        }
    )

# Usage
@app.get("/api/users/{user_id}")
async def get_user(user_id: str):
    user = await db.users.find_one({"_id": user_id})

    if not user:
        raise APIError(
            code="USER_NOT_FOUND",
            message=f"User {user_id} not found",
            status_code=404
        )

    return user
```

### Error Logging

```python
import logging
from datetime import datetime

logger = logging.getLogger(__name__)

@app.exception_handler(APIError)
async def api_error_handler(request: Request, exc: APIError):
    logger.error(
        f"API Error: {exc.code}",
        extra={
            "request_id": request.state.request_id,
            "path": request.url.path,
            "method": request.method,
            "status_code": exc.status_code,
            "error_code": exc.code,
            "message": exc.message,
            "details": exc.details,
            "timestamp": datetime.utcnow().isoformat()
        }
    )

    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": {
                "code": exc.code,
                "message": exc.message,
                "details": exc.details
            }
        }
    )
```

---

## 5. API Documentation

### OpenAPI/Swagger

FastAPI automatically generates OpenAPI documentation.

**Access points:**
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`
- OpenAPI JSON: `http://localhost:8000/openapi.json`

**Configure in FastAPI:**

```python
from fastapi import FastAPI

app = FastAPI(
    title="My API",
    description="A comprehensive REST API for task management",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
    contact={
        "name": "API Support",
        "email": "support@example.com",
        "url": "https://example.com/support"
    },
    license_info={
        "name": "MIT",
        "url": "https://opensource.org/licenses/MIT"
    }
)
```

### API Description with Examples

```python
from fastapi import FastAPI, Body
from pydantic import BaseModel, EmailStr
from typing import Optional, List

class CreateUserRequest(BaseModel):
    name: str = Body(..., example="John Doe", description="Full name of the user")
    email: EmailStr = Body(..., example="john@example.com", description="Valid email address")
    age: Optional[int] = Body(None, example=25, description="User's age (0-150)")
    role: str = Body("user", description="User role: 'user', 'admin', 'moderator'")

    class Config:
        schema_extra = {
            "example": {
                "name": "John Doe",
                "email": "john@example.com",
                "age": 25,
                "role": "user"
            }
        }

class UserResponse(BaseModel):
    id: str
    name: str
    email: str
    age: Optional[int]
    role: str
    createdAt: str

    class Config:
        schema_extra = {
            "example": {
                "id": "507f1f77bcf86cd799439011",
                "name": "John Doe",
                "email": "john@example.com",
                "age": 25,
                "role": "user",
                "createdAt": "2024-01-15T10:30:00Z"
            }
        }

@app.post(
    "/api/users",
    response_model=UserResponse,
    status_code=201,
    summary="Create a new user",
    description="Create a new user with the provided information. Email must be unique.",
    response_description="The created user object",
    responses={
        201: {"description": "User created successfully"},
        409: {"description": "User with this email already exists"},
        422: {"description": "Validation error"}
    },
    tags=["users"]
)
async def create_user(user: CreateUserRequest):
    """
    Create a new user with the following information:

    - **name**: Full name of the user (required)
    - **email**: Valid email address, must be unique (required)
    - **age**: User's age between 0 and 150 (optional)
    - **role**: User role, defaults to 'user' (optional)
    """
    pass
```

### Authentication Documentation

```python
from fastapi.security import OAuth2PasswordBearer

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

app = FastAPI(
    security=[{"BearerAuth": []}],
    openapi_tags=[
        {
            "name": "users",
            "description": "Operations with users"
        },
        {
            "name": "products",
            "description": "Operations with products"
        }
    ]
)

def custom_openapi():
    if app.openapi_schema:
        return app.openapi_schema

    openapi_schema = get_openapi(
        title=app.title,
        version=app.version,
        description=app.description,
        routes=app.routes,
    )

    openapi_schema["components"]["securitySchemes"] = {
        "BearerAuth": {
            "type": "http",
            "scheme": "bearer",
            "bearerFormat": "JWT",
            "description": "Enter your JWT token"
        }
    }

    app.openapi_schema = openapi_schema
    return app.openapi_schema

app.openapi = custom_openapi
```

---

## 6. Rate Limiting

### Why Rate Limit?

- **Prevent abuse**: Stop DDoS and brute force attacks
- **Fair usage**: Ensure all users get access
- **Cost control**: Manage infrastructure costs
- **Compliance**: Meet API provider requirements

### Rate Limit Headers

```http
HTTP/1.1 200 OK
X-RateLimit-Limit: 100          # Max requests per window
X-RateLimit-Remaining: 97       # Requests left
X-RateLimit-Reset: 1705334400   # Unix timestamp when window resets
Retry-After: 60                 # Seconds to wait (on 429)
```

### Fixed Window Counter

```python
import time
from collections import defaultdict

class FixedWindowRateLimiter:
    def __init__(self, max_requests: int, window_seconds: int):
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self.requests = defaultdict(list)

    def is_allowed(self, client_id: str) -> bool:
        now = time.time()
        window_start = now - self.window_seconds

        self.requests[client_id] = [
            req_time for req_time in self.requests[client_id]
            if req_time > window_start
        ]

        if len(self.requests[client_id]) >= self.max_requests:
            return False

        self.requests[client_id].append(now)
        return True

limiter = FixedWindowRateLimiter(max_requests=100, window_seconds=60)
```

### Sliding Window Log

```python
import time
from collections import deque, defaultdict

class SlidingWindowLogRateLimiter:
    def __init__(self, max_requests: int, window_seconds: int):
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self.requests = defaultdict(deque)

    def is_allowed(self, client_id: str) -> bool:
        now = time.time()
        window_start = now - self.window_seconds

        while self.requests[client_id] and self.requests[client_id][0] < window_start:
            self.requests[client_id].popleft()

        if len(self.requests[client_id]) >= self.max_requests:
            return False

        self.requests[client_id].append(now)
        return True
```

### Token Bucket

```python
import time
from collections import defaultdict

class TokenBucketRateLimiter:
    def __init__(self, capacity: int, refill_rate: float):
        self.capacity = capacity
        self.refill_rate = refill_rate  # tokens per second
        self.tokens = defaultdict(lambda: capacity)
        self.last_refill = defaultdict(time.time)

    def is_allowed(self, client_id: str) -> bool:
        now = time.time()

        time_passed = now - self.last_refill[client_id]
        self.tokens[client_id] = min(
            self.capacity,
            self.tokens[client_id] + time_passed * self.refill_rate
        )
        self.last_refill[client_id] = now

        if self.tokens[client_id] >= 1:
            self.tokens[client_id] -= 1
            return True

        return False
```

### FastAPI Rate Limiting Implementation

```python
from fastapi import FastAPI, Request, HTTPException
from fastapi.responses import JSONResponse
import time
from collections import defaultdict

app = FastAPI()

class RateLimiter:
    def __init__(self, requests_per_minute: int = 60):
        self.requests_per_minute = requests_per_minute
        self.requests = defaultdict(list)

    def __call__(self, request: Request):
        client_ip = request.client.host
        now = time.time()

        self.requests[client_ip] = [
            req_time for req_time in self.requests[client_ip]
            if req_time > now - 60
        ]

        if len(self.requests[client_ip]) >= self.requests_per_minute:
            retry_after = int(self.requests[client_ip][0] + 60 - now) + 1
            raise HTTPException(
                status_code=429,
                detail="Rate limit exceeded",
                headers={
                    "Retry-After": str(retry_after),
                    "X-RateLimit-Limit": str(self.requests_per_minute),
                    "X-RateLimit-Remaining": "0",
                    "X-RateLimit-Reset": str(int(now + retry_after))
                }
            )

        self.requests[client_ip].append(now)

rate_limiter = RateLimiter(requests_per_minute=60)

@app.get("/api/data")
async def get_data(request: Request):
    rate_limiter(request)
    return {"data": "some data"}
```

### Rate Limiting Algorithms Comparison

| Algorithm | Pros | Cons | Use Case |
|-----------|------|------|----------|
| Fixed Window | Simple, low memory | Burst at window edges | Basic limiting |
| Sliding Window Log | Precise, no burst | High memory usage | Strict rate control |
| Sliding Window Counter | Balanced | Slightly complex | Production APIs |
| Token Bucket | Allows bursts, smooth | More complex | Variable load |

---

## 7. CORS

### What is CORS?

CORS (Cross-Origin Resource Sharing) is a security mechanism that allows or restricts web applications from making requests to a different domain than the one that served the web page.

**Same-origin policy:** Browsers block requests to different domains by default.

**Origins:**
- Same origin: `https://example.com` to `https://example.com`
- Cross origin: `https://example.com` to `https://api.example.com`
- Cross origin: `http://localhost:3000` to `http://localhost:8000`

### Preflight Requests

For certain requests (like PUT, DELETE, or custom headers), the browser sends a preflight OPTIONS request:

```http
OPTIONS /api/users/123 HTTP/1.1
Host: api.example.com
Origin: https://frontend.example.com
Access-Control-Request-Method: PUT
Access-Control-Request-Headers: Content-Type, Authorization
```

**Server response:**

```http
HTTP/1.1 204 No Content
Access-Control-Allow-Origin: https://frontend.example.com
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS
Access-Control-Allow-Headers: Content-Type, Authorization
Access-Control-Max-Age: 86400
```

### CORS Configuration in FastAPI

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://frontend.example.com",
        "https://admin.example.com",
        "http://localhost:3000"
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["X-RateLimit-Limit", "X-RateLimit-Remaining", "X-RateLimit-Reset"],
    max_age=600
)

@app.get("/api/data")
async def get_data():
    return {"data": "hello"}
```

### CORS Security Considerations

```python
# BAD: Allow all origins in production
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Never do this in production!
    allow_credentials=True  # Cannot use with allow_origins=["*"]
)

# GOOD: Specific origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://app.example.com",
        "https://admin.example.com"
    ],
    allow_credentials=True
)

# GOOD: Environment-based configuration
import os

ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Authorization", "Content-Type"]
)
```

**Security checklist:**
- Never use `allow_origins=["*"]` with `allow_credentials=True`
- Only allow necessary methods
- Only allow necessary headers
- Set appropriate `max_age` for preflight caching
- Use environment variables for origins

---

## 8. API Security

### HTTPS

Always use HTTPS in production. It encrypts data in transit.

```python
import uvicorn

# Development (HTTP)
uvicorn.run(app, host="0.0.0.0", port=8000)

# Production (HTTPS) - use reverse proxy like nginx
# Or directly:
uvicorn.run(
    app,
    host="0.0.0.0",
    port=443,
    ssl_keyfile="/path/to/key.pem",
    ssl_certfile="/path/to/cert.pem"
)
```

### Input Validation

```python
from pydantic import BaseModel, Field, validator, EmailStr
from typing import Optional, List
from datetime import datetime

class CreateUserRequest(BaseModel):
    name: str = Field(
        ...,
        min_length=1,
        max_length=100,
        regex=r"^[a-zA-Z\s'-]+$",
        description="User's full name"
    )
    email: EmailStr = Field(..., description="Valid email address")
    password: str = Field(
        ...,
        min_length=8,
        max_length=128,
        description="Password with at least 8 characters"
    )
    age: Optional[int] = Field(None, ge=0, le=150)
    tags: Optional[List[str]] = Field(None, max_items=10)

    @validator('password')
    def password_strength(cls, v):
        if not any(c.isupper() for c in v):
            raise ValueError('Password must contain at least one uppercase letter')
        if not any(c.islower() for c in v):
            raise ValueError('Password must contain at least one lowercase letter')
        if not any(c.isdigit() for c in v):
            raise ValueError('Password must contain at least one digit')
        return v

    @validator('name')
    def name_not_empty(cls, v):
        if not v.strip():
            raise ValueError('Name cannot be empty or whitespace')
        return v.strip()
```

### SQL Injection Prevention

```python
# BAD: Raw SQL with string formatting
query = f"SELECT * FROM users WHERE id = '{user_id}'"  # SQL INJECTION!

# BAD: String concatenation
query = "SELECT * FROM users WHERE email = '" + email + "'"

# GOOD: Parameterized queries (SQLAlchemy)
from sqlalchemy import text

result = await db.execute(
    text("SELECT * FROM users WHERE id = :user_id"),
    {"user_id": user_id}
)

# GOOD: ORM (SQLAlchemy)
user = await db.query(User).filter(User.id == user_id).first()

# GOOD: MongoDB with Motor
user = await db.users.find_one({"_id": user_id})
```

### XSS Prevention

```python
import html
import re

def sanitize_input(text: str) -> str:
    return html.escape(text)

def strip_html_tags(text: str) -> str:
    clean = re.compile('<.*?>')
    return re.sub(clean, '', text)

@app.post("/api/comments")
async def create_comment(content: str):
    sanitized_content = sanitize_input(content)
    # Store sanitized content
    pass
```

### API Keys

```python
from fastapi import Security, HTTPException
from fastapi.security import APIKeyHeader
import os

API_KEY = os.getenv("API_KEY")
API_KEY_NAME = "X-API-Key"

api_key_header = APIKeyHeader(name=API_KEY_NAME, auto_error=False)

async def verify_api_key(api_key: str = Security(api_key_header)):
    if api_key != API_KEY:
        raise HTTPException(
            status_code=403,
            detail="Invalid API key"
        )
    return api_key

@app.get("/api/data")
async def get_data(api_key: str = Depends(verify_api_key)):
    return {"data": "sensitive"}
```

### OAuth2 with JWT

```python
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from jose import JWTError, jwt
from passlib.context import CryptContext
from datetime import datetime, timedelta
import os

app = FastAPI()

SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: timedelta = None) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=15))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

async def get_current_user(token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception

    user = await db.users.find_one({"_id": user_id})
    if user is None:
        raise credentials_exception
    return user

@app.post("/token")
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    user = await db.users.find_one({"email": form_data.username})

    if not user or not verify_password(form_data.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": str(user["_id"])},
        expires_delta=access_token_expires
    )

    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/api/profile")
async def get_profile(current_user = Depends(get_current_user)):
    return current_user
```

### Security Best Practices Checklist

- Always use HTTPS in production
- Validate and sanitize all user input
- Use parameterized queries or ORMs
- Implement rate limiting
- Use CORS with specific origins
- Hash passwords with bcrypt
- Use JWT with short expiration times
- Never expose stack traces in production
- Use environment variables for secrets
- Implement proper error handling

---

## 9. Mini-Project: Complete REST API

### Project Setup

```bash
mkdir task-manager-api
cd task-manager-api
python -m venv venv
source venv/bin/activate
pip install fastapi uvicorn motor pymongo pydantic python-jose[cryptography] passlib[bcrypt] python-multipart
```

### Project Structure

```
task-manager-api/
├── app/
│   ├── __init__.py
│   ├── main.py
│   ├── config.py
│   ├── database.py
│   ├── models/
│   │   ├── __init__.py
│   │   ├── user.py
│   │   └── task.py
│   ├── routes/
│   │   ├── __init__.py
│   │   ├── auth.py
│   │   └── tasks.py
│   ├── middleware/
│   │   ├── __init__.py
│   │   └── rate_limiter.py
│   └── utils/
│       ├── __init__.py
│       ├── pagination.py
│       └── errors.py
├── requirements.txt
└── README.md
```

### Configuration

```python
# app/config.py
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    APP_NAME: str = "Task Manager API"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False
    MONGODB_URL: str = "mongodb://localhost:27017"
    DATABASE_NAME: str = "task_manager"
    SECRET_KEY: str = "your-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    RATE_LIMIT_PER_MINUTE: int = 60
    ALLOWED_ORIGINS: str = "http://localhost:3000"

    class Config:
        env_file = ".env"

settings = Settings()
```

### Database Setup

```python
# app/database.py
from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings

client = AsyncIOMotorClient(settings.MONGODB_URL)
db = client[settings.DATABASE_NAME]

users_collection = db.users
tasks_collection = db.tasks

async def create_indexes():
    await users_collection.create_index("email", unique=True)
    await tasks_collection.create_index("user_id")
    await tasks_collection.create_index("created_at")
    await tasks_collection.create_index([("title", "text"), ("description", "text")])
```

### Models

```python
# app/models/user.py
from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime

class UserBase(BaseModel):
    email: EmailStr
    name: str = Field(..., min_length=1, max_length=100)

class CreateUserRequest(UserBase):
    password: str = Field(..., min_length=8, max_length=128)

class UserResponse(UserBase):
    id: str
    createdAt: datetime
    updatedAt: datetime

    class Config:
        from_attributes = True
```

```python
# app/models/task.py
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum

class TaskStatus(str, Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    CANCELLED = "cancelled"

class TaskPriority(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    URGENT = "urgent"

class TaskBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=2000)
    status: TaskStatus = TaskStatus.PENDING
    priority: TaskPriority = TaskPriority.MEDIUM
    dueDate: Optional[datetime] = None
    tags: Optional[List[str]] = Field(None, max_items=10)

class CreateTaskRequest(TaskBase):
    pass

class UpdateTaskRequest(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=2000)
    status: Optional[TaskStatus] = None
    priority: Optional[TaskPriority] = None
    dueDate: Optional[datetime] = None
    tags: Optional[List[str]] = Field(None, max_items=10)

class TaskResponse(TaskBase):
    id: str
    userId: str
    createdAt: datetime
    updatedAt: datetime

    class Config:
        from_attributes = True
```

### Error Handling

```python
# app/utils/errors.py
from fastapi import HTTPException, status
from typing import Optional, List, Any

class APIError(HTTPException):
    def __init__(self, status_code: int, code: str, message: str, details: Optional[List[Any]] = None):
        self.code = code
        self.message = message
        self.details = details or []
        super().__init__(status_code=status_code, detail={
            "error": {"code": code, "message": message, "details": self.details}
        })

class NotFoundError(APIError):
    def __init__(self, resource: str, resource_id: str):
        super().__init__(
            status_code=status.HTTP_404_NOT_FOUND,
            code=f"{resource.upper()}_NOT_FOUND",
            message=f"{resource} with id {resource_id} not found"
        )

class ForbiddenError(APIError):
    def __init__(self, message: str = "You don't have permission to perform this action"):
        super().__init__(status_code=status.HTTP_403_FORBIDDEN, code="FORBIDDEN", message=message)
```

### Rate Limiter Middleware

```python
# app/middleware/rate_limiter.py
import time
from collections import defaultdict
from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse

class RateLimiterMiddleware(BaseHTTPMiddleware):
    def __init__(self, app, max_requests: int = 60, window_seconds: int = 60):
        super().__init__(app)
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self.requests = defaultdict(list)

    async def dispatch(self, request: Request, call_next):
        client_ip = request.client.host
        now = time.time()

        self.requests[client_ip] = [
            req_time for req_time in self.requests[client_ip]
            if req_time > now - self.window_seconds
        ]

        if len(self.requests[client_ip]) >= self.max_requests:
            retry_after = int(self.requests[client_ip][0] + self.window_seconds - now) + 1
            return JSONResponse(
                status_code=429,
                content={"error": {"code": "RATE_LIMIT_EXCEEDED", "message": "Too many requests", "retryAfter": retry_after}},
                headers={"Retry-After": str(retry_after), "X-RateLimit-Limit": str(self.max_requests), "X-RateLimit-Remaining": "0", "X-RateLimit-Reset": str(int(now + retry_after))}
            )

        self.requests[client_ip].append(now)
        response = await call_next(request)

        remaining = self.max_requests - len(self.requests[client_ip])
        response.headers["X-RateLimit-Limit"] = str(self.max_requests)
        response.headers["X-RateLimit-Remaining"] = str(remaining)
        response.headers["X-RateLimit-Reset"] = str(int(now + self.window_seconds))

        return response
```

### Authentication Routes

```python
# app/routes/auth.py
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from jose import jwt
from passlib.context import CryptContext
from datetime import datetime, timedelta
from app.config import settings
from app.database import users_collection
from app.models.user import CreateUserRequest, UserResponse

router = APIRouter(prefix="/api/auth", tags=["authentication"])
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: timedelta = None) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=15))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(user_data: CreateUserRequest):
    existing_user = await users_collection.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered")

    user_dict = user_data.dict()
    user_dict["hashed_password"] = get_password_hash(user_data.password)
    del user_dict["password"]
    user_dict["createdAt"] = datetime.utcnow()
    user_dict["updatedAt"] = datetime.utcnow()

    result = await users_collection.insert_one(user_dict)
    user_dict["_id"] = str(result.inserted_id)

    return UserResponse(id=user_dict["_id"], email=user_dict["email"], name=user_dict["name"], createdAt=user_dict["createdAt"], updatedAt=user_dict["updatedAt"])

@router.post("/login")
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    user = await users_collection.find_one({"email": form_data.username})

    if not user or not pwd_context.verify(form_data.password, user["hashed_password"]):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect email or password", headers={"WWW-Authenticate": "Bearer"})

    access_token = create_access_token(data={"sub": str(user["_id"])}, expires_delta=timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES))
    return {"access_token": access_token, "token_type": "bearer", "expires_in": settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60}
```

### Main Application

```python
# app/main.py
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.config import settings
from app.database import create_indexes
from app.routes import auth, tasks
from app.middleware.rate_limiter import RateLimiterMiddleware
import time
import uuid
from datetime import datetime

app = FastAPI(
    title=settings.APP_NAME,
    description="A comprehensive task management API",
    version=settings.APP_VERSION,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS.split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-RateLimit-Limit", "X-RateLimit-Remaining", "X-RateLimit-Reset"]
)

app.add_middleware(RateLimiterMiddleware, max_requests=settings.RATE_LIMIT_PER_MINUTE, window_seconds=60)

@app.middleware("http")
async def add_request_id(request: Request, call_next):
    request_id = str(uuid.uuid4())
    request.state.request_id = request_id
    start_time = time.time()
    response = await call_next(request)
    process_time = time.time() - start_time
    response.headers["X-Request-ID"] = request_id
    response.headers["X-Process-Time"] = str(process_time)
    return response

app.include_router(auth.router)
app.include_router(tasks.router)

@app.on_event("startup")
async def startup():
    await create_indexes()

@app.get("/health")
async def health_check():
    return {"status": "healthy", "version": settings.APP_VERSION, "timestamp": datetime.utcnow().isoformat()}

@app.get("/")
async def root():
    return {"name": settings.APP_NAME, "version": settings.APP_VERSION, "docs": "/docs", "health": "/health"}
```

### API Endpoints Summary

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/health` | Health check | No |
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |
| GET | `/api/tasks` | List tasks (paginated) | Yes |
| POST | `/api/tasks` | Create task | Yes |
| GET | `/api/tasks/{id}` | Get task | Yes |
| PUT | `/api/tasks/{id}` | Update task | Yes |
| DELETE | `/api/tasks/{id}` | Delete task | Yes |
| PATCH | `/api/tasks/{id}/status` | Update task status | Yes |

### Running the Application

```bash
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Access documentation:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

---

## 10. Exercises

### Exercise 1: Blog API

Build a blog API with the following requirements:

- User registration and authentication
- CRUD operations for posts
- CRUD operations for comments
- Categories and tags
- Pagination for posts
- Search functionality
- Sort by date, likes, comments
- Proper error handling
- Input validation
- Rate limiting
- API documentation

### Exercise 2: E-commerce API

Build an e-commerce API:

- Product catalog with categories
- Shopping cart
- Order management
- User profiles
- Product search and filtering
- Pagination for product listings
- Version the API (v1 for basic features, v2 for advanced filtering)

### Exercise 3: API Review

Given this API response, identify what is wrong and fix it:

```json
{
  "users": [
    {"id": 1, "name": "John", "password": "abc123"},
    {"id": 2, "name": "Jane", "password": "xyz789"}
  ],
  "status": "ok",
  "page": 1
}
```

### Exercise 4: Rate Limiter Design

Design a rate limiting strategy for an API that serves:
- 100 requests per minute for free users
- 1000 requests per minute for premium users
- 10000 requests per minute for enterprise users

Include:
- How to identify user tier
- Headers to include in responses
- What happens when limit is exceeded

### Exercise 5: Error Handling

Implement a global error handler for a FastAPI application that:
- Catches all unhandled exceptions
- Returns a consistent error format
- Logs errors with request context
- Does not expose internal details in production
- Includes request ID for debugging

---

## Summary

In this lesson you learned:

- API versioning strategies: URL-based, header-based, and query parameter
- Pagination patterns: page-based, cursor-based, offset, and keyset
- Filtering and sorting with query parameters
- Error handling with consistent response formats
- API documentation with OpenAPI/Swagger
- Rate limiting algorithms: fixed window, sliding window, token bucket
- CORS configuration and security considerations
- API security: HTTPS, input validation, SQL injection prevention, XSS prevention, API keys, OAuth2
- Built a complete task management REST API

**Next:** FastAPI - Deep dive into building production APIs with FastAPI

---

*Last updated: January 2024*
