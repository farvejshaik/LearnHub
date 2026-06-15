# Middleware and Exception Handling

> Cross-cutting concerns and error management

**Level:** Advanced | **Time:** 3h

[Back to Index](../README.md) | [Previous: Security](./06-security-auth.md)

---

## Table of Contents

1. [What is Middleware](#what-is-middleware)
2. [CORS Middleware](#cors-middleware)
3. [Custom Middleware](#custom-middleware)
4. [Logging Middleware](#logging-middleware)
5. [Process Time Headers](#process-time-headers)
6. [Rate Limiting Middleware](#rate-limiting-middleware)
7. [HTTPException](#httpexception)
8. [Custom Exception Classes](#custom-exception-classes)
9. [Exception Handlers](#exception-handlers)
10. [Validation Error Handling](#validation-error-handling)
11. [Global Error Handling](#global-error-handling)
12. [Exercises](#exercises)

---

## What is Middleware

Middleware intercepts requests and responses, allowing you to modify them or add behavior.

### Middleware Lifecycle

```
Request → Middleware 1 → Middleware 2 → Middleware 3
                                                  ↓
Response ← Middleware 1 ← Middleware 2 ← Middleware 3
                                                  ↓
                                            Route Handler
```

### Execution Order

```python
from fastapi import FastAPI
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request

app = FastAPI()


class FirstMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        print("First: Before")
        response = await call_next(request)
        print("First: After")
        return response


class SecondMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        print("Second: Before")
        response = await call_next(request)
        print("Second: After")
        return response


app.add_middleware(FirstMiddleware)
app.add_middleware(SecondMiddleware)
```

Output for request:
```
Second: Before
First: Before
First: After
Second: After
```

---

## CORS Middleware

Controls cross-origin requests from browsers.

### Basic Configuration

```python
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### Environment-Based CORS

```python
import os
from fastapi.middleware.cors import CORSMiddleware

ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)
```

---

## Custom Middleware

Create your own middleware using `BaseHTTPMiddleware`.

### Basic Custom Middleware

```python
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response


class CustomHeaderMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next) -> Response:
        response = await call_next(request)
        response.headers["X-Custom-Header"] = "my-value"
        return response


app.add_middleware(CustomHeaderMiddleware)
```

### Request/Response Modification

```python
import json
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response


class BodyLoggingMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next) -> Response:
        # Log request body
        if request.method in ("POST", "PUT", "PATCH"):
            body = await request.body()
            print(f"Request body: {body.decode()}")

        response = await call_next(request)
        return response


app.add_middleware(BodyLoggingMiddleware)
```

### Conditional Middleware

```python
class PathFilterMiddleware(BaseHTTPMiddleware):
    def __init__(self, app, paths: list):
        super().__init__(app)
        self.paths = paths

    async def dispatch(self, request: Request, call_next) -> Response:
        if any(request.url.path.startswith(p) for p in self.paths):
            response = await call_next(request)
            response.headers["X-Protected"] = "true"
            return response
        return await call_next(request)


app.add_middleware(PathFilterMiddleware, paths=["/api", "/admin"])
```

---

## Logging Middleware

Track all requests and responses for debugging and auditing.

### Request Logging

```python
import time
import logging
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request

logger = logging.getLogger("api")


class RequestLoggingMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        start_time = time.time()

        logger.info(f"Request: {request.method} {request.url.path}")

        response = await call_next(request)

        process_time = time.time() - start_time
        logger.info(
            f"Response: {request.method} {request.url.path} "
            f"Status: {response.status_code} "
            f"Time: {process_time:.4f}s"
        )

        return response


app.add_middleware(RequestLoggingMiddleware)
```

### Structured Logging

```python
import time
import uuid
import json
import logging
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request

logger = logging.getLogger("api")


class StructuredLoggingMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        request_id = str(uuid.uuid4())
        start_time = time.time()

        log_data = {
            "request_id": request_id,
            "method": request.method,
            "path": request.url.path,
            "query": str(request.query_params),
            "client": request.client.host,
            "user_agent": request.headers.get("user-agent"),
        }

        logger.info(json.dumps({**log_data, "event": "request_start"}))

        response = await call_next(request)

        process_time = time.time() - start_time
        log_data["event"] = "request_end"
        log_data["status"] = response.status_code
        log_data["duration"] = round(process_time, 4)

        logger.info(json.dumps(log_data))

        response.headers["X-Request-ID"] = request_id
        return response
```

---

## Process Time Headers

Measure and expose request processing time.

```python
import time
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request


class ProcessTimeMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        start_time = time.time()

        response = await call_next(request)

        process_time = time.time() - start_time
        response.headers["X-Process-Time"] = f"{process_time:.4f}"

        return response


app.add_middleware(ProcessTimeMiddleware)
```

### Multiple Metrics

```python
import time
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request


class MetricsMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        start_time = time.time()

        response = await call_next(request)

        process_time = time.time() - start_time

        response.headers["X-Process-Time"] = f"{process_time:.4f}"
        response.headers["X-Response-Size"] = str(
            len(response.body) if hasattr(response, "body") else 0
        )

        return response
```

---

## Rate Limiting Middleware

Protect your API from abuse by limiting request rates.

### Simple In-Memory Rate Limiter

```python
import time
from collections import defaultdict
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse


class RateLimitMiddleware(BaseHTTPMiddleware):
    def __init__(self, app, max_requests: int = 100, window_seconds: int = 60):
        super().__init__(app)
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self.requests = defaultdict(list)

    async def dispatch(self, request: Request, call_next):
        client_ip = request.client.host
        now = time.time()

        # Remove expired timestamps
        self.requests[client_ip] = [
            ts for ts in self.requests[client_ip]
            if now - ts < self.window_seconds
        ]

        if len(self.requests[client_ip]) >= self.max_requests:
            retry_after = self.window_seconds - (now - self.requests[client_ip][0])
            return JSONResponse(
                status_code=429,
                content={"detail": "Rate limit exceeded"},
                headers={
                    "Retry-After": str(int(retry_after)),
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


app.add_middleware(RateLimitMiddleware, max_requests=100, window_seconds=60)
```

### Per-Endpoint Rate Limiter

```python
import time
from collections import defaultdict
from functools import wraps
from starlette.requests import Request
from starlette.responses import JSONResponse


class EndpointRateLimiter:
    def __init__(self, max_requests: int = 10, window_seconds: int = 60):
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self.requests = defaultdict(list)

    def __call__(self, func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            request: Request = kwargs.get("request") or args[0]
            client_ip = request.client.host
            endpoint = request.url.path
            key = f"{client_ip}:{endpoint}"

            now = time.time()
            self.requests[key] = [
                ts for ts in self.requests[key]
                if now - ts < self.window_seconds
            ]

            if len(self.requests[key]) >= self.max_requests:
                return JSONResponse(
                    status_code=429,
                    content={"detail": f"Rate limit exceeded for {endpoint}"},
                )

            self.requests[key].append(now)
            return await func(*args, **kwargs)

        return wrapper
```

---

## HTTPException

FastAPI provides `HTTPException` for returning error responses.

### Basic Usage

```python
from fastapi import HTTPException

items = {"foo": {"name": "Foo", "price": 50.2}}


@app.get("/items/{item_id}")
async def read_item(item_id: str):
    if item_id not in items:
        raise HTTPException(status_code=404, detail="Item not found")
    return items[item_id]
```

### With Headers

```python
@app.get("/items/{item_id}")
async def read_item(item_id: str):
    if item_id not in items:
        raise HTTPException(
            status_code=404,
            detail="Item not found",
            headers={"X-Error-Code": "ITEM_NOT_FOUND"},
        )
    return items[item_id]
```

### Status Code Constants

```python
from fastapi import HTTPException, status

# Use constants for clarity
raise HTTPException(
    status_code=status.HTTP_404_NOT_FOUND,
    detail="Item not found",
)

raise HTTPException(
    status_code=status.HTTP_401_UNAUTHORIZED,
    detail="Not authenticated",
    headers={"WWW-Authenticate": "Bearer"},
)

raise HTTPException(
    status_code=status.HTTP_403_FORBIDDEN,
    detail="Insufficient permissions",
)

raise HTTPException(
    status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
    detail="Validation error",
)
```

---

## Custom Exception Classes

Create domain-specific exceptions for cleaner error handling.

### Base Exception

```python
from fastapi import HTTPException


class AppException(HTTPException):
    def __init__(self, status_code: int, detail: str, error_code: str = None):
        super().__init__(status_code=status_code, detail=detail)
        self.error_code = error_code or "UNKNOWN_ERROR"
```

### Domain Exceptions

```python
class NotFoundError(AppException):
    def __init__(self, resource: str, identifier: str):
        super().__init__(
            status_code=404,
            detail=f"{resource} with identifier '{identifier}' not found",
            error_code="NOT_FOUND",
        )


class ValidationError(AppException):
    def __init__(self, detail: str):
        super().__init__(
            status_code=422,
            detail=detail,
            error_code="VALIDATION_ERROR",
        )


class AuthenticationError(AppException):
    def __init__(self, detail: str = "Could not validate credentials"):
        super().__init__(
            status_code=401,
            detail=detail,
            error_code="AUTHENTICATION_ERROR",
            headers={"WWW-Authenticate": "Bearer"},
        )


class AuthorizationError(AppException):
    def __init__(self, detail: str = "Insufficient permissions"):
        super().__init__(
            status_code=403,
            detail=detail,
            error_code="AUTHORIZATION_ERROR",
        )


class ConflictError(AppException):
    def __init__(self, detail: str):
        super().__init__(
            status_code=409,
            detail=detail,
            error_code="CONFLICT",
        )
```

### Using Custom Exceptions

```python
@app.get("/users/{user_id}")
async def get_user(user_id: int):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise NotFoundError("User", str(user_id))
    return user


@app.post("/users/")
async def create_user(user: UserCreate):
    existing = db.query(User).filter(User.email == user.email).first()
    if existing:
        raise ConflictError(f"User with email {user.email} already exists")
    return db.create_user(user)
```

---

## Exception Handlers

Register custom handlers for specific exception types.

### Basic Exception Handler

```python
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

app = FastAPI()


class ItemNotFoundException(Exception):
    def __init__(self, item_id: str):
        self.item_id = item_id


@app.exception_handler(ItemNotFoundException)
async def item_not_found_handler(request: Request, exc: ItemNotFoundException):
    return JSONResponse(
        status_code=404,
        content={
            "message": f"Item {exc.item_id} not found",
            "path": request.url.path,
        },
    )


@app.get("/items/{item_id}")
async def get_item(item_id: str):
    raise ItemNotFoundException(item_id)
```

### Multiple Handlers

```python
class DatabaseError(Exception):
    pass


class ExternalServiceError(Exception):
    pass


@app.exception_handler(DatabaseError)
async def database_error_handler(request: Request, exc: DatabaseError):
    return JSONResponse(
        status_code=500,
        content={"message": "Database error occurred", "type": "database_error"},
    )


@app.exception_handler(ExternalServiceError)
async def external_service_error_handler(request: Request, exc: ExternalServiceError):
    return JSONResponse(
        status_code=502,
        content={"message": "External service unavailable", "type": "service_error"},
    )
```

---

## Validation Error Handling

Customize how Pydantic validation errors are presented.

### Custom Validation Error Handler

```python
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    errors = []
    for error in exc.errors():
        errors.append({
            "field": " → ".join(str(loc) for loc in error["loc"]),
            "message": error["msg"],
            "type": error["type"],
        })

    return JSONResponse(
        status_code=422,
        content={
            "message": "Validation error",
            "errors": errors,
            "path": request.url.path,
        },
    )
```

### Simplified Error Format

```python
@app.exception_handler(RequestValidationError)
async def simplified_validation_handler(request: Request, exc: RequestValidationError):
    errors = {}
    for error in exc.errors():
        field = error["loc"][-1]
        errors[field] = error["msg"]

    return JSONResponse(
        status_code=422,
        content={"detail": "Validation error", "errors": errors},
    )
```

---

## Global Error Handling

Catch all unhandled exceptions with a global handler.

### Catch-All Handler

```python
import traceback
import logging
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

logger = logging.getLogger("api")


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled exception: {exc}", exc_info=True)

    return JSONResponse(
        status_code=500,
        content={
            "message": "Internal server error",
            "type": "internal_error",
        },
    )
```

### Development vs Production

```python
import os


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    is_dev = os.getenv("ENVIRONMENT") == "development"

    response = {
        "message": "Internal server error",
        "type": "internal_error",
    }

    if is_dev:
        response["detail"] = str(exc)
        response["traceback"] = traceback.format_exc()

    logger.error(f"Unhandled exception: {exc}", exc_info=True)

    return JSONResponse(status_code=500, content=response)
```

### Complete Error Handling Setup

```python
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
import logging

logger = logging.getLogger("api")
app = FastAPI()


# Pydantic validation errors
@app.exception_handler(RequestValidationError)
async def validation_handler(request: Request, exc: RequestValidationError):
    errors = []
    for error in exc.errors():
        field = " → ".join(str(loc) for loc in error["loc"])
        errors.append({"field": field, "message": error["msg"]})

    return JSONResponse(
        status_code=422,
        content={"detail": "Validation error", "errors": errors},
    )


# HTTP exceptions (already handled by FastAPI, but can customize)
@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "detail": exc.detail,
            "error_code": getattr(exc, "error_code", "HTTP_ERROR"),
        },
        headers=exc.headers,
    )


# All other exceptions
@app.exception_handler(Exception)
async def global_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error"},
    )
```

---

## Exercises

### Exercise 1: Custom Middleware
Create a middleware that:
- Logs the request method, path, and status code
- Adds a unique request ID header to every response
- Tracks total processing time

### Exercise 2: Rate Limiter
Build a rate limiter that:
- Limits to 100 requests per minute per IP
- Returns proper 429 status with Retry-After header
- Tracks remaining requests via X-RateLimit headers

### Exercise 3: Error Handling
Implement a complete error handling system with:
- Custom exception classes for common errors
- Validation error handler with field-level messages
- Global catch-all handler
- Different error detail levels for dev vs production

### Exercise 4: Security Headers
Create middleware that adds security headers:
- X-Content-Type-Options: nosniff
- X-Frame-Options: DENY
- Strict-Transport-Security
- Content-Security-Policy

---

**Next → [Advanced Features](./08-advanced-features.md)**

[Back to Index](../README.md) | [Previous: Security](./06-security-auth.md)
