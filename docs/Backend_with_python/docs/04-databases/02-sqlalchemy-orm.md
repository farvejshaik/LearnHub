# SQLAlchemy ORM

> Master Python's most popular SQL toolkit and ORM for database interactions.

**Level:** Intermediate | **Time:** 3h | **Prerequisites:** SQL Fundamentals

[Back to Index](../README.md) | [Previous: SQL Fundamentals](./01-sql-fundamentals.md) | [Next: Alembic Migrations](./03-alembic-migrations.md)

---

## Prerequisites

Before diving into SQLAlchemy ORM, you should:

- Have a solid understanding of SQL fundamentals
- Be comfortable with Python classes and decorators
- Understand database relationships (one-to-one, one-to-many, many-to-many)

## Learning Outcomes

By the end of this module, you will be able to:

- Set up SQLAlchemy engines and session management
- Define models using the declarative base pattern
- Implement all types of relationships (One-to-One, One-to-Many, Many-to-Many)
- Perform CRUD operations using the ORM
- Write advanced filtering, aggregations, and raw SQL queries
- Use async SQLAlchemy with FastAPI
- Configure connection pooling for production applications

---

## Installation

```bash
pip install sqlalchemy
pip install psycopg2-binary  # PostgreSQL adapter
pip install asyncpg          # async PostgreSQL adapter (for async)
```

---

## Engine and Connection

The engine is the starting point — it manages connections to the database.

```python
from sqlalchemy import create_engine

# Synchronous engine
engine = create_engine(
    "postgresql://user:password@localhost:5432/myapp",
    echo=True,                # Log SQL queries
    pool_size=5,              # Connection pool size
    max_overflow=10,          # Extra connections beyond pool_size
    pool_timeout=30,          # Seconds to wait for a connection
    pool_recycle=1800,        # Recycle connections after 30 min
)

# Test connection
with engine.connect() as conn:
    result = conn.execute(text("SELECT 1"))
    print(result.scalar())  # 1
```

---

## Session Management

Sessions are the primary interface for querying and persisting objects.

```python
from sqlalchemy.orm import sessionmaker, Session

# Create session factory
SessionLocal = sessionmaker(
    bind=engine,
    autocommit=False,
    autoflush=False,
    expire_on_commit=False,
)

# Get a session
db = SessionLocal()

try:
    users = db.query(User).all()
    print(users)
finally:
    db.close()
```

### Dependency Injection Pattern (FastAPI)

```python
from fastapi import Depends

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# In FastAPI routes
@app.get("/users")
def list_users(db: Session = Depends(get_db)):
    return db.query(User).all()
```

---

## Declarative Base and Model Definition

```python
from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, ForeignKey, JSON
from sqlalchemy.orm import declarative_base, relationship
from datetime import datetime

Base = declarative_base()

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, nullable=False, index=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    full_name = Column(String(100))
    bio = Column(Text)
    is_active = Column(Boolean, default=True)
    role = Column(String(20), default="user")
    profile_data = Column(JSON, default=dict)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    posts = relationship("Post", back_populates="author", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<User(id={self.id}, username='{self.username}')>"
```

---

## Column Types

SQLAlchemy maps Python types to SQL types:

| SQLAlchemy Type | SQL Type | Python Type |
|-----------------|----------|-------------|
| `Integer` | INTEGER | `int` |
| `BigInteger` | BIGINT | `int` |
| `SmallInteger` | SMALLINT | `int` |
| `String(n)` | VARCHAR(n) | `str` |
| `Text` | TEXT | `str` |
| `Boolean` | BOOLEAN | `bool` |
| `Date` | DATE | `datetime.date` |
| `Time` | TIME | `datetime.time` |
| `DateTime` | TIMESTAMP | `datetime.datetime` |
| `Float` | FLOAT | `float` |
| `Numeric(p,s)` | NUMERIC | `decimal.Decimal` |
| `JSON` | JSON/JSONB | `dict` |
| `ARRAY` | ARRAY | `list` |
| `UUID` | UUID | `uuid.UUID` |
| `Enum` | ENUM | `str` |

