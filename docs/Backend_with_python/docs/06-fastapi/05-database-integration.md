# Database Integration

> SQLAlchemy async with FastAPI

**Level:** Advanced | **Time:** 4h

[Back to Index](../README.md) | [Previous: Dependencies](./04-dependency-injection.md)

---

## Table of Contents

1. [SQLAlchemy Setup](#1-sqlalchemy-setup)
2. [Session Management](#2-session-management)
3. [Database Dependency](#3-database-dependency)
4. [Model Definition](#4-model-definition)
5. [CRUD Operations](#5-crud-operations)
6. [Repository Pattern](#6-repository-pattern)
7. [Service Layer](#7-service-layer)
8. [Connection Pooling](#8-connection-pooling)
9. [Database Migrations](#9-database-migrations)
10. [Exercises](#10-exercises)

---

## 1. SQLAlchemy Setup

### Installation

```bash
pip install sqlalchemy[asyncio]
pip install asyncpg          # PostgreSQL async driver
pip install aiosqlite         # SQLite async driver
```

### Async Engine

```python
from sqlalchemy.ext.asyncio import create_async_engine, AsyncEngine

# PostgreSQL
DATABASE_URL = "postgresql+asyncpg://user:password@localhost:5432/dbname"

# SQLite
DATABASE_URL = "sqlite+aiosqlite:///./app.db"

engine = create_async_engine(
    DATABASE_URL,
    echo=True,               # Log SQL queries
    pool_size=20,            # Connection pool size
    max_overflow=10,         # Extra connections beyond pool_size
    pool_timeout=30,         # Seconds to wait for connection
    pool_recycle=1800,       # Recycle connections after 30 minutes
    pool_pre_ping=True       # Verify connections before use
)
```

### Engine Configuration Options

```python
engine = create_async_engine(
    DATABASE_URL,
    echo=True,
    echo_pool=True,          # Log pool checkouts/checkins
    pool_size=20,
    max_overflow=10,
    pool_timeout=30,
    pool_recycle=1800,
    pool_pre_ping=True,

    # SSL for production
    connect_args={
        "ssl": "require",    # PostgreSQL SSL mode
    }
)
```

### Sync to Async URL Mapping

| Sync Driver | Async Driver | URL Scheme |
|-------------|--------------|------------|
| psycopg2 | asyncpg | postgresql+asyncpg |
| psycopg2 | psycopg (async) | postgresql+psycopg |
| sqlite3 | aiosqlite | sqlite+aiosqlite |
| pymysql | aiomysql | mysql+aiomysql |
| cx_oracle | oracledb | oracle+oracledb |

---

## 2. Session Management

### Async Session Maker

```python
from sqlalchemy.ext.asyncio import (
    create_async_engine,
    async_sessionmaker,
    AsyncSession
)

engine = create_async_engine("sqlite+aiosqlite:///./app.db")

async_session = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,   # Don't expire objects after commit
    autoflush=False           # Don't auto-flush before queries
)
```

### Using Sessions

```python
# Context manager pattern
async with async_session() as session:
    result = await session.execute(select(User))
    users = result.scalars().all()

# Manual session management
session = async_session()
try:
    result = await session.execute(select(User))
    users = result.scalars().all()
    await session.commit()
except Exception:
    await session.rollback()
    raise
finally:
    await session.close()
```

### Session with Transactions

```python
async def create_user_with_posts(user_data, posts_data):
    async with async_session() as session:
        async with session.begin():
            user = User(**user_data)
            session.add(user)

            for post_data in posts_data:
                post = Post(**post_data, user=user)
                session.add(post)

        # Transaction committed automatically when exiting session.begin()
        return user
```

### Session Lifecycle

```python
# 1. Create session
async with async_session() as session:
    # 2. Begin transaction (automatic with session.begin())
    async with session.begin():
        # 3. Execute queries
        user = User(name="John", email="john@example.com")
        session.add(user)

        result = await session.execute(select(User))
        users = result.scalars().all()

        # 4. Modify data
        users[0].name = "Jane"

    # 5. Transaction committed here

# 6. Session closed here
```

---

## 3. Database Dependency

### Basic get_db Dependency

```python
from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker


async def get_db():
    async with async_session() as session:
        try:
            yield session
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


@app.get("/users")
async def get_users(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User))
    users = result.scalars().all()
    return users
```

### Dependency with Transaction Management

```python
async def get_db_with_commit():
    async with async_session() as session:
        async with session.begin():
            yield session
        # Auto-commits when exiting session.begin()


async def get_db_read_only():
    async with async_session() as session:
        yield session
        # No commit - read-only
```

### Dependency with Connection

```python
async def get_connection():
    async with engine.connect() as conn:
        yield conn


@app.get("/users/raw")
async def get_users_raw(conn = Depends(get_connection)):
    result = await conn.execute(text("SELECT * FROM users"))
    return result.fetchall()
```

### Dependency with Multiple Databases

```python
# Primary database
primary_engine = create_async_engine(PRIMARY_DATABASE_URL)
primary_session = async_sessionmaker(primary_engine, class_=AsyncSession)

# Analytics database
analytics_engine = create_async_engine(ANALYTICS_DATABASE_URL)
analytics_session = async_sessionmaker(analytics_engine, class_=AsyncSession)


async def get_primary_db():
    async with primary_session() as session:
        yield session


async def get_analytics_db():
    async with analytics_session() as session:
        yield session


@app.get("/users")
async def get_users(db: AsyncSession = Depends(get_primary_db)):
    result = await db.execute(select(User))
    return result.scalars().all()


@app.get("/analytics/summary")
async def get_analytics(db: AsyncSession = Depends(get_analytics_db)):
    result = await db.execute(text("SELECT COUNT(*) FROM events"))
    return result.scalar()
```

---

## 4. Model Definition

### Base Model

```python
from sqlalchemy import Column, Integer, String, DateTime, Boolean, ForeignKey
from sqlalchemy.orm import DeclarativeBase, relationship
from datetime import datetime


class Base(DeclarativeBase):
    pass
```

### Basic Model

```python
from sqlalchemy import func


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, nullable=False, index=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
```

### Relationships

```python
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True)
    name = Column(String(100))
    email = Column(String(255), unique=True)

    # One-to-many: User has many Posts
    posts = relationship("Post", back_populates="user", cascade="all, delete-orphan")

    # One-to-many: User has many Orders
    orders = relationship("Order", back_populates="user")


class Post(Base):
    __tablename__ = "posts"

    id = Column(Integer, primary_key=True)
    title = Column(String(200))
    content = Column(Text)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    # Many-to-one: Post belongs to User
    user = relationship("User", back_populates="posts")

    # Many-to-many: Posts have Tags
    tags = relationship("Tag", secondary="post_tags", back_populates="posts")


class Tag(Base):
    __tablename__ = "tags"

    id = Column(Integer, primary_key=True)
    name = Column(String(50), unique=True)

    # Many-to-many: Tags belong to Posts
    posts = relationship("Post", secondary="post_tags", back_populates="tags")


# Association table for many-to-many
post_tags = Table(
    "post_tags",
    Base.metadata,
    Column("post_id", Integer, ForeignKey("posts.id"), primary_key=True),
    Column("tag_id", Integer, ForeignKey("tags.id"), primary_key=True),
)
```

### Model with Relationships

```python
class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    total_amount = Column(Numeric(10, 2))
    status = Column(String(20), default="pending")
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="orders")
    items = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")


class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(Integer, primary_key=True)
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    quantity = Column(Integer, nullable=False)
    unit_price = Column(Numeric(10, 2), nullable=False)

    order = relationship("Order", back_populates="items")
    product = relationship("Product")
```

### Table Arguments

```python
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True)
    name = Column(String(100))
    email = Column(String(255), unique=True)

    __table_args__ = (
        Index("idx_user_name", "name"),
        Index("idx_user_email", "email"),
        {"comment": "User accounts table"},
    )
```

---

## 5. CRUD Operations

### Create

```python
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession


async def create_user(db: AsyncSession, name: str, email: str):
    user = User(name=name, email=email)
    db.add(user)
    await db.commit()
    await db.refresh(user)  # Refresh to get generated fields
    return user


# Bulk create
async def create_users(db: AsyncSession, users_data: list[dict]):
    users = [User(**data) for data in users_data]
    db.add_all(users)
    await db.commit()
    for user in users:
        await db.refresh(user)
    return users
```

### Read

```python
# Get by ID
async def get_user_by_id(db: AsyncSession, user_id: int):
    result = await db.execute(select(User).where(User.id == user_id))
    return result.scalar_one_or_none()


# Get by email
async def get_user_by_email(db: AsyncSession, email: str):
    result = await db.execute(select(User).where(User.email == email))
    return result.scalar_one_or_none()


# Get all users
async def get_all_users(db: AsyncSession, skip: int = 0, limit: int = 100):
    result = await db.execute(select(User).offset(skip).limit(limit))
    return result.scalars().all()


# Get users with filter
async def get_active_users(db: AsyncSession):
    result = await db.execute(select(User).where(User.is_active == True))
    return result.scalars().all()


# Get with ordering
async def get_users_ordered(db: AsyncSession, order_by: str = "name"):
    if order_by == "name":
        query = select(User).order_by(User.name)
    elif order_by == "email":
        query = select(User).order_by(User.email)
    else:
        query = select(User).order_by(User.id)

    result = await db.execute(query)
    return result.scalars().all()


# Get with pagination
async def get_users_paginated(db: AsyncSession, page: int = 1, per_page: int = 10):
    offset = (page - 1) * per_page
    result = await db.execute(
        select(User).offset(offset).limit(per_page)
    )
    return result.scalars().all()
```

### Update

```python
# Update by ID
async def update_user(db: AsyncSession, user_id: int, user_data: dict):
    user = await get_user_by_id(db, user_id)
    if not user:
        return None

    for key, value in user_data.items():
        setattr(user, key, value)

    await db.commit()
    await db.refresh(user)
    return user


# Bulk update
async def update_users_active_status(db: AsyncSession, user_ids: list[int], is_active: bool):
    await db.execute(
        update(User).where(User.id.in_(user_ids)).values(is_active=is_active)
    )
    await db.commit()
```

### Delete

```python
# Delete by ID
async def delete_user(db: AsyncSession, user_id: int):
    user = await get_user_by_id(db, user_id)
    if not user:
        return False

    await db.delete(user)
    await db.commit()
    return True


# Soft delete
async def soft_delete_user(db: AsyncSession, user_id: int):
    user = await get_user_by_id(db, user_id)
    if not user:
        return False

    user.is_deleted = True
    user.deleted_at = datetime.utcnow()
    await db.commit()
    return True


# Bulk delete
async def delete_inactive_users(db: AsyncSession):
    await db.execute(
        delete(User).where(User.is_active == False)
    )
    await db.commit()
```

---

## 6. Repository Pattern

### Base Repository

```python
from typing import TypeVar, Generic, Type, Optional, List
from sqlalchemy import select, update, delete
from sqlalchemy.ext.asyncio import AsyncSession

ModelType = TypeVar("ModelType", bound=Base)


class BaseRepository(Generic[ModelType]):
    def __init__(self, model: Type[ModelType], db: AsyncSession):
        self.model = model
        self.db = db

    async def get_by_id(self, id: int) -> Optional[ModelType]:
        result = await self.db.execute(
            select(self.model).where(self.model.id == id)
        )
        return result.scalar_one_or_none()

    async def get_all(self, skip: int = 0, limit: int = 100) -> List[ModelType]:
        result = await self.db.execute(
            select(self.model).offset(skip).limit(limit)
        )
        return result.scalars().all()

    async def create(self, obj_in: dict) -> ModelType:
        db_obj = self.model(**obj_in)
        self.db.add(db_obj)
        await self.db.commit()
        await self.db.refresh(db_obj)
        return db_obj

    async def update(self, id: int, obj_in: dict) -> Optional[ModelType]:
        db_obj = await self.get_by_id(id)
        if not db_obj:
            return None

        for key, value in obj_in.items():
            setattr(db_obj, key, value)

        await self.db.commit()
        await self.db.refresh(db_obj)
        return db_obj

    async def delete(self, id: int) -> bool:
        db_obj = await self.get_by_id(id)
        if not db_obj:
            return False

        await self.db.delete(db_obj)
        await self.db.commit()
        return True

    async def count(self) -> int:
        result = await self.db.execute(select(func.count(self.model.id)))
        return result.scalar()
```

### Specific Repository

```python
from sqlalchemy import and_, or_


class UserRepository(BaseRepository[User]):
    def __init__(self, db: AsyncSession):
        super().__init__(User, db)

    async def get_by_email(self, email: str) -> Optional[User]:
        result = await self.db.execute(
            select(User).where(User.email == email)
        )
        return result.scalar_one_or_none()

    async def get_active_users(self) -> List[User]:
        result = await self.db.execute(
            select(User).where(User.is_active == True)
        )
        return result.scalars().all()

    async def search_users(self, query: str) -> List[User]:
        result = await self.db.execute(
            select(User).where(
                or_(
                    User.name.ilike(f"%{query}%"),
                    User.email.ilike(f"%{query}%")
                )
            )
        )
        return result.scalars().all()

    async def get_users_with_posts(self, limit: int = 10) -> List[User]:
        result = await self.db.execute(
            select(User).options(selectinload(User.posts)).limit(limit)
        )
        return result.scalars().all()


class PostRepository(BaseRepository[Post]):
    def __init__(self, db: AsyncSession):
        super().__init__(Post, db)

    async def get_by_user_id(self, user_id: int) -> List[Post]:
        result = await self.db.execute(
            select(Post).where(Post.user_id == user_id)
        )
        return result.scalars().all()

    async def get_with_tags(self, post_id: int) -> Optional[Post]:
        result = await self.db.execute(
            select(Post).where(Post.id == post_id).options(
                selectinload(Post.tags)
            )
        )
        return result.scalar_one_or_none()
```

### Using Repositories

```python
from fastapi import Depends


def get_user_repository(db: AsyncSession = Depends(get_db)):
    return UserRepository(db)


def get_post_repository(db: AsyncSession = Depends(get_db)):
    return PostRepository(db)


@app.post("/users", response_model=UserResponse, status_code=201)
async def create_user(
    user_data: CreateUserRequest,
    user_repo: UserRepository = Depends(get_user_repository)
):
    existing = await user_repo.get_by_email(user_data.email)
    if existing:
        raise HTTPException(status_code=409, detail="Email already registered")
    return await user_repo.create(user_data.model_dump())


@app.get("/users/{user_id}", response_model=UserResponse)
async def get_user(
    user_id: int,
    user_repo: UserRepository = Depends(get_user_repository)
):
    user = await user_repo.get_by_id(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user
```

---

## 7. Service Layer

### Base Service

```python
from typing import TypeVar, Generic, Optional, List
from pydantic import BaseModel

SchemaType = TypeVar("SchemaType", bound=BaseModel)
RepositoryType = TypeVar("RepositoryType")


class BaseService(Generic[RepositoryType, SchemaType]):
    def __init__(self, repository: RepositoryType):
        self.repository = repository

    async def get_by_id(self, id: int) -> Optional[SchemaType]:
        return await self.repository.get_by_id(id)

    async def get_all(self, skip: int = 0, limit: int = 100) -> List[SchemaType]:
        return await self.repository.get_all(skip, limit)

    async def create(self, data: dict) -> SchemaType:
        return await self.repository.create(data)

    async def update(self, id: int, data: dict) -> Optional[SchemaType]:
        return await self.repository.update(id, data)

    async def delete(self, id: int) -> bool:
        return await self.repository.delete(id)
```

### User Service

```python
from passlib.context import CryptContext
from datetime import datetime


pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


class UserService(BaseService[UserRepository, UserResponse]):
    def __init__(self, repository: UserRepository):
        super().__init__(repository)

    async def create_user(self, user_data: CreateUserRequest) -> UserResponse:
        existing = await self.repository.get_by_email(user_data.email)
        if existing:
            raise ValueError("Email already registered")

        user_dict = user_data.model_dump()
        user_dict["password_hash"] = pwd_context.hash(user_data.password)
        del user_dict["password"]

        user = await self.repository.create(user_dict)
        return UserResponse.model_validate(user)

    async def authenticate(self, email: str, password: str) -> Optional[UserResponse]:
        user = await self.repository.get_by_email(email)
        if not user:
            return None

        if not pwd_context.verify(password, user.password_hash):
            return None

        return UserResponse.model_validate(user)

    async def update_profile(self, user_id: int, data: UpdateUserRequest) -> Optional[UserResponse]:
        user = await self.repository.update(user_id, data.model_dump(exclude_unset=True))
        if not user:
            return None
        return UserResponse.model_validate(user)

    async def deactivate_user(self, user_id: int) -> bool:
        return await self.repository.update(user_id, {"is_active": False}) is not None
```

### Using Services

```python
def get_user_service(db: AsyncSession = Depends(get_db)):
    repository = UserRepository(db)
    return UserService(repository)


@app.post("/users", response_model=UserResponse, status_code=201)
async def create_user(
    user_data: CreateUserRequest,
    user_service: UserService = Depends(get_user_service)
):
    try:
        return await user_service.create_user(user_data)
    except ValueError as e:
        raise HTTPException(status_code=409, detail=str(e))


@app.post("/auth/login")
async def login(
    credentials: LoginRequest,
    user_service: UserService = Depends(get_user_service)
):
    user = await user_service.authenticate(credentials.email, credentials.password)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_access_token(data={"sub": str(user.id)})
    return {"access_token": token, "token_type": "bearer"}
```

---

## 8. Connection Pooling

### Pool Configuration

```python
engine = create_async_engine(
    DATABASE_URL,
    pool_size=20,            # Maximum persistent connections
    max_overflow=10,         # Additional connections beyond pool_size
    pool_timeout=30,         # Seconds to wait for a connection
    pool_recycle=1800,       # Recycle connections after 30 minutes
    pool_pre_ping=True,      # Verify connections before use
    pool_use_lifo=True,      # Last-in-first-out for connections
)
```

### Pool Monitoring

```python
from sqlalchemy import event


@event.listens_for(engine.sync_engine, "checkout")
def ping_connection(dbapi_connection, connection_record, connection_proxy):
    """Verify connection is alive."""
    pass


@app.get("/health/db")
async def db_health_check():
    try:
        async with engine.connect() as conn:
            result = await conn.execute(text("SELECT 1"))
            return {"status": "healthy", "database": "connected"}
    except Exception as e:
        return {"status": "unhealthy", "database": str(e)}


@app.get("/health/pool")
async def pool_status():
    pool = engine.pool
    return {
        "pool_size": pool.size(),
        "checked_in": pool.checkedin(),
        "checked_out": pool.checkedout(),
        "overflow": pool.overflow()
    }
```

### Connection Pool Best Practices

```python
# Production settings
engine = create_async_engine(
    DATABASE_URL,
    pool_size=20,              # 20 base connections
    max_overflow=30,           # Up to 50 total connections
    pool_timeout=30,
    pool_recycle=1800,         # Recycle every 30 min
    pool_pre_ping=True,        # Detect stale connections
    pool_use_lifo=True,        # Reuse connections faster
    connect_args={
        "server_settings": {
            "application_name": "fastapi_app",
            "statement_timeout": "30000",  # 30s query timeout
        }
    }
)

# For read replicas
read_replica_engine = create_async_engine(
    READ_REPLICA_URL,
    pool_size=30,
    max_overflow=20,
    pool_pre_ping=True
)
```

---

## 9. Database Migrations

### Alembic Setup

```bash
pip install alembic
alembic init alembic
```

### Alembic Configuration

```ini
# alembic.ini
[alembic]
script_location = alembic
sqlalchemy.url = sqlite+aiosqlite:///./app.db

[loggers]
keys = root,sqlalchemy,alembic

[handlers]
keys = console

[formatters]
keys = generic
```

### env.py Configuration

```python
# alembic/env.py
import asyncio
from logging.config import fileConfig

from sqlalchemy import pool
from sqlalchemy.ext.asyncio import async_engine_from_config

from alembic import context

config = context.config
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

target_metadata = Base.metadata


def run_migrations_offline() -> None:
    url = config.get_main_option("sqlalchemy.url")
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )

    with context.begin_transaction():
        context.run_migrations()


def do_run_migrations(connection):
    context.configure(connection=connection, target_metadata=target_metadata)

    with context.begin_transaction():
        context.run_migrations()


async def run_async_migrations():
    connectable = async_engine_from_config(
        config.get_section(config.config_ini_section, {}),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    async with connectable.connect() as connection:
        await connection.run_sync(do_run_migrations)

    await connectable.dispose()


def run_migrations_online() -> None:
    asyncio.run(run_async_migrations())


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
```

### Creating Migrations

```bash
# Auto-generate migration from model changes
alembic revision --autogenerate -m "add users table"

# Create empty migration
alembic revision -m "add index on users email"

# Apply migrations
alembic upgrade head

# Rollback one migration
alembic downgrade -1

# Rollback to specific revision
alembic downgrade <revision_id>

# Show current revision
alembic current

# Show migration history
alembic history
```

### Migration Script Example

```python
# alembic/versions/xxxx_add_users_table.py
"""add users table

Revision ID: abc123
Revises:
Create Date: 2024-01-15 10:00:00.000000
"""
from alembic import op
import sqlalchemy as sa

revision = "abc123"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "users",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("name", sa.String(100), nullable=False),
        sa.Column("email", sa.String(255), unique=True, nullable=False),
        sa.Column("is_active", sa.Boolean(), default=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_index("ix_users_email", "users", ["email"])


def downgrade() -> None:
    op.drop_index("ix_users_email")
    op.drop_table("users")
```

### Migration Best Practices

```python
# Always include downgrade
def upgrade() -> None:
    op.add_column("users", sa.Column("age", sa.Integer(), nullable=True))


def downgrade() -> None:
    op.drop_column("users", "age")


# Use batch operations for SQLite
def upgrade() -> None:
    with op.batch_alter_table("users") as batch_op:
        batch_op.add_column(sa.Column("age", sa.Integer()))
        batch_op.create_index("ix_users_age", ["age"])


def downgrade() -> None:
    with op.batch_alter_table("users") as batch_op:
        batch_op.drop_index("ix_users_age")
        batch_op.drop_column("age")
```

---

## 10. Exercises

### Exercise 1: Blog Database

Design and implement a blog database:

- Users table (name, email, password_hash, is_active)
- Posts table (title, content, user_id, status)
- Comments table (content, user_id, post_id, parent_id)
- Tags table (name)
- Post-Tags association table
- Create all relationships
- Write CRUD operations for each table
- Implement pagination queries

### Exercise 2: Repository Pattern

Build a complete repository layer:

- BaseRepository with all common operations
- UserRepository with search and filtering
- PostRepository with author loading
- CommentRepository with nested replies
- Proper type hints throughout

### Exercise 3: Service Layer

Implement a service layer:

- UserService with registration and authentication
- PostService with create, update, delete
- CommentService with nested comments
- Proper error handling
- Transaction management

### Exercise 4: Connection Pooling

Configure connection pooling:

- Set up pool with appropriate sizes
- Add health check endpoint
- Monitor pool status
- Handle connection errors gracefully
- Test with concurrent requests

### Exercise 5: Database Migrations

Create a migration workflow:

- Initial migration with all tables
- Add a new table (notifications)
- Add columns to existing table
- Create indexes
- Test upgrade and downgrade

---

## Summary

In this lesson you learned:

- SQLAlchemy async engine provides non-blocking database access
- Async sessions handle transactions and connection management
- FastAPI dependencies provide database sessions to endpoints
- Model definitions use Column, relationship, and ForeignKey
- CRUD operations use select, add, commit, refresh, delete
- Repository pattern encapsulates database queries
- Service layer contains business logic
- Connection pooling manages database connections efficiently
- Alembic provides database migration management

**Next:** [Security and Authentication](./06-security-auth.md) → Implement JWT auth and security

---

*Last updated: June 2026*
