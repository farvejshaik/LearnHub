# Advanced Features

> WebSockets, background tasks, caching, and streaming

**Level:** Advanced | **Time:** 4h

[Back to Index](../README.md) | [Previous: Middleware](./07-middleware-exceptions.md)

---

## Table of Contents

1. [Background Tasks](#background-tasks)
2. [Celery Integration](#celery-integration)
3. [WebSockets](#websockets)
4. [File Uploads](#file-uploads)
5. [Streaming Responses](#streaming-responses)
6. [Caching with Redis](#caching-with-redis)
7. [Rate Limiting with Redis](#rate-limiting-with-redis)
8. [API Documentation](#api-documentation)
9. [Exercises](#exercises)

---

## Background Tasks

Run tasks after returning a response using `BackgroundTasks`.

### Basic Usage

```python
from fastapi import BackgroundTasks, FastAPI

app = FastAPI()


def send_email(email: str, message: str):
    # Simulate sending email
    print(f"Sending email to {email}: {message}")


@app.post("/send-notification/{email}")
async def send_notification(email: str, background_tasks: BackgroundTasks):
    background_tasks.add_task(send_email, email, "Hello!")
    return {"message": "Notification sent in background"}
```

### Multiple Background Tasks

```python
def process_payment(order_id: int, amount: float):
    print(f"Processing payment for order {order_id}: ${amount}")


def send_confirmation(email: str, order_id: int):
    print(f"Sending confirmation for order {order_id} to {email}")


def update_inventory(order_id: int):
    print(f"Updating inventory for order {order_id}")


@app.post("/orders/")
async def create_order(order: OrderCreate, background_tasks: BackgroundTasks):
    # Create order in database
    new_order = db.create_order(order)

    # Add background tasks
    background_tasks.add_task(process_payment, new_order.id, order.total)
    background_tasks.add_task(send_confirmation, order.email, new_order.id)
    background_tasks.add_task(update_inventory, new_order.id)

    return {"order_id": new_order.id, "status": "created"}
```

### Background Tasks with Dependencies

```python
from fastapi import Depends


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


async def send_welcome_email(email: str, username: str, db: Session = Depends(get_db)):
    # Access database in background task
    user = db.query(User).filter(User.email == email).first()
    if user:
        print(f"Sending welcome email to {username}")
        db.close()


@app.post("/users/")
async def create_user(
    user: UserCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    new_user = db.create_user(user)
    background_tasks.add_task(send_welcome_email, user.email, user.username)
    return new_user
```

---

## Celery Integration

For production workloads, use Celery for distributed task queues.

### Installation

```bash
pip install celery redis
```

### Celery Configuration

```python
# celery_app.py
from celery import Celery

celery_app = Celery(
    "worker",
    broker="redis://localhost:6379/0",
    backend="redis://localhost:6379/1",
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_track_started=True,
    task_time_limit=30 * 60,  # 30 minutes max
    task_soft_time_limit=25 * 60,  # 25 minutes soft limit
)
```

### Define Tasks

```python
# tasks.py
from celery_app import celery_app
import time


@celery_app.task(bind=True, max_retries=3)
def send_email_task(self, email: str, subject: str, body: str):
    try:
        # Simulate email sending
        time.sleep(2)
        print(f"Email sent to {email}: {subject}")
        return {"status": "sent", "email": email}
    except Exception as exc:
        self.retry(exc=exc, countdown=60)


@celery_app.task
def process_data_task(data: dict):
    # Heavy processing
    time.sleep(5)
    return {"status": "processed", "result": data}


@celery_app.task
def aggregate_report_task(report_id: int):
    # Generate report
    time.sleep(10)
    return {"status": "completed", "report_id": report_id}
```

### Integrate with FastAPI

```python
from fastapi import FastAPI, BackgroundTasks
from tasks import send_email_task, process_data_task

app = FastAPI()


@app.post("/send-email/")
async def send_email(email: str, subject: str, body: str):
    task = send_email_task.delay(email, subject, body)
    return {"task_id": task.id, "status": "queued"}


@app.post("/process/")
async def process(data: dict):
    task = process_data_task.delay(data)
    return {"task_id": task.id, "status": "queued"}


@app.get("/task/{task_id}")
async def get_task_status(task_id: str):
    from celery.result import AsyncResult

    result = AsyncResult(task_id)
    return {
        "task_id": task_id,
        "status": result.status,
        "result": result.result if result.ready() else None,
    }
```

---

## WebSockets

Enable real-time bidirectional communication.

### Basic WebSocket

```python
from fastapi import FastAPI, WebSocket

app = FastAPI()


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    while True:
        data = await websocket.receive_text()
        await websocket.send_text(f"Message received: {data}")
```

### Connection Manager

```python
from typing import List
from fastapi import FastAPI, WebSocket, WebSocketDisconnect

app = FastAPI()


class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def send_personal_message(self, message: str, websocket: WebSocket):
        await websocket.send_text(message)

    async def broadcast(self, message: str):
        for connection in self.active_connections:
            await connection.send_text(message)


manager = ConnectionManager()


@app.websocket("/ws/{client_id}")
async def websocket_endpoint(websocket: WebSocket, client_id: int):
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            await manager.send_personal_message(f"You wrote: {data}", websocket)
            await manager.broadcast(f"Client #{client_id} says: {data}")
    except WebSocketDisconnect:
        manager.disconnect(websocket)
        await manager.broadcast(f"Client #{client_id} left the chat")
```

### Chat Room

```python
from typing import Dict, Set
from fastapi import FastAPI, WebSocket, WebSocketDisconnect

app = FastAPI()


class ChatRoomManager:
    def __init__(self):
        self.rooms: Dict[str, Set[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, room: str):
        await websocket.accept()
        if room not in self.rooms:
            self.rooms[room] = set()
        self.rooms[room].add(websocket)

    def disconnect(self, websocket: WebSocket, room: str):
        if room in self.rooms:
            self.rooms[room].discard(websocket)
            if not self.rooms[room]:
                del self.rooms[room]

    async def broadcast(self, message: str, room: str, exclude: WebSocket = None):
        if room in self.rooms:
            for connection in self.rooms[room]:
                if connection != exclude:
                    await connection.send_text(message)


chat_manager = ChatRoomManager()


@app.websocket("/ws/chat/{room}")
async def chat_websocket(websocket: WebSocket, room: str):
    await chat_manager.connect(websocket, room)
    try:
        while True:
            data = await websocket.receive_text()
            await chat_manager.broadcast(data, room, exclude=websocket)
    except WebSocketDisconnect:
        chat_manager.disconnect(websocket, room)
```

---

## File Uploads

Handle file uploads with validation and storage.

### Basic Upload

```python
from fastapi import FastAPI, File, UploadFile

app = FastAPI()


@app.post("/upload/")
async def upload_file(file: UploadFile = File(...)):
    contents = await file.read()
    return {
        "filename": file.filename,
        "content_type": file.content_type,
        "size": len(contents),
    }
```

### Save to Disk

```python
import os
from fastapi import FastAPI, File, UploadFile, HTTPException

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


@app.post("/upload/")
async def upload_file(file: UploadFile = File(...)):
    file_path = os.path.join(UPLOAD_DIR, file.filename)

    with open(file_path, "wb") as buffer:
        contents = await file.read()
        buffer.write(contents)

    return {"filename": file.filename, "path": file_path}
```

### Validation

```python
from fastapi import FastAPI, File, UploadFile, HTTPException

ALLOWED_TYPES = {"image/jpeg", "image/png", "image/gif"}
MAX_SIZE = 5 * 1024 * 1024  # 5MB


@app.post("/upload-image/")
async def upload_image(file: UploadFile = File(...)):
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid file type. Allowed: {', '.join(ALLOWED_TYPES)}",
        )

    contents = await file.read()
    if len(contents) > MAX_SIZE:
        raise HTTPException(status_code=400, detail="File too large (max 5MB)")

    file_path = os.path.join(UPLOAD_DIR, file.filename)
    with open(file_path, "wb") as buffer:
        buffer.write(contents)

    return {"filename": file.filename, "size": len(contents)}
```

### Multiple Uploads

```python
from typing import List
from fastapi import FastAPI, File, UploadFile

app = FastAPI()


@app.post("/upload-multiple/")
async def upload_multiple(files: List[UploadFile] = File(...)):
    results = []
    for file in files:
        contents = await file.read()
        results.append({
            "filename": file.filename,
            "size": len(contents),
            "content_type": file.content_type,
        })
    return {"files": results, "count": len(results)}
```

---

## Streaming Responses

Send data incrementally for large payloads.

### StreamingResponse

```python
from fastapi.responses import StreamingResponse
from fastapi import FastAPI

app = FastAPI()


async def generate_data():
    for i in range(100):
        yield f"Line {i}\n"


@app.get("/stream/")
async def stream_data():
    return StreamingResponse(generate_data(), media_type="text/plain")
```

### Streaming Large Files

```python
import os
from fastapi.responses import StreamingResponse


def file_generator(file_path: str, chunk_size: int = 8192):
    with open(file_path, "rb") as f:
        while chunk := f.read(chunk_size):
            yield chunk


@app.get("/download/{filename}")
async def download_file(filename: str):
    file_path = os.path.join("uploads", filename)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found")

    return StreamingResponse(
        file_generator(file_path),
        media_type="application/octet-stream",
        headers={"Content-Disposition": f"attachment; filename={filename}"},
    )
```

### Server-Sent Events (SSE)

```python
import asyncio
import json
from fastapi import FastAPI
from fastapi.responses import StreamingResponse

app = FastAPI()


async def event_generator():
    for i in range(10):
        data = json.dumps({"message": f"Event {i}", "timestamp": i})
        yield f"data: {data}\n\n"
        await asyncio.sleep(1)
    yield "data: [DONE]\n\n"


@app.get("/events/")
async def sse_events():
    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
        },
    )
```

---

## Caching with Redis

Cache responses to improve performance.

### Redis Setup

```bash
pip install redis
```

### Basic Cache

```python
import json
from functools import wraps
from fastapi import FastAPI
import redis

app = FastAPI()
redis_client = redis.Redis(host="localhost", port=6379, db=0)


def cache(ttl: int = 300):
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            cache_key = f"{func.__name__}:{str(args)}:{str(kwargs)}"
            cached = redis_client.get(cache_key)
            if cached:
                return json.loads(cached)

            result = await func(*args, **kwargs)
            redis_client.setex(cache_key, ttl, json.dumps(result))
            return result
        return wrapper
    return decorator


@app.get("/products/{product_id}")
@cache(ttl=60)
async def get_product(product_id: int):
    # Simulate slow database query
    await asyncio.sleep(1)
    return {"id": product_id, "name": f"Product {product_id}"}
```

### Cache Invalidation

```python
def invalidate_cache(pattern: str):
    keys = redis_client.keys(pattern)
    if keys:
        redis_client.delete(*keys)


@app.put("/products/{product_id}")
async def update_product(product_id: int, product: ProductUpdate):
    # Update product
    updated = db.update_product(product_id, product)

    # Invalidate cache
    invalidate_cache(f"get_product:{product_id}:*")

    return updated
```

---

## Rate Limiting with Redis

Production-grade rate limiting using Redis.

```python
import time
from fastapi import FastAPI, Request, HTTPException
import redis

app = FastAPI()
redis_client = redis.Redis(host="localhost", port=6379, db=0)


class RedisRateLimiter:
    def __init__(self, max_requests: int = 100, window_seconds: int = 60):
        self.max_requests = max_requests
        self.window_seconds = window_seconds

    async def check_rate_limit(self, key: str) -> bool:
        now = time.time()
        window_start = now - self.window_seconds

        pipe = redis_client.pipeline()
        pipe.zremrangebyscore(key, 0, window_start)
        pipe.zadd(key, {str(now): now})
        pipe.zcard(key)
        pipe.expire(key, self.window_seconds)
        results = pipe.execute()

        request_count = results[2]
        return request_count <= self.max_requests

    async def get_remaining(self, key: str) -> int:
        now = time.time()
        window_start = now - self.window_seconds
        count = redis_client.zcount(key, window_start, now)
        return max(0, self.max_requests - count)


limiter = RedisRateLimiter(max_requests=100, window_seconds=60)


@app.middleware("http")
async def rate_limit_middleware(request: Request, call_next):
    client_ip = request.client.host
    key = f"rate_limit:{client_ip}"

    if not await limiter.check_rate_limit(key):
        raise HTTPException(status_code=429, detail="Rate limit exceeded")

    response = await call_next(request)
    remaining = await limiter.get_remaining(key)
    response.headers["X-RateLimit-Remaining"] = str(remaining)
    return response
```

---

## API Documentation

FastAPI generates interactive documentation automatically.

### Swagger UI

```python
app = FastAPI(
    title="My API",
    description="A comprehensive API for managing resources",
    version="1.0.0",
    docs_url="/docs",  # Default: /docs
    redoc_url="/redoc",  # Default: /redoc
)
```

### OpenAPI Schema

```python
@app.get("/openapi.json")
async def custom_openapi():
    from fastapi.openapi.utils import get_openapi

    return get_openapi(
        title=app.title,
        version=app.version,
        description=app.description,
        routes=app.routes,
    )
```

### API Metadata

```python
from fastapi import FastAPI
from fastapi.openapi.docs import get_swagger_ui_html


app = FastAPI(
    title="Task Management API",
    description="""
    ## Task Management API

    A complete API for managing tasks and projects.

    ### Features
    - User authentication
    - Task CRUD operations
    - Project management
    - Real-time updates
    """,
    version="2.0.0",
    contact={
        "name": "API Support",
        "email": "support@example.com",
    },
    license_info={
        "name": "MIT",
        "url": "https://opensource.org/licenses/MIT",
    },
    servers=[
        {"url": "https://api.example.com", "description": "Production"},
        {"url": "http://localhost:8000", "description": "Development"},
    ],
)
```

### Tag Documentation

```python
from fastapi import FastAPI

app = FastAPI()

app.openapi_tags = [
    {
        "name": "users",
        "description": "Operations with users",
    },
    {
        "name": "tasks",
        "description": "Manage tasks",
    },
    {
        "name": "admin",
        "description": "Admin operations",
    },
]


@app.get("/users/", tags=["users"])
async def get_users():
    return []


@app.post("/tasks/", tags=["tasks"])
async def create_task():
    return {}


@app.delete("/users/{id}", tags=["admin", "users"])
async def delete_user(id: int):
    return {}
```

---

## Exercises

### Exercise 1: Background Tasks
Build a system that:
- Accepts file upload requests
- Processes files in the background
- Returns a task ID for tracking
- Provides a status endpoint

### Exercise 2: WebSocket Chat
Create a chat application with:
- Multiple chat rooms
- User joining/leaving notifications
- Message history
- Private messaging

### Exercise 3: Caching Layer
Implement caching with:
- Redis-based caching decorator
- Cache invalidation on updates
- TTL-based expiration
- Cache statistics endpoint

### Exercise 4: Streaming API
Build streaming endpoints for:
- Large file downloads with progress
- Server-sent events for real-time data
- CSV export with streaming
- Live log streaming

---

**Next → [Production Project](./09-production-project.md)**

[Back to Index](../README.md) | [Previous: Middleware](./07-middleware-exceptions.md)