---

## Relationships

### One-to-Many

```python
class Post(Base):
    __tablename__ = "posts"

    id = Column(Integer, primary_key=True)
    title = Column(String(255), nullable=False)
    content = Column(Text, nullable=False)
    author_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    # Many-to-one: post has one author
    author = relationship("User", back_populates="posts")

    # One-to-many: post has many comments
    comments = relationship("Comment", back_populates="post", cascade="all, delete-orphan")
    tags = relationship("Tag", secondary=post_tags, back_populates="posts")
```

### One-to-One

```python
class UserProfile(Base):
    __tablename__ = "user_profiles"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    avatar_url = Column(String(500))
    website = Column(String(255))

    # One-to-one
    user = relationship("User", back_populates="profile")
```

```python
# In User model
profile = relationship("UserProfile", back_populates="user", uselist=False)
```

### Many-to-Many

```python
from sqlalchemy import Table, Column, Integer, ForeignKey

# Junction table
post_tags = Table(
    "post_tags",
    Base.metadata,
    Column("post_id", Integer, ForeignKey("posts.id"), primary_key=True),
    Column("tag_id", Integer, ForeignKey("tags.id"), primary_key=True),
)

class Tag(Base):
    __tablename__ = "tags"

    id = Column(Integer, primary_key=True)
    name = Column(String(50), unique=True, nullable=False)

    # Many-to-many
    posts = relationship("Post", secondary=post_tags, back_populates="tags")
```

---

## Relationship Options

```python
# lazy loading (default) - loads on access
posts = relationship("Post", lazy="select")

# eager loading - loads with parent
posts = relationship("Post", lazy="joined")       # JOIN query
posts = relationship("Post", lazy="subquery")     # Subquery

# dynamic - returns a query, not a list
posts = relationship("Post", lazy="dynamic")

# backref - shorthand for bidirectional
posts = relationship("Post", backref="author")
# Equivalent to: back_populates="author" in both models

# cascade options
posts = relationship(
    "Post",
    back_populates="author",
    cascade="all, delete-orphan",  # Delete children when parent is deleted
    passive_deletes=True,          # Let DB handle deletes
)
```

---

## CRUD Operations

```python
# CREATE
new_user = User(username="johndoe", email="john@example.com", password_hash="hashed")
db.add(new_user)
db.commit()
db.refresh(new_user)  # Refresh to get generated fields
print(new_user.id)

# CREATE multiple
users = [
    User(username="user1", email="user1@test.com", password_hash="h1"),
    User(username="user2", email="user2@test.com", password_hash="h2"),
]
db.add_all(users)
db.commit()

# READ
user = db.query(User).filter(User.username == "johndoe").first()
user = db.query(User).get(1)  # By primary key
users = db.query(User).filter(User.is_active == True).all()
users = db.query(User).order_by(User.created_at.desc()).limit(10).offset(20).all()

# UPDATE
user.email = "newemail@example.com"
db.commit()

# Or bulk update
db.query(User).filter(User.role == "user").update({"role": "subscriber"})
db.commit()

# DELETE
db.delete(user)
db.commit()
```

---

## Advanced Filtering

```python
from sqlalchemy import or_, and_, not_, func, text

# Complex WHERE
users = db.query(User).filter(
    or_(
        User.role == "admin",
        and_(User.is_active == True, User.created_at > "2026-01-01")
    )
).all()

# LIKE
posts = db.query(Post).filter(Post.title.ilike("%python%")).all()

# IN
posts = db.query(Post).filter(Post.author_id.in_([1, 2, 3])).all()

# IS NULL
users = db.query(User).filter(User.bio.is_(None)).all()

# Aggregations
from sqlalchemy import func

total_users = db.query(func.count(User.id)).scalar()
avg_rating = db.query(func.avg(Post.rating)).scalar()
total_views = db.query(func.sum(Post.view_count)).scalar()

# GROUP BY
results = (
    db.query(User.role, func.count(User.id))
    .group_by(User.role)
    .all()
)

# HAVING
results = (
    db.query(Post.author_id, func.count(Post.id).label("post_count"))
    .group_by(Post.author_id)
    .having(func.count(Post.id) > 5)
    .all()
)
```

