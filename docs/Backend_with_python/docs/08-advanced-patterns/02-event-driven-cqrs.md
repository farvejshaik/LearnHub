# Event-Driven Architecture and CQRS

> Decoupled, scalable backend patterns

**Level:** Advanced | **Time:** 3h

[Back to Index](../README.md) | [Previous: Repository Pattern](./01-repository-service.md)

---

## Table of Contents

1. [Event-Driven Architecture](#1-event-driven-architecture)
2. [CQRS Pattern](#2-cqrs-pattern)
3. [Design Patterns in Python](#3-design-patterns-in-python)
4. [Architecture Patterns](#4-architecture-patterns)
5. [Exercises](#5-exercises)

---

# 1. Event-Driven Architecture

## 1.1 What is Event-Driven Architecture?

Event-Driven Architecture (EDA) is a design pattern where the flow is determined by events.

### Benefits

| Benefit | Description |
|---------|-------------|
| **Decoupling** | Components don't need to know about each other |
| **Scalability** | Events can be processed in parallel |
| **Flexibility** | Easy to add new event handlers |
| **Resilience** | Failures don't cascade |
| **Audit Trail** | Events provide natural logging |

## 1.2 Event Bus Implementation

```python
from typing import Callable, Dict, List
from collections import defaultdict
from datetime import datetime
import uuid

class Event:
    def __init__(self, event_type: str, data: dict):
        self.id = str(uuid.uuid4())
        self.event_type = event_type
        self.data = data
        self.timestamp = datetime.utcnow()

class EventBus:
    def __init__(self):
        self._handlers: Dict[str, List[Callable]] = defaultdict(list)
        self._event_history: List[Event] = []

    def subscribe(self, event_type: str, handler: Callable):
        self._handlers[event_type].append(handler)

    def unsubscribe(self, event_type: str, handler: Callable):
        if handler in self._handlers[event_type]:
            self._handlers[event_type].remove(handler)

    def publish(self, event_type: str, data: dict) -> Event:
        event = Event(event_type, data)
        self._event_history.append(event)
        for handler in self._handlers.get(event_type, []):
            try:
                handler(event)
            except Exception as e:
                print(f"Error in handler: {e}")
        return event

    def get_history(self, event_type: str = None, limit: int = 100) -> List[Event]:
        events = self._event_history
        if event_type:
            events = [e for e in events if e.event_type == event_type]
        return events[-limit:]

event_bus = EventBus()
```

## 1.3 Event Handlers

```python
import logging

logger = logging.getLogger(__name__)

class UserEventHandlers:
    @staticmethod
    def on_user_created(event):
        logger.info(f"New user created: {event.data}")

    @staticmethod
    def on_user_updated(event):
        logger.info(f"User updated: {event.data}")

class OrderEventHandlers:
    @staticmethod
    async def on_order_created(event):
        logger.info(f"New order created: {event.data}")

# Register handlers
event_bus.subscribe("user_created", UserEventHandlers.on_user_created)
event_bus.subscribe("user_updated", UserEventHandlers.on_user_updated)
event_bus.subscribe("order_created", OrderEventHandlers.on_order_created)
```

## 1.4 Async Events

```python
import asyncio
from typing import Callable, Dict, List
from datetime import datetime
import uuid
import logging

logger = logging.getLogger(__name__)

class AsyncEventProcessor:
    def __init__(self):
        self._queue: asyncio.Queue = asyncio.Queue()
        self._handlers: Dict[str, List[Callable]] = {}
        self._running = False

    def register_handler(self, event_type: str, handler: Callable):
        if event_type not in self._handlers:
            self._handlers[event_type] = []
        self._handlers[event_type].append(handler)

    async def publish(self, event_type: str, data: dict):
        event = {"id": str(uuid.uuid4()), "type": event_type,
                 "data": data, "timestamp": datetime.utcnow()}
        await self._queue.put(event)

    async def start(self):
        self._running = True
        asyncio.create_task(self._process_events())

    async def stop(self):
        self._running = False

    async def _process_events(self):
        while self._running:
            try:
                event = await asyncio.wait_for(self._queue.get(), timeout=1.0)
                await self._handle_event(event)
            except asyncio.TimeoutError:
                continue

    async def _handle_event(self, event):
        handlers = self._handlers.get(event["type"], [])
        for handler in handlers:
            try:
                if asyncio.iscoroutinefunction(handler):
                    await handler(event)
                else:
                    handler(event)
            except Exception as e:
                logger.error(f"Error in handler: {e}")
```

---

# 2. CQRS Pattern

## 2.1 Command Query Responsibility Segregation

CQRS separates read and write operations into different models.

### Commands vs Queries

```python
from dataclasses import dataclass
from typing import Optional

# Commands
@dataclass
class CreateUserCommand:
    username: str
    email: str
    password: str
    full_name: Optional[str] = None

@dataclass
class UpdateUserCommand:
    user_id: int
    username: Optional[str] = None
    email: Optional[str] = None

@dataclass
class DeleteUserCommand:
    user_id: int

# Queries
@dataclass
class GetUserQuery:
    user_id: int
    include_posts: bool = False

@dataclass
class ListUsersQuery:
    skip: int = 0
    limit: int = 100
    is_active: Optional[bool] = None
```

## 2.2 Command Handlers

```python
from ..repositories.user_repository import UserRepository
from ..services.email_service import EmailService
from ..services.cache_service import CacheService
from ..core.security import hash_password
from ..events.event_bus import event_bus

class UserCommandHandler:
    def __init__(self, user_repository, email_service, cache_service):
        self.user_repo = user_repository
        self.email_service = email_service
        self.cache = cache_service

    def handle_create_user(self, command):
        if self.user_repo.get_by_email(command.email):
            raise ValueError("Email already registered")
        if self.user_repo.get_by_username(command.username):
            raise ValueError("Username already taken")
        user_data = {
            "username": command.username,
            "email": command.email,
            "hashed_password": hash_password(command.password),
            "full_name": command.full_name
        }
        user = self.user_repo.create(user_data)
        event_bus.publish("user_created", {"user_id": user.id, "email": user.email})
        self.email_service.send_welcome_email(user.email, user.username)
        self.cache.delete("user_list")
        return {"success": True, "user_id": user.id}

    def handle_update_user(self, command):
        user = self.user_repo.get_by_id(command.user_id)
        if not user:
            raise ValueError("User not found")
        update_data = {}
        if command.username is not None:
            update_data["username"] = command.username
        if command.email is not None:
            update_data["email"] = command.email
        if update_data:
            self.user_repo.update(command.user_id, update_data)
            event_bus.publish("user_updated", {"user_id": command.user_id})
            self.cache.delete(f"user:{command.user_id}")
        return {"success": True, "user_id": command.user_id}

    def handle_delete_user(self, command):
        user = self.user_repo.get_by_id(command.user_id)
        if not user:
            raise ValueError("User not found")
        self.user_repo.delete(command.user_id)
        event_bus.publish("user_deleted", {"user_id": command.user_id})
        self.cache.delete(f"user:{command.user_id}")
        return {"success": True, "user_id": command.user_id}
```

## 2.3 Query Handlers

```python
from ..repositories.user_repository import UserRepository
from ..services.cache_service import CacheService

class UserQueryHandler:
    def __init__(self, user_repository, cache_service):
        self.user_repo = user_repository
        self.cache = cache_service

    def handle_get_user(self, query):
        cache_key = f"user:{query.user_id}"
        cached = self.cache.get(cache_key)
        if cached and not query.include_posts:
            return cached
        user = self.user_repo.get_by_id(query.user_id)
        if not user:
            return None
        result = {
            "id": user.id, "username": user.username,
            "email": user.email, "is_active": user.is_active,
            "created_at": user.created_at.isoformat()
        }
        self.cache.set(cache_key, result, expire=300)
        return result

    def handle_list_users(self, query):
        filters = {}
        if query.is_active is not None:
            filters["is_active"] = query.is_active
        users = self.user_repo.get_all(query.skip, query.limit, filters)
        total = self.user_repo.count(filters)
        return {
            "users": [{"id": u.id, "username": u.username, "email": u.email}
                      for u in users],
            "total": total, "skip": query.skip, "limit": query.limit
        }
```

---

# 3. Design Patterns in Python

## 3.1 Singleton Pattern

```python
class SingletonMeta(type):
    _instances = {}
    def __call__(cls, *args, **kwargs):
        if cls not in cls._instances:
            instance = super().__call__(*args, **kwargs)
            cls._instances[cls] = instance
        return cls._instances[cls]

class Database(metaclass=SingletonMeta):
    def __init__(self):
        self.connection = None
    def connect(self):
        if self.connection is None:
            self.connection = create_connection()
        return self.connection
```

## 3.2 Factory Pattern

```python
from abc import ABC, abstractmethod

class PaymentProcessor(ABC):
    @abstractmethod
    def process_payment(self, amount: float) -> bool: pass
    @abstractmethod
    def refund(self, transaction_id: str) -> bool: pass

class StripeProcessor(PaymentProcessor):
    def process_payment(self, amount: float) -> bool:
        print(f"Processing ${amount} via Stripe")
        return True
    def refund(self, transaction_id: str) -> bool:
        return True

class PayPalProcessor(PaymentProcessor):
    def process_payment(self, amount: float) -> bool:
        print(f"Processing ${amount} via PayPal")
        return True
    def refund(self, transaction_id: str) -> bool:
        return True

class PaymentProcessorFactory:
    _processors = {'stripe': StripeProcessor, 'paypal': PayPalProcessor}

    @classmethod
    def create_processor(cls, processor_type: str) -> PaymentProcessor:
        if processor_type not in cls._processors:
            raise ValueError(f"Unknown processor type: {processor_type}")
        return cls._processors[processor_type]()
```

## 3.3 Strategy Pattern

```python
from abc import ABC, abstractmethod
from typing import List

class SortingStrategy(ABC):
    @abstractmethod
    def sort(self, data: List) -> List: pass

class BubbleSortStrategy(SortingStrategy):
    def sort(self, data: List) -> List:
        data = data.copy()
        n = len(data)
        for i in range(n):
            for j in range(0, n-i-1):
                if data[j] > data[j+1]:
                    data[j], data[j+1] = data[j+1], data[j]
        return data

class QuickSortStrategy(SortingStrategy):
    def sort(self, data: List) -> List:
        if len(data) <= 1:
            return data
        pivot = data[len(data) // 2]
        left = [x for x in data if x < pivot]
        middle = [x for x in data if x == pivot]
        right = [x for x in data if x > pivot]
        return self.sort(left) + middle + self.sort(right)

class Sorter:
    def __init__(self, strategy: SortingStrategy = None):
        self._strategy = strategy or QuickSortStrategy()

    @property
    def strategy(self):
        return self._strategy

    @strategy.setter
    def strategy(self, strategy: SortingStrategy):
        self._strategy = strategy

    def sort(self, data: List) -> List:
        return self._strategy.sort(data)
```

## 3.4 Observer Pattern

```python
from abc import ABC, abstractmethod
from typing import Dict, Any, List

class Observer(ABC):
    @abstractmethod
    def update(self, event: str, data: Dict[str, Any]): pass

class EventManager:
    def __init__(self):
        self._observers: Dict[str, List[Observer]] = {}

    def subscribe(self, event: str, observer: Observer):
        if event not in self._observers:
            self._observers[event] = []
        self._observers[event].append(observer)

    def unsubscribe(self, event: str, observer: Observer):
        if event in self._observers:
            self._observers[event].remove(observer)

    def notify(self, event: str, data: Dict[str, Any]):
        for observer in self._observers.get(event, []):
            observer.update(event, data)

class EmailNotifier(Observer):
    def update(self, event: str, data: Dict[str, Any]):
        print(f"Email: {event} occurred - {data}")

class SMSNotifier(Observer):
    def update(self, event: str, data: Dict[str, Any]):
        print(f"SMS: {event} occurred - {data}")
```

## 3.5 Adapter Pattern

```python
from abc import ABC, abstractmethod

class PaymentGateway(ABC):
    @abstractmethod
    def pay(self, amount: float, currency: str) -> dict: pass
    @abstractmethod
    def refund(self, transaction_id: str) -> dict: pass

class StripeAPI:
    def charge(self, amount_in_cents: int, currency_code: str) -> dict:
        return {"status": "success", "id": "stripe_123"}
    def reverse_charge(self, charge_id: str) -> dict:
        return {"status": "refunded", "id": charge_id}

class PayPalAPI:
    def make_payment(self, value: float, currency_code: str) -> dict:
        return {"status": "completed", "id": "paypal_456"}
    def cancel_payment(self, payment_id: str) -> dict:
        return {"status": "cancelled", "id": payment_id}

class StripeAdapter(PaymentGateway):
    def __init__(self):
        self.stripe = StripeAPI()
    def pay(self, amount: float, currency: str) -> dict:
        return self.stripe.charge(int(amount * 100), currency)
    def refund(self, transaction_id: str) -> dict:
        return self.stripe.reverse_charge(transaction_id)

class PayPalAdapter(PaymentGateway):
    def __init__(self):
        self.paypal = PayPalAPI()
    def pay(self, amount: float, currency: str) -> dict:
        return self.paypal.make_payment(amount, currency)
    def refund(self, transaction_id: str) -> dict:
        return self.paypal.cancel_payment(transaction_id)
```

---

# 4. Architecture Patterns

## 4.1 Layered Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Presentation Layer                        │
│                    (API Routes, Views)                       │
├─────────────────────────────────────────────────────────────┤
│                    Application Layer                         │
│                    (Use Cases, Services)                     │
├─────────────────────────────────────────────────────────────┤
│                    Domain Layer                              │
│                    (Entities, Business Rules)                │
├─────────────────────────────────────────────────────────────┤
│                    Infrastructure Layer                      │
│                    (Database, External APIs)                 │
└─────────────────────────────────────────────────────────────┘
```

## 4.2 Hexagonal Architecture

```
                    ┌─────────────────────────────────┐
                    │         Driving Adapters          │
                    │    (REST API, CLI, WebSocket)    │
                    └───────────────┬─────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────┐
│                     Core Application                         │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                  Domain Layer                        │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐│   │
│  │  │  Entities   │  │   Values    │  │  Domain     ││   │
│  │  │             │  │   Objects   │  │  Services   ││   │
│  │  └─────────────┘  └─────────────┘  └─────────────┘│   │
│  └─────────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                  Application Layer                   │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐│   │
│  │  │   Use      │  │   Ports     │  │  Commands   ││   │
│  │  │   Cases    │  │             │  │  /Queries   ││   │
│  │  └─────────────┘  └─────────────┘  └─────────────┘│   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
                    ┌─────────────────────────────────┐
                    │        Driven Adapters           │
                    │   (Database, Email, Payment)     │
                    └─────────────────────────────────┘
```

```python
# Core Ports (Interfaces)
class UserRepository(ABC):
    @abstractmethod
    def find_by_id(self, user_id: int) -> Optional[User]: pass
    @abstractmethod
    def save(self, user: User) -> User: pass

class EmailService(ABC):
    @abstractmethod
    def send(self, to: str, subject: str, body: str): pass

# Core Domain
class User:
    def __init__(self, id: int, email: str, name: str):
        self.id = id
        self.email = email
        self.name = name
    def change_email(self, new_email: str):
        if not self._is_valid_email(new_email):
            raise ValueError("Invalid email format")
        self.email = new_email

# Application Services
class UserService:
    def __init__(self, user_repository: UserRepository, email_service: EmailService):
        self.user_repository = user_repository
        self.email_service = email_service
    def change_user_email(self, user_id: int, new_email: str):
        user = self.user_repository.find_by_id(user_id)
        if not user:
            raise ValueError("User not found")
        user.change_email(new_email)
        self.user_repository.save(user)
        self.email_service.send(new_email, "Email Changed", "Your email has been updated")
```

## 4.3 Clean Architecture

```python
# Domain Entity
class Order:
    def __init__(self, order_id: int, user_id: int, items: list):
        self.order_id = order_id
        self.user_id = user_id
        self.items = items
        self.status = "pending"
        self.total = self._calculate_total()

    def _calculate_total(self) -> float:
        return sum(item.price * item.quantity for item in self.items)

    def confirm(self):
        if self.status != "pending":
            raise ValueError("Only pending orders can be confirmed")
        self.status = "confirmed"

# Repository Interface
class OrderRepository(ABC):
    @abstractmethod
    def find_by_id(self, order_id: int) -> Optional[Order]: pass
    @abstractmethod
    def save(self, order: Order) -> Order: pass

# Use Case
class CreateOrderUseCase:
    def __init__(self, order_repository: OrderRepository, notification_service):
        self.order_repository = order_repository
        self.notification_service = notification_service

    def execute(self, user_id: int, items: list) -> Order:
        order = Order(order_id=None, user_id=user_id, items=items)
        saved_order = self.order_repository.save(order)
        self.notification_service.send_order_confirmation(saved_order)
        return saved_order
```

---

# 5. Exercises

## Exercise 1: Event-Driven System

Build an event system for an e-commerce application:

1. Define events: `OrderCreated`, `PaymentProcessed`, `OrderShipped`
2. Create handlers for each event
3. Implement an event bus with async support
4. Add event logging and history

## Exercise 2: CQRS Implementation

Implement CQRS for a user management system:

1. Create separate Command and Query models
2. Implement Command Handlers for CRUD operations
3. Implement Query Handlers with different read models
4. Add caching for frequently accessed queries

## Exercise 3: Design Patterns

Implement the following patterns for a file processing system:

1. **Factory**: Create different file parsers based on file type
2. **Strategy**: Implement different compression algorithms
3. **Observer**: Notify listeners when files are processed
4. **Adapter**: Integrate with external file storage services

## Exercise 4: Architecture Patterns

Design a clean architecture for a notification service:

1. Define domain entities (Notification, User, Channel)
2. Create repository interfaces
3. Implement use cases (SendNotification, GetNotificationHistory)
4. Create adapters for different notification channels (Email, SMS, Push)

---

**Navigation Footer:**

[Back to Index](../README.md) | [Previous: Repository Pattern](./01-repository-service.md) | [Next: Microservices and Redis →](./03-microservices-redis.md)

---

*Created: 2026 | Backend with Python*
