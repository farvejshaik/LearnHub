# System Design

> Design scalable, reliable backend systems

**Level:** Expert | **Time:** 5h

[Back to Index](../README.md) | [Previous: Deployment](../10-deployment/02-cicd-production.md)

---

## Table of Contents

- [Scalability](#scalability)
- [Load Balancing](#load-balancing)
- [Caching Strategies](#caching-strategies)
- [Database Scaling](#database-scaling)
- [Rate Limiting Algorithms](#rate-limiting-algorithms)
- [API Gateway](#api-gateway)
- [CDN](#cdn)
- [System Design Examples](#system-design-examples)
- [CAP Theorem](#cap-theorem)
- [Eventual Consistency](#eventual-consistency)
- [Exercises](#exercises)

---

## Scalability

Scalability is the ability of a system to handle increased load by adding resources.

### Vertical Scaling (Scale Up)

```
┌─────────────┐      ┌─────────────────────┐
│   Small     │      │      Large          │
│   Server    │ ──►  │      Server         │
│  2 CPU      │      │   16 CPU            │
│  4GB RAM    │      │   64GB RAM          │
│  50GB SSD   │      │   1TB SSD           │
└─────────────┘      └─────────────────────┘
```

**Pros:** Simple, no code changes
**Cons:** Hardware limits, single point of failure, expensive

### Horizontal Scaling (Scale Out)

```
                    ┌──────────────┐
                    │Load Balancer │
                    └──────┬───────┘
           ┌───────────────┼───────────────┐
           │               │               │
    ┌──────┴──────┐ ┌──────┴──────┐ ┌──────┴──────┐
    │  Server 1   │ │  Server 2   │ │  Server 3   │
    │  2 CPU      │ │  2 CPU      │ │  2 CPU      │
    │  4GB RAM    │ │  4GB RAM    │ │  4GB RAM    │
    └─────────────┘ └─────────────┘ └─────────────┘
```

**Pros:** Cost-effective, no hardware limit, fault tolerant
**Cons:** Complex, requires stateless design

### Stateless Design

```python
# BAD: Stateful (stored in memory)
class SessionManager:
    def __init__(self):
        self.sessions = {}  # Lost on restart

# GOOD: Stateless (stored in external service)
class SessionManager:
    def __init__(self, redis_client):
        self.redis = redis_client  # Shared state

    async def get_session(self, session_id: str):
        return await self.redis.get(f"session:{session_id}")

    async def set_session(self, session_id: str, data: dict):
        await self.redis.set(f"session:{session_id}", data)
```

---

## Load Balancing

### Round Robin

```
Request 1 ──► Server 1
Request 2 ──► Server 2
Request 3 ──► Server 3
Request 4 ──► Server 1 (cycles back)
```

```python
class RoundRobinBalancer:
    def __init__(self, servers: list[str]):
        self.servers = servers
        self.current = 0

    def get_server(self) -> str:
        server = self.servers[self.current]
        self.current = (self.current + 1) % len(self.servers)
        return server
```

### Least Connections

```
Server 1: 5 active connections
Server 2: 2 active connections  ◄── Route here
Server 3: 7 active connections
```

```python
class LeastConnectionsBalancer:
    def __init__(self, servers: list[str]):
        self.servers = {s: 0 for s in servers}

    def get_server(self) -> str:
        return min(self.servers, key=self.servers.get)

    def connection_made(self, server: str):
        self.servers[server] += 1

    def connection_lost(self, server: str):
        self.servers[server] -= 1
```

### IP Hash

```python
class IPHashBalancer:
    def __init__(self, servers: list[str]):
        self.servers = servers

    def get_server(self, client_ip: str) -> str:
        ip_hash = hash(client_ip) % len(self.servers)
        return self.servers[ip_hash]
```

### Health Checks

```python
import asyncio
import aiohttp

class HealthChecker:
    def __init__(self, servers: list[str], health_endpoint: str = "/health"):
        self.servers = servers
        self.health_endpoint = health_endpoint
        self.healthy = set(servers)

    async def check_health(self, server: str) -> bool:
        try:
            async with aiohttp.ClientSession() as session:
                async with session.get(
                    f"http://{server}{self.health_endpoint}",
                    timeout=5
                ) as response:
                    return response.status == 200
        except Exception:
            return False

    async def update_health(self):
        while True:
            tasks = [self.check_health(s) for s in self.servers]
            results = await asyncio.gather(*tasks)

            self.healthy = {
                s for s, h in zip(self.servers, results) if h
            }
            await asyncio.sleep(30)
```

---

## Caching Strategies

### Cache-Aside (Lazy Loading)

```
Application ──► Cache ──► Database
              (miss)     (on miss)
```

```python
class CacheAsideCache:
    def __init__(self, redis_client, db_client):
        self.redis = redis_client
        self.db = db_client

    async def get_user(self, user_id: int):
        # Check cache first
        cached = await self.redis.get(f"user:{user_id}")
        if cached:
            return json.loads(cached)

        # Cache miss: query database
        user = await self.db.fetch_one(
            "SELECT * FROM users WHERE id = $1", user_id
        )
        if user:
            # Populate cache with TTL
            await self.redis.setex(
                f"user:{user_id}",
                3600,  # 1 hour TTL
                json.dumps(dict(user))
            )
        return user

    async def update_user(self, user_id: int, data: dict):
        # Update database
        await self.db.execute(
            "UPDATE users SET name = $1 WHERE id = $2",
            data["name"], user_id
        )
        # Invalidate cache
        await self.redis.delete(f"user:{user_id}")
```

### Write-Through

```
Application ──► Cache ──► Database
              (writes)    (sync)
```

```python
class WriteThroughCache:
    def __init__(self, redis_client, db_client):
        self.redis = redis_client
        self.db = db_client

    async def set_user(self, user_id: int, data: dict):
        # Write to both cache and database simultaneously
        await asyncio.gather(
            self.redis.setex(
                f"user:{user_id}", 3600, json.dumps(data)
            ),
            self.db.execute(
                "UPDATE users SET name = $1 WHERE id = $2",
                data["name"], user_id
            )
        )
```

### Write-Behind (Write-Back)

```
Application ──► Cache ──► Database
              (writes)    (async/batched)
```

```python
class WriteBehindCache:
    def __init__(self, redis_client, db_client):
        self.redis = redis_client
        self.db = db_client
        self.write_queue = asyncio.Queue()

    async def set_user(self, user_id: int, data: dict):
        # Write to cache immediately
        await self.redis.setex(
            f"user:{user_id}", 3600, json.dumps(data)
        )
        # Queue database write
        await self.write_queue.put(("user", user_id, data))

    async def process_writes(self):
        while True:
            entity, entity_id, data = await self.write_queue.get()
            if entity == "user":
                await self.db.execute(
                    "UPDATE users SET name = $1 WHERE id = $2",
                    data["name"], entity_id
                )
```

---

## Database Scaling

### Read Replicas

```
              ┌─────────────┐
              │   Primary   │
              │   (Write)   │
              └──────┬──────┘
                     │
        ┌────────────┼────────────┐
        │            │            │
┌───────┴──────┐ ┌───┴────────┐ ┌┴───────────┐
│   Replica 1  │ │  Replica 2 │ │ Replica 3  │
│   (Read)     │ │  (Read)    │ │ (Read)     │
└──────────────┘ └────────────┘ └────────────┘
```

```python
class DatabaseRouter:
    def __init__(self, primary, replicas):
        self.primary = primary
        self.replicas = replicas
        self.replica_index = 0

    def get_connection(self, read_only: bool = False):
        if not read_only:
            return self.primary

        # Round-robin across replicas
        replica = self.replicas[self.replica_index]
        self.replica_index = (
            (self.replica_index + 1) % len(self.replicas)
        )
        return replica
```

### Sharding

```
User ID 1-1000000   ──► Shard 1
User ID 1000001-2000000 ──► Shard 2
User ID 2000001-3000000 ──► Shard 3
```

```python
class ShardRouter:
    def __init__(self, shards: list):
        self.shards = shards
        self.num_shards = len(shards)

    def get_shard(self, user_id: int):
        shard_index = user_id % self.num_shards
        return self.shards[shard_index]

    async def get_user(self, user_id: int):
        shard = self.get_shard(user_id)
        return await shard.fetch_one(
            "SELECT * FROM users WHERE id = $1", user_id
        )
```

### Connection Pooling

```python
from asyncpg import create_pool

# Create connection pool
pool = await create_pool(
    "postgresql://user:pass@localhost/db",
    min_size=5,
    max_size=20,
    command_timeout=60
)

# Use connection from pool
async with pool.acquire() as conn:
    result = await conn.fetch("SELECT * FROM users")
```

---

## Rate Limiting Algorithms

### Token Bucket

```python
import time

class TokenBucket:
    def __init__(self, capacity: int, refill_rate: float):
        self.capacity = capacity
        self.tokens = capacity
        self.refill_rate = refill_rate  # tokens per second
        self.last_refill = time.time()

    def consume(self) -> bool:
        now = time.time()
        elapsed = now - self.last_refill
        self.tokens = min(
            self.capacity,
            self.tokens + elapsed * self.refill_rate
        )
        self.last_refill = now

        if self.tokens >= 1:
            self.tokens -= 1
            return True
        return False

# Usage
limiter = TokenBucket(capacity=100, refill_rate=10)

if limiter.consume():
    # Process request
    pass
else:
    # Rate limited
    pass
```

### Sliding Window

```python
import time
from collections import deque

class SlidingWindowRateLimiter:
    def __init__(self, max_requests: int, window_seconds: int):
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self.requests: dict[str, deque] = {}

    def is_allowed(self, client_id: str) -> bool:
        now = time.time()

        if client_id not in self.requests:
            self.requests[client_id] = deque()

        # Remove old requests outside window
        while (self.requests[client_id] and
               self.requests[client_id][0] < now - self.window_seconds):
            self.requests[client_id].popleft()

        if len(self.requests[client_id]) < self.max_requests:
            self.requests[client_id].append(now)
            return True

        return False
```

### Fixed Window

```python
import time

class FixedWindowRateLimiter:
    def __init__(self, max_requests: int, window_seconds: int):
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self.windows: dict[str, tuple[int, int]] = {}

    def is_allowed(self, client_id: str) -> bool:
        now = int(time.time())
        window_key = now // self.window_seconds

        if client_id not in self.windows:
            self.windows[client_id] = (window_key, 0)

        current_key, count = self.windows[client_id]

        if current_key != window_key:
            self.windows[client_id] = (window_key, 1)
            return True

        if count < self.max_requests:
            self.windows[client_id] = (window_key, count + 1)
            return True

        return False
```

---

## API Gateway

```
                    ┌─────────────────┐
   Clients ───────►│  API Gateway    │
                    │  - Routing      │
                    │  - Auth         │
                    │  - Rate Limit   │
                    │  - Load Balance │
                    └────────┬────────┘
                             │
           ┌─────────────────┼─────────────────┐
           │                 │                 │
    ┌──────┴──────┐  ┌──────┴──────┐  ┌──────┴──────┐
    │  User       │  │  Order      │  │  Product    │
    │  Service    │  │  Service    │  │  Service    │
    └─────────────┘  └─────────────┘  └─────────────┘
```

```python
from fastapi import FastAPI, Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

@app.middleware("http")
async def api_gateway(request: Request, call_next):
    # Rate limiting
    client_ip = request.client.host
    if not rate_limiter.is_allowed(client_ip):
        raise HTTPException(status_code=429, detail="Rate limited")

    # Authentication
    auth_header = request.headers.get("Authorization")
    if not auth_header and request.url.path != "/health":
        raise HTTPException(status_code=401, detail="Unauthorized")

    # Add request ID
    request_id = str(uuid.uuid4())
    request.state.request_id = request_id

    response = await call_next(request)
    response.headers["X-Request-ID"] = request_id

    return response
```

---

## CDN

```
                    ┌─────────────┐
                    │    CDN      │
                    │  (Edge)     │
                    └──────┬──────┘
                           │ Cache Hit
              ┌────────────┼────────────┐
              │            │            │
         ┌────┴────┐  ┌───┴────┐  ┌───┴────┐
         │ User A  │  │ User B │  │ User C │
         │ (NYC)   │  │ (LON)  │  │ (TKY)  │
         └─────────┘  └────────┘  └────────┘
              │
              │ Cache Miss
              ▼
         ┌─────────┐
         │ Origin  │
         │ Server  │
         └─────────┘
```

**CDN Use Cases:**
- Static assets (images, CSS, JS)
- API responses (for public data)
- Video streaming
- Software downloads

---

## System Design Examples

### URL Shortener

```
┌─────────────────────────────────────────────────────┐
│                  URL Shortener                      │
├─────────────────────────────────────────────────────┤
│                                                     │
│  POST /shorten                                      │
│  ┌─────────────┐    ┌─────────────┐    ┌────────┐  │
│  │  API Server  │───►│  Redis Cache │───►│  DB    │  │
│  └─────────────┘    └─────────────┘    └────────┘  │
│         │                                           │
│         ▼                                           │
│  ┌─────────────┐                                    │
│  │  Generate   │                                    │
│  │  Short ID   │                                    │
│  └─────────────┘                                    │
│                                                     │
│  GET /{short_id}                                    │
│  ┌─────────────┐    ┌─────────────┐    ┌────────┐  │
│  │  API Server  │───►│  Redis Cache │───►│  DB    │  │
│  └─────────────┘    └─────────────┘    └────────┘  │
│         │                                           │
│         ▼                                           │
│  ┌─────────────┐                                    │
│  │  301 Redirect│                                   │
│  └─────────────┘                                    │
└─────────────────────────────────────────────────────┘
```

**Database Schema:**

```sql
CREATE TABLE urls (
    id BIGSERIAL PRIMARY KEY,
    short_id VARCHAR(10) UNIQUE NOT NULL,
    original_url TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    expires_at TIMESTAMP,
    click_count BIGINT DEFAULT 0
);

CREATE INDEX idx_short_id ON urls(short_id);
CREATE INDEX idx_created_at ON urls(created_at);
```

**API Endpoints:**

```
POST /api/shorten     - Create short URL
GET  /api/{short_id}  - Redirect to original URL
GET  /api/stats/{short_id} - Get click stats
DELETE /api/{short_id} - Delete short URL
```

### Chat Application

```
┌─────────────────────────────────────────────────────┐
│                Chat Application                     │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌─────────────┐    ┌─────────────┐                │
│  │  WebSocket   │◄──►│  Message    │                │
│  │  Server      │    │  Queue      │                │
│  └─────────────┘    │  (Redis)    │                │
│         │           └──────┬──────┘                │
│         │                  │                        │
│  ┌──────┴──────┐    ┌──────┴──────┐                │
│  │  Presence   │    │  Message    │                │
│  │  Service    │    │  Storage    │                │
│  └─────────────┘    └─────────────┘                │
│         │                  │                        │
│         ▼                  ▼                        │
│  ┌─────────────────────────────────┐               │
│  │          Database               │               │
│  │  - Users, Rooms, Messages       │               │
│  └─────────────────────────────────┘               │
└─────────────────────────────────────────────────────┘
```

**Database Schema:**

```sql
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    avatar_url TEXT
);

CREATE TABLE rooms (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    created_by BIGINT REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE messages (
    id BIGSERIAL PRIMARY KEY,
    room_id BIGINT REFERENCES rooms(id),
    user_id BIGINT REFERENCES users(id),
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_messages_room ON messages(room_id, created_at DESC);
```

### E-Commerce System

```
┌─────────────────────────────────────────────────────┐
│              E-Commerce System                      │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌─────────────┐    ┌─────────────┐               │
│  │  API        │    │  Search     │               │
│  │  Gateway    │───►│  (Elastic)  │               │
│  └──────┬──────┘    └─────────────┘               │
│         │                                          │
│    ┌────┴────┬────────┬──────────┐                │
│    │         │        │          │                │
│  ┌─┴───┐ ┌──┴──┐ ┌───┴──┐ ┌────┴──┐            │
│  │User │ │Prod │ │Order │ │Paymnt │            │
│  │Svc  │ │Svc  │ │Svc   │ │Svc    │            │
│  └──┬──┘ └──┬──┘ └──┬───┘ └───┬───┘            │
│     │       │       │         │                  │
│     ▼       ▼       ▼         ▼                  │
│  ┌─────────────────────────────────┐            │
│  │       PostgreSQL + Redis        │            │
│  └─────────────────────────────────┘            │
└─────────────────────────────────────────────────────┘
```

**Database Schema:**

```sql
CREATE TABLE products (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    stock_quantity INT DEFAULT 0,
    category_id BIGINT REFERENCES categories(id),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE orders (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(id),
    status VARCHAR(20) DEFAULT 'pending',
    total_amount DECIMAL(10,2),
    shipping_address TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE order_items (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT REFERENCES orders(id),
    product_id BIGINT REFERENCES products(id),
    quantity INT NOT NULL,
    price DECIMAL(10,2) NOT NULL
);

CREATE TABLE payments (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT REFERENCES orders(id),
    amount DECIMAL(10,2),
    status VARCHAR(20),
    payment_method VARCHAR(50),
    created_at TIMESTAMP DEFAULT NOW()
);
```

---

## CAP Theorem

The CAP theorem states that a distributed system can only guarantee two of three properties:

```
        Consistency
           /\
          /  \
         /    \
        / CA   \
       /________\
      / CP    AP \
     /____________\
Availability   Partition Tolerance
```

### Consistency

Every read receives the most recent write or an error.

### Availability

Every request receives a non-error response (without guarantee of most recent write).

### Partition Tolerance

The system continues to operate despite network partitions.

### Real-World Examples

| System | Guarantees | Trade-off |
|--------|-----------|-----------|
| PostgreSQL | CP | Sacrifices availability during partitions |
| Cassandra | AP | Sacrifices consistency during partitions |
| MongoDB | CP | Sacrifices availability for consistency |
| DynamoDB | AP | Sacrifices consistency for availability |

---

## Eventual Consistency

A system where, given enough time without new updates, all replicas will converge to the same state.

```python
class EventuallyConsistentCache:
    def __init__(self, redis_client, db_client):
        self.redis = redis_client
        self.db = db_client

    async def get(self, key: str):
        # Try cache first
        cached = await self.redis.get(key)
        if cached:
            return json.loads(cached)

        # Fetch from database
        data = await self.db.fetch_one(
            f"SELECT * FROM data WHERE key = $1", key
        )
        if data:
            # Update cache asynchronously
            asyncio.create_task(
                self._update_cache(key, data)
            )
        return data

    async def _update_cache(self, key: str, data: dict):
        # Delay cache update to avoid thundering herd
        await asyncio.sleep(0.1)
        await self.redis.setex(
            key, 3600, json.dumps(dict(data))
        )
```

**Use Cases:**
- Social media feeds
- DNS resolution
- Shopping carts
- User preferences

---

## Exercises

### Exercise 1: URL Shortener

Design and implement a URL shortener service with:
- Short URL generation
- Redirect handling
- Click tracking
- Rate limiting

### Exercise 2: Load Balancer

Implement a load balancer with:
- Round robin algorithm
- Least connections algorithm
- Health checks
- Failover

### Exercise 3: Caching Layer

Build a caching layer with:
- Cache-aside pattern
- TTL support
- Cache invalidation
- Statistics tracking

### Exercise 4: Rate Limiter

Implement a rate limiter with:
- Token bucket algorithm
- Sliding window counter
- Per-user limits
- API key support

### Exercise 5: System Design Interview

Design a chat application that supports:
- 1 million concurrent users
- Real-time messaging
- Message history
- Online presence
- Group chats

---

[Next → Projects](../12-projects/README.md)