---

## Raw SQL Execution

```python
from sqlalchemy import text

# Execute raw SQL
result = db.execute(text("SELECT * FROM users WHERE id = :id"), {"id": 1})
user = result.mappings().first()
print(dict(user))

# Call stored procedure
result = db.execute(text("CALL update_user_stats(:user_id)"), {"user_id": 1})
```

---

## Async SQLAlchemy

```bash
pip install sqlalchemy[asyncio] asyncpg
```

```python
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase

# Async engine
async_engine = create_async_engine(
    "postgresql+asyncpg://user:password@localhost:5432/myapp",
    echo=True,
    pool_size=5,
)

# Async session factory
AsyncSessionLocal = async_sessionmaker(
    bind=async_engine,
    class_=AsyncSession,
    expire_on_commit=False,
)

class Base(DeclarativeBase):
    pass

# Async dependency
async def get_async_db():
    async with AsyncSessionLocal() as session:
        yield session

# Async queries
@app.get("/users")
async def list_users(db: AsyncSession = Depends(get_async_db)):
    from sqlalchemy import select
    result = await db.execute(select(User))
    return result.scalars().all()

@app.post("/users")
async def create_user(user_data: UserCreate, db: AsyncSession = Depends(get_async_db)):
    new_user = User(**user_data.model_dump())
    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)
    return new_user
```

---

## Connection Pooling

```python
engine = create_engine(
    "postgresql://user:pass@localhost/myapp",
    pool_size=5,        # Persistent connections
    max_overflow=10,    # Temporary connections
    pool_timeout=30,    # Wait time for connection
    pool_recycle=1800,  # Recycle after 30 min
    pool_pre_ping=True, # Test connections before use
)

# Check pool status
pool = engine.pool
print(f"Pool size: {pool.size()}")
print(f"Checked in: {pool.checkedin()}")
print(f"Checked out: {pool.checkedout()}")
```

---

## Exercises

### Exercise 1: SQLAlchemy CRUD

```python
# Create a complete CRUD API for a "Products" resource:
# - Create product
# - Get all products (with pagination)
# - Get single product by ID
# - Update product
# - Delete product
# - Search products by name
# - Filter products by price range
# - Get products by category
```

### Exercise 2: Relationships

```python
# Design and implement models for a blog with:
# - Users and their profiles (One-to-One)
# - Users and posts (One-to-Many)
# - Posts and tags (Many-to-Many)
# - Posts and comments with nested replies
```

---

## Interview Questions

1. **What is the N+1 problem and how do you solve it?**
   - Loading N related objects requires N+1 queries
   - Solve with eager loading (joinedload, selectinload)

2. **What is the difference between lazy and eager loading?**
   - Lazy: loads related data when accessed
   - Eager: loads related data with the parent query

3. **When would you use raw SQL instead of an ORM?**
   - Complex queries that are hard to express in ORM
   - Performance-critical queries
   - Database-specific features

4. **Explain connection pooling and why it matters.**
   - Reuses database connections instead of creating new ones
   - Reduces overhead and improves performance
   - Configurable pool size and overflow

---

## SQLAlchemy Quick Reference

```python
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker, Session
from sqlalchemy.orm import declarative_base, relationship
from sqlalchemy import Column, Integer, String, ForeignKey, func

# Setup
engine = create_engine("postgresql://...")
SessionLocal = sessionmaker(bind=engine)
Base = declarative_base()

# Model
class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True)
    name = Column(String(100))

# Query
db = SessionLocal()
users = db.query(User).filter(User.name == "John").all()
count = db.query(func.count(User.id)).scalar()

# Async
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
async_engine = create_async_engine("postgresql+asyncpg://...")
```

---

[Back to Index](../README.md) | [Previous: SQL Fundamentals](./01-sql-fundamentals.md) | [Next: Alembic Migrations](./03-alembic-migrations.md)
