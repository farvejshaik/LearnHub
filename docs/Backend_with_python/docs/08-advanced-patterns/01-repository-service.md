# Repository and Service Patterns

> Clean architecture for backend applications

**Level:** Advanced | **Time:** 3h

[Back to Index](../README.md) | [Previous: Complete Auth](../07-authentication/03-complete-auth-system.md)

---

## Table of Contents

1. [Repository Pattern](#1-repository-pattern)
2. [Service Layer Pattern](#2-service-layer-pattern)
3. [Dependency Injection](#3-dependency-injection)
4. [Testing with DI](#4-testing-with-di)
5. [Exercises](#5-exercises)

---

# 1. Repository Pattern

## 1.1 What is Repository Pattern?

The Repository Pattern mediates between domain and data mapping layers, providing a clean API for accessing data without exposing the underlying data store.

### The Problem It Solves

```python
# WITHOUT Repository Pattern
class UserService:
    def __init__(self, db_connection):
        self.db = db_connection

    def get_user(self, user_id):
        cursor = self.db.execute("SELECT * FROM users WHERE id = %s", (user_id,))
        return cursor.fetchone()
```

**Problems:**
- Business logic tightly coupled to database
- Hard to switch databases
- Difficult to unit test without database
- SQL queries scattered throughout codebase

### The Solution

```python
# WITH Repository Pattern
class UserRepository:
    def __init__(self, db_session):
        self.db = db_session

    def get_by_id(self, user_id: int) -> User:
        return self.db.query(User).filter(User.id == user_id).first()

    def create(self, user: User) -> User:
        self.db.add(user)
        self.db.commit()
        return user

class UserService:
    def __init__(self, user_repo: UserRepository):
        self.user_repo = user_repo

    def get_user(self, user_id: int) -> User:
        return self.user_repo.get_by_id(user_id)
```

### Conceptual Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    Application Layer                         │
│  ┌─────────────────┐    ┌─────────────────┐                │
│  │   Service Layer  │───▶│  Repository      │               │
│  │   (Business      │    │  (Data Access)   │               │
│  │    Logic)        │    └────────┬────────┘                │
│  └─────────────────┘             │                          │
└──────────────────────────────────┼──────────────────────────┘
                                   ▼
┌─────────────────────────────────────────────────────────────┐
│                   Data Access Layer                          │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
│  │   MySQL      │  │  PostgreSQL │  │   MongoDB    │        │
│  └─────────────┘  └─────────────┘  └─────────────┘        │
└─────────────────────────────────────────────────────────────┘
```

## 1.2 Base Repository

```python
from abc import ABC, abstractmethod
from typing import TypeVar, Generic, List, Optional, Dict, Any
from sqlalchemy.orm import Session

ModelType = TypeVar("ModelType")

class BaseRepository(ABC, Generic[ModelType]):
    def __init__(self, model: type, db_session: Session):
        self.model = model
        self.db = db_session

    @abstractmethod
    def get_by_id(self, id: int) -> Optional[ModelType]: pass

    @abstractmethod
    def get_all(self, skip: int = 0, limit: int = 100,
                filters: Optional[Dict[str, Any]] = None) -> List[ModelType]: pass

    @abstractmethod
    def create(self, obj_in: Dict[str, Any]) -> ModelType: pass

    @abstractmethod
    def update(self, id: int, obj_in: Dict[str, Any]) -> Optional[ModelType]: pass

    @abstractmethod
    def delete(self, id: int) -> bool: pass

    @abstractmethod
    def count(self, filters: Optional[Dict[str, Any]] = None) -> int: pass
```

## 1.3 Generic Repository

```python
class GenericRepository(BaseRepository[ModelType]):
    def __init__(self, model: Type[ModelType], db_session: Session):
        super().__init__(model, db_session)

    def get_by_id(self, id: int) -> Optional[ModelType]:
        return self.db.query(self.model).filter(self.model.id == id).first()

    def get_all(self, skip: int = 0, limit: int = 100,
                filters: Optional[Dict[str, Any]] = None) -> List[ModelType]:
        query = self.db.query(self.model)
        if filters:
            for field, value in filters.items():
                if hasattr(self.model, field):
                    query = query.filter(getattr(self.model, field) == value)
        return query.offset(skip).limit(limit).all()

    def create(self, obj_in: Dict[str, Any]) -> ModelType:
        db_obj = self.model(**obj_in)
        self.db.add(db_obj)
        self.db.commit()
        self.db.refresh(db_obj)
        return db_obj

    def update(self, id: int, obj_in: Dict[str, Any]) -> Optional[ModelType]:
        db_obj = self.get_by_id(id)
        if db_obj:
            for field, value in obj_in.items():
                if hasattr(db_obj, field):
                    setattr(db_obj, field, value)
            self.db.commit()
            self.db.refresh(db_obj)
        return db_obj

    def delete(self, id: int) -> bool:
        db_obj = self.get_by_id(id)
        if db_obj:
            self.db.delete(db_obj)
            self.db.commit()
            return True
        return False

    def count(self, filters: Optional[Dict[str, Any]] = None) -> int:
        query = self.db.query(self.model)
        if filters:
            for field, value in filters.items():
                if hasattr(self.model, field):
                    query = query.filter(getattr(self.model, field) == value)
        return query.count()
```

## 1.4 Specific Repository

```python
from sqlalchemy import or_
from datetime import datetime
from .generic_repository import GenericRepository
from ..models.user import User

class UserRepository(GenericRepository[User]):
    def __init__(self, db_session: Session):
        super().__init__(User, db_session)

    def get_by_email(self, email: str) -> Optional[User]:
        return self.db.query(User).filter(User.email == email.lower()).first()

    def get_by_username(self, username: str) -> Optional[User]:
        return self.db.query(User).filter(User.username == username).first()

    def get_active_users(self, skip: int = 0, limit: int = 100) -> List[User]:
        return self.db.query(User).filter(User.is_active == True).offset(skip).limit(limit).all()

    def search_users(self, query: str, skip: int = 0, limit: int = 100) -> List[User]:
        search = f"%{query}%"
        return self.db.query(User).filter(
            or_(User.name.ilike(search), User.email.ilike(search))
        ).offset(skip).limit(limit).all()
```

## 1.5 Benefits of Repository Pattern

| Benefit | Description |
|---------|-------------|
| **Separation of Concerns** | Data access logic separated from business logic |
| **Testability** | Easy to mock repositories for unit testing |
| **Database Agnostic** | Switch databases without changing business logic |
| **Centralized Queries** | All queries in one place, easier to optimize |
| **Reusability** | Multiple services can use the same repository |
| **Single Responsibility** | Each repository handles one entity |

---

# 2. Service Layer Pattern

## 2.1 What is Service Layer?

The Service Layer encapsulates business logic in a separate layer, providing a clean API for the presentation layer.

### The Problem It Solves

```python
# WITHOUT Service Layer
@router.post("/users/")
def create_user(user_data: UserCreate, db: Session = Depends(get_db)):
    if not user_data.email:
        raise HTTPException(status_code=400, detail="Email required")
    existing = db.query(User).filter(User.email == user_data.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email exists")
    hashed_password = hash_password(user_data.password)
    user = User(username=user_data.username, email=user_data.email,
                hashed_password=hashed_password)
    db.add(user)
    db.commit()
    send_welcome_email(user.email)
    create_user_settings(user.id)
    return user
```

## 2.2 Service Base Class

```python
from typing import TypeVar, Generic, List, Optional, Dict, Any
from ..repositories.base_repository import BaseRepository

ModelType = TypeVar("ModelType")

class BaseService(Generic[ModelType]):
    def __init__(self, repository: BaseRepository[ModelType]):
        self.repository = repository

    def get_by_id(self, id: int) -> Optional[ModelType]:
        return self.repository.get_by_id(id)

    def get_all(self, skip: int = 0, limit: int = 100,
                filters: Optional[Dict[str, Any]] = None) -> List[ModelType]:
        return self.repository.get_all(skip=skip, limit=limit, filters=filters)

    def create(self, data: Dict[str, Any]) -> ModelType:
        return self.repository.create(data)

    def update(self, id: int, data: Dict[str, Any]) -> Optional[ModelType]:
        return self.repository.update(id, data)

    def delete(self, id: int) -> bool:
        return self.repository.delete(id)
```

## 2.3 Business Logic Separation

```python
from datetime import datetime
from ..repositories.user_repository import UserRepository
from ..services.email_service import EmailService
from ..services.cache_service import CacheService
from ..core.security import hash_password, verify_password

class UserService:
    def __init__(self, user_repository: UserRepository,
                 email_service: EmailService, cache_service: CacheService):
        self.user_repo = user_repository
        self.email_service = email_service
        self.cache = cache_service

    def register_user(self, user_data: dict):
        if self.user_repo.get_by_email(user_data['email']):
            raise ValueError("Email already registered")
        if self.user_repo.get_by_username(user_data['username']):
            raise ValueError(f"Username '{user_data['username']}' already taken")
        self._validate_password(user_data['password'])
        hashed_password = hash_password(user_data['password'])
        user_data['hashed_password'] = hashed_password
        del user_data['password']
        user = self.user_repo.create(user_data)
        self.email_service.send_welcome_email(user.email, user.username)
        self.cache.delete("user_list")
        return user

    def authenticate_user(self, email: str, password: str):
        user = self.user_repo.get_by_email(email)
        if not user:
            raise ValueError("Invalid credentials")
        if not user.is_active:
            raise ValueError("Account is deactivated")
        if not verify_password(password, user.hashed_password):
            raise ValueError("Invalid credentials")
        self.user_repo.update(user.id, {"last_login": datetime.utcnow()})
        return user

    def _validate_password(self, password: str):
        if len(password) < 8:
            raise ValueError("Password must be at least 8 characters")
        if not any(c.isupper() for c in password):
            raise ValueError("Password must contain an uppercase letter")
```

## 2.4 Service Registration

```python
from fastapi import Depends
from sqlalchemy.orm import Session
from .database import get_db_session

def get_user_service(db=Depends(get_db_session)):
    user_repo = UserRepository(db)
    email_service = EmailService()
    cache_service = CacheService()
    return UserService(user_repo, email_service, cache_service)
```

---

# 3. Dependency Injection

## 3.1 What is Dependency Injection?

Dependency Injection (DI) is a pattern where an object receives its dependencies from external sources rather than creating them.

### Types of DI

```python
# 1. Constructor Injection (Most Common)
class UserService:
    def __init__(self, user_repository, email_service):
        self.user_repository = user_repository
        self.email_service = email_service

# 2. Setter Injection
class UserService:
    def __init__(self):
        self.user_repository = None
    def set_user_repository(self, repo):
        self.user_repository = repo

# 3. Property Injection
class UserService:
    @property
    def user_repository(self):
        return self._user_repository
    @user_repository.setter
    def user_repository(self, repo):
        self._user_repository = repo
```

## 3.2 FastAPI Depends

```python
from fastapi import FastAPI, Depends
from typing import Annotated

app = FastAPI()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def get_limit(offset: int = 0, limit: int = 10):
    return {"offset": offset, "limit": limit}

@app.get("/users/")
def read_users(
    db: Annotated[Session, Depends(get_db)],
    pagination: Annotated[dict, Depends(get_limit)]
):
    users = db.query(User).offset(pagination["offset"]).limit(pagination["limit"]).all()
    return users

# Class-based dependencies
class CommonQueryParams:
    def __init__(self, q: str = None, skip: int = 0, limit: int = 10):
        self.q = q
        self.skip = skip
        self.limit = limit

@app.get("/items/")
def read_items(commons: Annotated[CommonQueryParams, Depends()]):
    return commons
```

## 3.3 DI Containers

```python
from dependency_injector import containers, providers
from dependency_injector.wiring import Provide, inject

class Container(containers.DeclarativeContainer):
    config = providers.Configuration()
    db_engine = providers.Singleton(create_engine, url=config.DATABASE_URL)
    db_session = providers.Scoped(sessionmaker, engine=db_engine)
    user_repository = providers.Factory(UserRepository, db_session=db_session)
    email_service = providers.Singleton(EmailService)
    cache_service = providers.Singleton(CacheService)
    user_service = providers.Factory(
        UserService,
        user_repository=user_repository,
        email_service=email_service,
        cache_service=cache_service
    )

# Usage with FastAPI
app = FastAPI()
container = Container()
container.wire(modules=[__name__])

@app.get("/users/{user_id}")
@inject
def get_user(
    user_id: int,
    user_service: UserService = Depends(Provide[Container.user_service])
):
    return user_service.get_by_id(user_id)
```

---

# 4. Testing with DI

```python
import pytest
from unittest.mock import Mock, MagicMock
from ..services.user_service import UserService

class TestUserService:
    @pytest.fixture
    def mock_user_repo(self):
        return Mock()

    @pytest.fixture
    def mock_email_service(self):
        return Mock()

    @pytest.fixture
    def mock_cache_service(self):
        return Mock()

    @pytest.fixture
    def user_service(self, mock_user_repo, mock_email_service, mock_cache_service):
        return UserService(mock_user_repo, mock_email_service, mock_cache_service)

    def test_register_user_success(self, user_service, mock_user_repo,
                                     mock_email_service, mock_cache_service):
        user_data = {
            "email": "test@example.com",
            "username": "testuser",
            "password": "SecurePass123!"
        }
        mock_user_repo.get_by_email.return_value = None
        mock_user_repo.get_by_username.return_value = None
        mock_user_repo.create.return_value = Mock(id=1, email="test@example.com")

        result = user_service.register_user(user_data)

        assert result.email == "test@example.com"
        mock_user_repo.get_by_email.assert_called_once_with("test@example.com")
        mock_email_service.send_welcome_email.assert_called_once()

    def test_register_user_duplicate_email(self, user_service, mock_user_repo):
        user_data = {"email": "existing@example.com", "username": "newuser",
                      "password": "SecurePass123!"}
        mock_user_repo.get_by_email.return_value = Mock(email="existing@example.com")

        with pytest.raises(ValueError, match="Email already registered"):
            user_service.register_user(user_data)
        mock_user_repo.create.assert_not_called()
```

---

# 5. Exercises

## Exercise 1: Repository Pattern

Create a complete Repository implementation for a blog application:

1. Create `PostRepository` with methods for:
   - Getting posts by author
   - Getting published posts
   - Searching posts by title/content

2. Create `CommentRepository` with methods for:
   - Getting comments by post
   - Getting comments by author

## Exercise 2: Service Layer

Implement a `BlogService` that:

1. Handles post creation with validation
2. Manages post publishing workflow
3. Handles post deletion with cascading effects
4. Implements post search with caching

## Exercise 3: Dependency Injection

Build a complete DI system for an e-commerce application:

1. Create repositories for Product, Order, and Customer
2. Implement services with proper dependency injection
3. Create a DI container using dependency-injector
4. Write unit tests with mocked dependencies

## Exercise 4: Testing

Write comprehensive tests for the patterns:

1. Test repository methods with an in-memory database
2. Test service business logic with mocked repositories
3. Test API endpoints with mocked services
4. Achieve >90% code coverage

---

**Navigation Footer:**

[Back to Index](../README.md) | [Next: Event-Driven and CQRS →](./02-event-driven-cqrs.md)

---

*Created: 2026 | Backend with Python*
