# FastAPI Getting Started

> Modern, fast Python web framework for APIs

**Level:** Advanced | **Time:** 2h

[Back to Index](../README.md) | [Previous: API Design](../05-apis/02-api-design-patterns.md)

---

## Table of Contents

1. [What is FastAPI](#1-what-is-fastapi)
2. [Framework Comparison](#2-framework-comparison)
3. [Performance Benchmarks](#3-performance-benchmarks)
4. [Features Overview](#4-features-overview)
5. [Installation](#5-installation)
6. [First Application](#6-first-application)
7. [Running with Uvicorn](#7-running-with-uvicorn)
8. [Project Structure](#8-project-structure)
9. [Configuration Management](#9-configuration-management)
10. [Health Check Endpoint](#10-health-check-endpoint)
11. [Exercises](#11-exercises)

---

## 1. What is FastAPI

FastAPI is a modern, high-performance Python web framework for building APIs. It is built on top of Starlette (for the web parts) and Pydantic (for the data parts).

### Core Philosophy

- **Fast**: Very high performance, on par with NodeJS and Go
- **Quick**: Fast to develop features
- **Fewer bugs**: Reduce human-induced errors
- **Intuitive**: Great editor support with autocompletion everywhere
- **Easy**: Designed to be easy to use and learn
- **Short**: Minimize code duplication
- **Robust**: Get production-ready code with automatic documentation

### Why FastAPI Over Alternatives

Traditional Python web frameworks were designed before async was mainstream. Flask and Django were built for synchronous workloads. FastAPI was designed from scratch for async Python.

**Key advantages:**

- Native async/await support throughout the framework
- Type hints used at runtime for automatic validation and documentation
- Dependency injection system built into the framework
- Automatic OpenAPI (Swagger) documentation generation
- No need for a separate schema language or documentation tool

### When to Use FastAPI

- Building REST APIs for web, mobile, or IoT clients
- Microservices that need high concurrency
- Real-time applications (WebSockets, Server-Sent Events)
- Data science and ML model serving APIs
- Any project where automatic documentation is valuable

---

## 2. Framework Comparison

### FastAPI vs Express.js vs Flask vs Django

| Feature | FastAPI | Express.js | Flask | Django |
|---------|---------|------------|-------|--------|
| **Language** | Python | JavaScript | Python | Python |
| **Async** | Native | Native | No | Limited |
| **Type Safety** | Runtime validation | TypeScript optional | None | None |
| **Auto Docs** | Yes (Swagger, ReDoc) | Manual (Swagger plugin) | No (Flask-RESTX) | DRF Spectacular |
| **Performance** | Very High | High | Medium | Medium |
| **Learning Curve** | Medium | Low | Low | High |
| **Batteries Included** | No | No | No | Yes |
| **Dependency Injection** | Built-in | None | None | None |
| **WebSocket Support** | Built-in | Manual | Manual | Channels |
| **Production Ready** | Yes | Yes | Yes | Yes |

### When to Choose Each

**Choose FastAPI when:**
- Building async APIs
- You want automatic validation and documentation
- Type safety matters
- Performance is critical

**Choose Express.js when:**
- Team is JavaScript-focused
- Need extensive npm ecosystem
- Building real-time applications with Socket.IO

**Choose Flask when:**
- Simple prototypes or microservices
- Team prefers minimal frameworks
- No need for async or automatic docs

**Choose Django when:**
- Building full-stack applications
- Need admin panel, ORM, auth out of the box
- Team prefers conventions over configuration

---

## 3. Performance Benchmarks

### TechEmpower Framework Benchmarks

FastAPI consistently ranks among the fastest Python frameworks, competing with Go and Rust frameworks for JSON serialization:

```
Framework          Requests/sec    Latency (ms)
─────────────────────────────────────────────
FastAPI (uvicorn)  ~30,000         ~3.3
Flask (gunicorn)   ~2,500          ~40.0
Django (gunicorn)  ~2,000          ~50.0
Express.js         ~25,000         ~4.0
Go net/http        ~35,000         ~2.9
```

### Why FastAPI is Fast

1. **Starlette**: High-performance ASGI framework underneath
2. **Uvicorn**: Lightning-fast ASGI server using uvloop
3. **Pydantic v2**: Validation written in Rust (pydantic-core)
4. **Async I/O**: Non-blocking I/O for database, HTTP calls
5. **Minimal overhead**: No unnecessary abstractions

### Benchmark Your Own API

```python
# bench.py
import time
import httpx

def benchmark(url: str, requests: int = 1000):
    start = time.time()
    with httpx.Client() as client:
        for _ in range(requests):
            client.get(url)
    elapsed = time.time() - start
    print(f"{requests} requests in {elapsed:.2f}s")
    print(f"{requests / elapsed:.0f} req/s")
```

---

## 4. Features Overview

### Data Validation with Pydantic

```python
from pydantic import BaseModel, EmailStr

class User(BaseModel):
    name: str
    email: EmailStr
    age: int

# Automatic validation - raises 422 on failure
# {"name": "John", "email": "not-an-email", "age": -1}
```

### Path Operation Functions

```python
@app.get("/users/{user_id}")
async def get_user(user_id: int):  # user_id validated as int
    return {"user_id": user_id}
```

### Automatic Documentation

- Swagger UI at `/docs`
- ReDoc at `/redoc`
- OpenAPI schema at `/openapi.json`

### Dependency Injection

```python
from fastapi import Depends

async def get_db():
    db = DatabaseSession()
    try:
        yield db
    finally:
        await db.close()

@app.get("/users")
async def get_users(db = Depends(get_db)):
    return await db.fetch_all()
```

### WebSocket Support

```python
@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    data = await websocket.receive_text()
    await websocket.send_text(f"Echo: {data}")
```

### Background Tasks

```python
from fastapi import BackgroundTasks

def send_email(email: str, message: str):
    # send email logic
    pass

@app.post("/send-notification")
async def notify(background_tasks: BackgroundTasks):
    background_tasks.add_task(send_email, "user@example.com", "Hello!")
    return {"message": "Notification queued"}
```

---

## 5. Installation

### Create a Virtual Environment

```bash
mkdir my-fastapi-app
cd my-fastapi-app

python -m venv venv
source venv/bin/activate  # macOS/Linux
# venv\Scripts\activate   # Windows
```

### Install FastAPI

```bash
pip install fastapi
```

### Install ASGI Server

```bash
pip install uvicorn[standard]
```

The `[standard]` extra installs `uvloop` and `httptools` for better performance.

### Install Additional Dependencies

```bash
pip install pydantic-settings python-dotenv
```

### requirements.txt

```
fastapi>=0.115.0
uvicorn[standard]>=0.34.0
pydantic-settings>=2.0.0
python-dotenv>=1.0.0
```

### Install All Dependencies

```bash
pip install -r requirements.txt
```

### Verify Installation

```bash
python -c "import fastapi; print(fastapi.__version__)"
```

---

## 6. First Application

### main.py

```python
from fastapi import FastAPI

app = FastAPI()


@app.get("/")
async def root():
    return {"message": "Hello World"}
```

### Understanding the Code

1. `FastAPI()` creates the application instance
2. `@app.get("/")` is a path decorator that handles HTTP GET requests
3. `async def root()` is the path operation function
4. The return value is automatically serialized to JSON

### Adding More Endpoints

```python
from fastapi import FastAPI

app = FastAPI()

items = [
    {"id": 1, "name": "Laptop", "price": 999.99},
    {"id": 2, "name": "Mouse", "price": 29.99},
    {"id": 3, "name": "Keyboard", "price": 79.99},
]


@app.get("/")
async def root():
    return {"message": "Welcome to the Store API"}


@app.get("/items")
async def list_items():
    return items


@app.get("/items/{item_id}")
async def get_item(item_id: int):
    for item in items:
        if item["id"] == item_id:
            return item
    return {"error": "Item not found"}
```

### Request and Response Types

```python
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()


class Item(BaseModel):
    name: str
    price: float
    description: str | None = None


@app.post("/items")
async def create_item(item: Item):
    return {"item": item.model_dump(), "status": "created"}


@app.put("/items/{item_id}")
async def update_item(item_id: int, item: Item):
    return {"item_id": item_id, "item": item.model_dump()}


@app.delete("/items/{item_id}")
async def delete_item(item_id: int):
    return {"item_id": item_id, "status": "deleted"}
```

---

## 7. Running with Uvicorn

### Basic Usage

```bash
uvicorn main:app --reload
```

- `main` - the Python file `main.py`
- `app` - the `FastAPI()` instance created in `main.py`
- `--reload` - reload on code changes (development only)

### Uvicorn Options

```bash
# Development with auto-reload
uvicorn main:app --reload --host 0.0.0.0 --port 8000

# Production
uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4

# With SSL
uvicorn main:app --host 0.0.0.0 --port 443 \
    --ssl-keyfile=./key.pem \
    --ssl-certfile=./cert.pem

# With log level
uvicorn main:app --reload --log-level debug
```

### Running Programmatically

```python
import uvicorn

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
```

### Production: Gunicorn + Uvicorn Workers

```bash
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker -b 0.0.0.0:8000
```

### Docker

```dockerfile
FROM python:3.12-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

---

## 8. Project Structure

### Production-Grade Folder Structure

```
my-fastapi-app/
├── app/
│   ├── __init__.py
│   ├── main.py              # Application entry point
│   ├── config.py             # Settings and configuration
│   ├── database.py           # Database connection
│   ├── models/               # SQLAlchemy/ORM models
│   │   ├── __init__.py
│   │   ├── user.py
│   │   └── item.py
│   ├── schemas/              # Pydantic schemas
│   │   ├── __init__.py
│   │   ├── user.py
│   │   └── item.py
│   ├── routers/              # API route definitions
│   │   ├── __init__.py
│   │   ├── users.py
│   │   └── items.py
│   ├── services/             # Business logic
│   │   ├── __init__.py
│   │   ├── user_service.py
│   │   └── item_service.py
│   ├── repositories/         # Data access layer
│   │   ├── __init__.py
│   │   ├── user_repository.py
│   │   └── item_repository.py
│   ├── middleware/            # Custom middleware
│   │   ├── __init__.py
│   │   └── logging.py
│   ├── dependencies/         # Dependency injection
│   │   ├── __init__.py
│   │   └── auth.py
│   └── utils/                # Utility functions
│       ├── __init__.py
│       └── helpers.py
├── tests/                    # Test suite
│   ├── __init__.py
│   ├── conftest.py
│   ├── test_users.py
│   └── test_items.py
├── alembic/                  # Database migrations
│   ├── env.py
│   └── versions/
├── .env                      # Environment variables
├── .env.example              # Example env file
├── .gitignore
├── alembic.ini
├── requirements.txt
├── Dockerfile
└── README.md
```

### Folder Purposes

| Folder | Purpose |
|--------|---------|
| `models/` | Database table definitions and ORM relationships |
| `schemas/` | Pydantic models for request/response validation |
| `routers/` | API endpoint definitions and route handlers |
| `services/` | Business logic layer, orchestration |
| `repositories/` | Data access, database queries |
| `middleware/` | Request/response processing middleware |
| `dependencies/` | Reusable FastAPI dependencies |
| `utils/` | Helper functions, constants |
| `tests/` | Unit and integration tests |
| `alembic/` | Database migration scripts |

### Separation of Concerns

```
Request Flow:
Client → Router → Service → Repository → Database
                ← Service ← Repository ←

Router:      Handles HTTP concerns (status codes, query params)
Service:     Business logic, validation rules, transactions
Repository:  Database queries, data persistence
```

---

## 9. Configuration Management

### Using pydantic-settings

```python
# app/config.py
from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    APP_NAME: str = "My FastAPI App"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False

    # Database
    DATABASE_URL: str = "sqlite+aiosqlite:///./app.db"

    # Security
    SECRET_KEY: str = "change-me-in-production"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    ALGORITHM: str = "HS256"

    # CORS
    ALLOWED_ORIGINS: str = "http://localhost:3000"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


@lru_cache()
def get_settings() -> Settings:
    return Settings()
```

### Environment Variables (.env)

```bash
# .env
APP_NAME=My FastAPI App
APP_VERSION=1.0.0
DEBUG=true

DATABASE_URL=postgresql+asyncpg://user:pass@localhost/dbname

SECRET_KEY=your-super-secret-key-here
ACCESS_TOKEN_EXPIRE_MINUTES=60

ALLOWED_ORIGINS=http://localhost:3000,http://localhost:8080
```

### Using Settings in Application

```python
# app/main.py
from fastapi import FastAPI
from app.config import get_settings

settings = get_settings()

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    debug=settings.DEBUG
)
```

### Environment-Specific Configurations

```python
class Settings(BaseSettings):
    DEBUG: bool = False
    DATABASE_URL: str = ""
    LOG_LEVEL: str = "INFO"

    class Config:
        env_file = ".env"


class DevelopmentSettings(Settings):
    DEBUG: bool = True
    DATABASE_URL: str = "sqlite+aiosqlite:///./dev.db"
    LOG_LEVEL: str = "DEBUG"


class ProductionSettings(Settings):
    DATABASE_URL: str  # Must be set in environment
    SECRET_KEY: str    # Must be set in environment


class TestSettings(Settings):
    DATABASE_URL: str = "sqlite+aiosqlite:///./test.db"


def get_environment_settings() -> Settings:
    import os
    env = os.getenv("ENVIRONMENT", "development")
    if env == "production":
        return ProductionSettings()
    elif env == "testing":
        return TestSettings()
    return DevelopmentSettings()
```

### .env.example

```bash
# Copy this to .env and fill in your values
APP_NAME=My FastAPI App
DEBUG=false
DATABASE_URL=postgresql+asyncpg://user:password@localhost:5432/dbname
SECRET_KEY=generate-a-random-secret-key
ALLOWED_ORIGINS=http://localhost:3000
```

---

## 10. Health Check Endpoint

### Basic Health Check

```python
@app.get("/health")
async def health_check():
    return {"status": "healthy"}
```

### Detailed Health Check

```python
from datetime import datetime
from fastapi import Depends
import asyncio


@app.get("/health")
async def health_check(db: AsyncSession = Depends(get_db)):
    checks = {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat(),
        "version": settings.APP_VERSION,
    }

    # Database check
    try:
        await db.execute(text("SELECT 1"))
        checks["database"] = "healthy"
    except Exception as e:
        checks["database"] = f"unhealthy: {str(e)}"
        checks["status"] = "degraded"

    # Disk space check
    import shutil
    disk = shutil.disk_usage("/")
    checks["disk"] = {
        "total_gb": round(disk.total / (1024**3), 2),
        "free_gb": round(disk.free / (1024**3), 2),
        "percent_used": round((disk.used / disk.total) * 100, 1)
    }

    status_code = 200 if checks["status"] == "healthy" else 503
    return checks
```

### Readiness Check

```python
@app.get("/ready")
async def readiness_check(db: AsyncSession = Depends(get_db)):
    ready = True
    checks = {}

    try:
        await db.execute(text("SELECT 1"))
        checks["database"] = True
    except Exception:
        checks["database"] = False
        ready = False

    return {"ready": ready, "checks": checks}
```

### Liveness Check

```python
@app.get("/live")
async def liveness_check():
    return {"alive": True}
```

---

## 11. Exercises

### Exercise 1: Hello World App

Create a FastAPI application with:
- A root endpoint returning your name
- A `/greet/{name}` endpoint that returns a greeting
- A `/time` endpoint returning the current timestamp

### Exercise 2: Calculator API

Build a calculator API with endpoints:
- `GET /add?a=5&b=3` → returns 8
- `GET /subtract?a=5&b=3` → returns 2
- `GET /multiply?a=5&b=3` → returns 15
- `GET /divide?a=6&b=3` → returns 2.0

Handle division by zero with a proper error response.

### Exercise 3: Project Structure

Set up a production-grade FastAPI project with the folder structure from Section 8. Create:
- Config class with environment variable loading
- Health check endpoint
- Basic router with one CRUD resource
- Requirements file

### Exercise 4: Configuration

Create an application that:
- Loads settings from `.env` file
- Has separate configurations for development and production
- Returns configuration values (excluding secrets) at `/config`
- Validates required environment variables are set

### Exercise 5: Dockerize

Write a Dockerfile for your FastAPI application that:
- Uses a slim Python base image
- Installs dependencies efficiently (layer caching)
- Runs uvicorn with appropriate settings
- Exposes port 8000

---

## Summary

In this lesson you learned:

- FastAPI is a modern Python framework built for async performance
- It outperforms Flask and Django while providing automatic validation and documentation
- Installation requires `fastapi` and `uvicorn[standard]`
- Uvicorn serves the application with auto-reload for development
- Production projects use a layered structure: routers → services → repositories
- Pydantic-settings provides type-safe configuration from environment variables
- Health check endpoints are essential for production deployments

**Next:** [Routing and Requests](./02-routing-requests.md) → Handle all HTTP request types in FastAPI

---

*Last updated: June 2026*
