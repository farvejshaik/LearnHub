# Microservices and Redis Patterns

> Distributed systems and caching strategies

**Level:** Advanced | **Time:** 4h

[Back to Index](../README.md) | [Previous: Event-Driven](./02-event-driven-cqrs.md)

---

## Table of Contents

1. [Microservices](#1-microservices)
2. [API Gateway](#2-api-gateway)
3. [Service Discovery](#3-service-discovery)
4. [Message Queues](#4-message-queues)
5. [Redis Patterns](#5-redis-patterns)
6. [Mini-Project: Microservices Demo](#6-mini-project-microservices-demo)
7. [Exercises](#7-exercises)

---

# 1. Microservices

## 1.1 What are Microservices?

Microservices is an architectural style where an application is built as a collection of small, independent services.

### Monolith vs Microservices

```
Monolith:
┌─────────────────────────────────────────┐
│              Single Application          │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐  │
│  │  User   │ │  Order  │ │Product  │  │
│  │ Service │ │ Service │ │ Service │  │
│  └─────────┘ └─────────┘ └─────────┘  │
│         Shared Database                 │
└─────────────────────────────────────────┘

Microservices:
┌──────────┐    ┌──────────┐    ┌──────────┐
│  User    │    │  Order   │    │ Product  │
│ Service  │    │ Service  │    │ Service  │
│    │     │    │    │     │    │    │     │
│    ▼     │    │    ▼     │    │    ▼     │
│ [User DB]│    │[Order DB]│    │[Prod DB] │
└──────────┘    └──────────┘    └──────────┘
       │              │              │
       └──────────────┼──────────────┘
                      │
              ┌──────────────┐
              │  API Gateway │
              └──────────────┘
```

## 1.2 When to Use Microservices

| Use Microservices When | Use Monolith When |
|------------------------|-------------------|
| Large, complex application | Small to medium application |
| Multiple teams working | Single team |
| Need to scale different parts independently | Uniform scaling needs |
| Different technology requirements | Simple tech stack |
| High availability requirements | Standard availability needs |

## 1.3 Service Communication

### Synchronous (REST)

```python
from fastapi import FastAPI
import httpx

app = FastAPI()

class UserService:
    def __init__(self):
        self.order_service_url = "http://order-service:8001"

    async def get_user_orders(self, user_id: int) -> dict:
        user = await self.get_user_from_db(user_id)
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.order_service_url}/orders/user/{user_id}"
            )
            orders = response.json()
        return {"user": user, "orders": orders}
```

### Asynchronous (Message Queue)

```python
import pika
import json

class EventPublisher:
    def __init__(self, rabbitmq_url: str):
        self.connection = pika.BlockingConnection(
            pika.URLParameters(rabbitmq_url)
        )
        self.channel = self.connection.channel()

    def publish_user_created(self, user_data: dict):
        self.channel.exchange_declare(exchange='user_events', exchange_type='topic')
        self.channel.basic_publish(
            exchange='user_events',
            routing_key='user.created',
            body=json.dumps(user_data),
            properties=pika.BasicProperties(delivery_mode=2, content_type='application/json')
        )
```

---

# 2. API Gateway

```python
from fastapi import FastAPI, HTTPException, Request
import httpx

app = FastAPI(title="API Gateway")

SERVICES = {
    "users": "http://user-service:8001",
    "orders": "http://order-service:8002",
    "products": "http://product-service:8003"
}

@app.api_route("/{service}/{path:path}", methods=["GET", "POST", "PUT", "DELETE"])
async def proxy(service: str, path: str, request: Request):
    if service not in SERVICES:
        raise HTTPException(status_code=404, detail="Service not found")
    service_url = SERVICES[service]
    url = f"{service_url}/{path}"
    body = await request.body()
    headers = {k: v for k, v in request.headers.items() if k.lower() != "host"}
    async with httpx.AsyncClient() as client:
        response = await client.request(
            method=request.method, url=url, headers=headers,
            content=body if body else None,
            params=dict(request.query_params), timeout=30.0
        )
        return {"status_code": response.status_code, "data": response.json()}

@app.get("/health")
async def health_check():
    health_status = {}
    async with httpx.AsyncClient() as client:
        for service_name, service_url in SERVICES.items():
            try:
                response = await client.get(f"{service_url}/health", timeout=5.0)
                health_status[service_name] = {"status": "healthy"}
            except Exception as e:
                health_status[service_name] = {"status": "unhealthy", "error": str(e)}
    return health_status
```

---

# 3. Service Discovery

```python
import asyncio
from typing import Dict, List, Optional
from datetime import datetime, timedelta

class ServiceRegistry:
    def __init__(self):
        self._services: Dict[str, List[dict]] = {}
        self._heartbeat_interval = 10

    def register(self, service_name: str, service_url: str, metadata: dict = None):
        if service_name not in self._services:
            self._services[service_name] = []
        self._services[service_name].append({
            "url": service_url, "metadata": metadata or {},
            "registered_at": datetime.utcnow(),
            "last_heartbeat": datetime.utcnow(), "status": "healthy"
        })

    def deregister(self, service_name: str, service_url: str):
        if service_name in self._services:
            self._services[service_name] = [
                s for s in self._services[service_name] if s["url"] != service_url
            ]

    def get_service(self, service_name: str) -> Optional[str]:
        services = self._services.get(service_name, [])
        healthy = [s for s in services if s["status"] == "healthy" and
                   datetime.utcnow() - s["last_heartbeat"] < timedelta(seconds=30)]
        return healthy[0]["url"] if healthy else None

    async def start_heartbeat_checker(self):
        while True:
            await asyncio.sleep(self._heartbeat_interval)
            for service_name, services in self._services.items():
                for service in services:
                    if datetime.utcnow() - service["last_heartbeat"] > timedelta(seconds=30):
                        service["status"] = "unhealthy"
```

---

# 4. Message Queues

## 4.1 What are Message Queues?

Message queues enable asynchronous communication between services.

| Benefit | Description |
|---------|-------------|
| **Decoupling** | Producer and consumer don't need simultaneous availability |
| **Scalability** | Scale consumers independently |
| **Reliability** | Messages persist even if consumer fails |
| **Buffering** | Handles traffic spikes gracefully |
| **Async Processing** | Long-running tasks don't block |

## 4.2 RabbitMQ

```python
import pika
import json

class RabbitMQProducer:
    def __init__(self, host: str = 'localhost', port: int = 5672):
        self.connection_params = pika.ConnectionParameters(host=host, port=port)
        self.connection = None
        self.channel = None

    def connect(self):
        self.connection = pika.BlockingConnection(self.connection_params)
        self.channel = self.connection.channel()

    def declare_exchange(self, exchange: str, exchange_type: str = 'direct'):
        self.channel.exchange_declare(exchange=exchange, exchange_type=exchange_type, durable=True)

    def declare_queue(self, queue: str):
        self.channel.queue_declare(queue=queue, durable=True)

    def bind_queue(self, queue: str, exchange: str, routing_key: str):
        self.channel.queue_bind(queue=queue, exchange=exchange, routing_key=routing_key)

    def publish_message(self, exchange: str, routing_key: str, message: dict):
        self.channel.basic_publish(
            exchange=exchange, routing_key=routing_key,
            body=json.dumps(message),
            properties=pika.BasicProperties(delivery_mode=2, content_type='application/json')
        )
```

```python
import pika
import json
from typing import Callable

class RabbitMQConsumer:
    def __init__(self, host: str = 'localhost', port: int = 5672):
        self.connection_params = pika.ConnectionParameters(host=host, port=port)
        self.connection = None
        self.channel = None
        self._handlers = {}

    def connect(self):
        self.connection = pika.BlockingConnection(self.connection_params)
        self.channel = self.connection.channel()

    def register_handler(self, routing_key: str, handler: Callable):
        self._handlers[routing_key] = handler

    def consume(self, queue: str, prefetch_count: int = 1):
        self.channel.basic_qos(prefetch_count=prefetch_count)
        self.channel.basic_consume(queue=queue, on_message_callback=self._process_message)
        print(f'Consumer waiting for messages in {queue}...')
        self.channel.start_consuming()

    def _process_message(self, ch, method, properties, body):
        try:
            message = json.loads(body)
            routing_key = method.routing_key
            if routing_key in self._handlers:
                self._handlers[routing_key](message)
            ch.basic_ack(delivery_tag=method.delivery_tag)
        except Exception as e:
            print(f"Error processing message: {e}")
            ch.basic_nack(delivery_tag=method.delivery_tag, requeue=True)
```

## 4.3 Celery

```python
from celery import Celery
from celery.schedules import crontab
import time

app = Celery('tasks', broker='redis://localhost:6379/0', backend='redis://localhost:6379/1')

app.conf.update(
    task_serializer='json', accept_content=['json'], result_serializer='json',
    timezone='UTC', enable_utc=True, task_track_started=True,
    task_time_limit=30 * 60, task_soft_time_limit=25 * 60,
)

@app.task(bind=True, name='tasks.process_order')
def process_order(self, order_id: int):
    try:
        self.update_state(state='PROCESSING', meta={'step': 'validating'})
        time.sleep(2)
        self.update_state(state='PROCESSING', meta={'step': 'payment'})
        time.sleep(3)
        self.update_state(state='PROCESSING', meta={'step': 'inventory'})
        time.sleep(2)
        return {'order_id': order_id, 'status': 'completed'}
    except Exception as exc:
        raise self.retry(exc=exc, countdown=60, max_retries=3)

@app.task(name='tasks.send_email')
def send_email(to: str, subject: str, body: str):
    print(f"Sending email to {to}")
    time.sleep(2)
    return {'status': 'sent', 'to': to}

@app.task(name='tasks.generate_report')
def generate_report(report_type: str, parameters: dict):
    print(f"Generating {report_type} report")
    time.sleep(10)
    return {'report_type': report_type}

app.conf.beat_schedule = {
    'cleanup-every-hour': {
        'task': 'tasks.cleanup_expired_sessions',
        'schedule': crontab(minute=0),
    },
}
```

---

# 5. Redis Patterns

## 5.1 Caching Patterns

```python
import redis
import json
from typing import Any, Optional
from functools import wraps
import hashlib

class RedisCache:
    def __init__(self, redis_url: str = 'redis://localhost:6379'):
        self.redis = redis.from_url(redis_url)

    def get_or_set(self, key: str, factory_func, expire: int = 300) -> Any:
        cached = self.redis.get(key)
        if cached:
            return json.loads(cached)
        value = factory_func()
        if value is not None:
            self.redis.setex(key, expire, json.dumps(value, default=str))
        return value

    def write_through(self, key: str, value: Any, writer_func, expire: int = 300):
        result = writer_func(value)
        self.redis.setex(key, expire, json.dumps(result, default=str))
        return result

def cache_result(expire: int = 300, prefix: str = ""):
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            key_data = f"{func.__name__}:{args}:{kwargs}"
            cache_key = f"{prefix}:{hashlib.md5(key_data.encode()).hexdigest()}"
            cache = RedisCache()
            return cache.get_or_set(cache_key, lambda: func(*args, **kwargs), expire)
        return wrapper
    return decorator
```

## 5.2 Session Storage

```python
import redis
import json
import uuid
from datetime import datetime

class RedisSessionStore:
    def __init__(self, redis_url: str = 'redis://localhost:6379'):
        self.redis = redis.from_url(redis_url)
        self.default_expire = 1800

    def create_session(self, user_id: int, data: dict, expire: int = None) -> str:
        session_id = str(uuid.uuid4())
        expire = expire or self.default_expire
        session_data = {
            'user_id': user_id, 'data': data,
            'created_at': datetime.utcnow().isoformat()
        }
        self.redis.setex(f"session:{session_id}", expire, json.dumps(session_data, default=str))
        self.redis.sadd(f"user_sessions:{user_id}", session_id)
        return session_id

    def get_session(self, session_id: str):
        session_data = self.redis.get(f"session:{session_id}")
        if not session_data:
            return None
        return json.loads(session_data)

    def delete_session(self, session_id: str) -> bool:
        session_data = self.redis.get(f"session:{session_id}")
        if not session_data:
            return False
        data = json.loads(session_data)
        self.redis.srem(f"user_sessions:{data['user_id']}", session_id)
        self.redis.delete(f"session:{session_id}")
        return True

    def delete_all_user_sessions(self, user_id: int):
        session_ids = self.redis.smembers(f"user_sessions:{user_id}")
        for session_id in session_ids:
            self.redis.delete(f"session:{session_id.decode()}")
        self.redis.delete(f"user_sessions:{user_id}")
```

## 5.3 Rate Limiting

```python
import redis
import time
import json

class RateLimiter:
    def __init__(self, redis_url: str = 'redis://localhost:6379'):
        self.redis = redis.from_url(redis_url)

    def fixed_window(self, key: str, max_requests: int, window_seconds: int):
        current_window = int(time.time() // window_seconds)
        window_key = f"{key}:{current_window}"
        current_count = self.redis.incr(window_key)
        if current_count == 1:
            self.redis.expire(window_key, window_seconds)
        return {'allowed': current_count <= max_requests,
                'remaining': max(0, max_requests - current_count)}

    def sliding_window_log(self, key: str, max_requests: int, window_seconds: int):
        now = time.time()
        window_start = now - window_seconds
        pipe = self.redis.pipeline()
        pipe.zremrangebyscore(key, 0, window_start)
        pipe.zcard(key)
        pipe.zadd(key, {f"{now}": now})
        pipe.expire(key, window_seconds)
        results = pipe.execute()
        current_count = results[1]
        return {'allowed': current_count < max_requests,
                'remaining': max(0, max_requests - current_count - 1)}
```

## 5.4 Pub/Sub

```python
import redis
import json
import threading
from typing import Callable, Dict
from datetime import datetime

class RedisPubSub:
    def __init__(self, redis_url: str = 'redis://localhost:6379'):
        self.redis = redis.from_url(redis_url)
        self.pubsub = self.redis.pubsub()
        self._handlers: Dict[str, list] = {}
        self._thread = None

    def publish(self, channel: str, message: dict):
        message_data = {'data': message, 'timestamp': datetime.utcnow().isoformat()}
        self.redis.publish(channel, json.dumps(message_data, default=str))

    def subscribe(self, channel: str, handler: Callable):
        self.pubsub.subscribe(**{channel: handler})
        if channel not in self._handlers:
            self._handlers[channel] = []
        self._handlers[channel].append(handler)

    def start_listening(self, daemon: bool = True):
        def listener():
            for message in self.pubsub.listen():
                if message['type'] == 'message':
                    channel = message['channel']
                    data = json.loads(message['data'])
                    for handler in self._handlers.get(channel, []):
                        try:
                            handler(data)
                        except Exception as e:
                            print(f"Error in handler: {e}")
        self._thread = threading.Thread(target=listener, daemon=daemon)
        self._thread.start()

    def stop_listening(self):
        self.pubsub.unsubscribe()
        if self._thread:
            self._thread.join(timeout=5)
```

## 5.5 Leaderboards

```python
import redis
from typing import List, Optional

class Leaderboard:
    def __init__(self, redis_url: str = 'redis://localhost:6379'):
        self.redis = redis.from_url(redis_url)

    def add_score(self, leaderboard_name: str, player_id: str, score: int):
        self.redis.zadd(f"leaderboard:{leaderboard_name}", {player_id: score})

    def increment_score(self, leaderboard_name: str, player_id: str, increment: int):
        self.redis.zincrby(f"leaderboard:{leaderboard_name}", increment, player_id)

    def get_rank(self, leaderboard_name: str, player_id: str):
        rank = self.redis.zrevrank(f"leaderboard:{leaderboard_name}", player_id)
        if rank is None:
            return None
        score = self.redis.zscore(f"leaderboard:{leaderboard_name}", player_id)
        return {'player_id': player_id, 'rank': rank + 1, 'score': int(score)}

    def get_top_players(self, leaderboard_name: str, count: int = 10):
        players = self.redis.zrevrange(f"leaderboard:{leaderboard_name}", 0, count - 1, withscores=True)
        return [{'rank': idx + 1, 'player_id': pid.decode(), 'score': int(score)}
                for idx, (pid, score) in enumerate(players)]

    def get_surrounding_players(self, leaderboard_name: str, player_id: str, count: int = 5):
        key = f"leaderboard:{leaderboard_name}"
        rank = self.redis.zrevrank(key, player_id)
        if rank is None:
            return {'player': None, 'above': [], 'below': []}
        start = max(0, rank - count)
        end = rank + count
        players = self.redis.zrevrange(key, start, end, withscores=True)
        result = {'player': None, 'above': [], 'below': []}
        for idx, (pid, score) in enumerate(players):
            player_info = {'rank': start + idx + 1, 'player_id': pid.decode(), 'score': int(score)}
            if pid.decode() == player_id:
                result['player'] = player_info
            elif start + idx < rank:
                result['above'].append(player_info)
            else:
                result['below'].append(player_info)
        return result
```

---

# 6. Mini-Project: Microservices Demo

## Overview

Build a microservices system with:
- Two services (User Service, Order Service)
- API Gateway
- Message queue for async communication
- Service discovery

## Project Structure

```
microservices-demo/
├── api_gateway/
│   ├── main.py
│   ├── requirements.txt
│   └── Dockerfile
├── user_service/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py
│   │   ├── models.py
│   │   ├── repository.py
│   │   ├── service.py
│   │   └── routes.py
│   ├── requirements.txt
│   └── Dockerfile
├── order_service/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py
│   │   ├── models.py
│   │   ├── repository.py
│   │   ├── service.py
│   │   └── routes.py
│   ├── requirements.txt
│   └── Dockerfile
├── shared/
│   ├── __init__.py
│   ├── event_bus.py
│   └── service_registry.py
├── docker-compose.yml
└── README.md
```

## Docker Compose

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
      POSTGRES_DB: appdb
    ports:
      - "5432:5432"

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

  rabbitmq:
    image: rabbitmq:3-management
    ports:
      - "5672:5672"
      - "15672:15672"

  user-service:
    build: ./user_service
    ports:
      - "8001:8001"
    depends_on:
      - postgres
      - rabbitmq
    environment:
      DATABASE_URL: postgresql://user:password@postgres:5432/appdb
      RABBITMQ_URL: amqp://guest:guest@rabbitmq:5672/

  order-service:
    build: ./order_service
    ports:
      - "8002:8002"
    depends_on:
      - postgres
      - rabbitmq
    environment:
      DATABASE_URL: postgresql://user:password@postgres:5432/appdb
      RABBITMQ_URL: amqp://guest:guest@rabbitmq:5672/

  api-gateway:
    build: ./api_gateway
    ports:
      - "8000:8000"
    depends_on:
      - user-service
      - order-service
```

## Running the Project

```bash
# Start all services
docker-compose up -d

# Check service health
curl http://localhost:8000/health

# Create a user
curl -X POST http://localhost:8000/users/ \
  -H "Content-Type: application/json" \
  -d '{"username": "john", "email": "john@example.com"}'

# Create an order
curl -X POST http://localhost:8000/orders/ \
  -H "Content-Type: application/json" \
  -d '{"user_id": 1, "product_id": 100, "quantity": 2, "total": 99.98}'

# Get user orders
curl http://localhost:8000/orders/user/1
```

---

# 7. Exercises

## Exercise 1: Microservices

Extend the mini-project with:

1. Add a Product Service
2. Implement distributed transactions
3. Add circuit breaker pattern
4. Implement centralized logging

## Exercise 2: Message Queues

Build a message queue system:

1. Implement a priority queue using Redis
2. Add message acknowledgment
3. Implement dead letter queues
4. Add message retry logic

## Exercise 3: Redis Patterns

Create a real-time leaderboard system:

1. Implement score tracking
2. Add rank queries
3. Implement caching for frequent queries
4. Add rate limiting for API endpoints

## Exercise 4: API Gateway

Enhance the API gateway:

1. Add authentication middleware
2. Implement request rate limiting
3. Add request/response logging
4. Implement circuit breaker for downstream services

---

**Navigation Footer:**

[Back to Index](../README.md) | [Previous: Event-Driven and CQRS](./02-event-driven-cqrs.md) | [Next: Testing →](../09-testing/README.md)

---

*Created: 2026 | Backend with Python*
