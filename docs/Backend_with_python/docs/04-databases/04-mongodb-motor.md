# MongoDB with Motor (Async)

> Async MongoDB operations for FastAPI

**Level:** Intermediate | **Time:** 3h

[Back to Index](../README.md) | [Previous: Alembic](./03-alembic-migrations.md)

---

## Table of Contents

1. [MongoDB Concepts](#1-mongodb-concepts)
2. [Motor Async Driver Setup](#2-motor-async-driver-setup)
3. [CRUD Operations](#3-crud-operations)
4. [Query Operators](#4-query-operators)
5. [Aggregation Pipeline](#5-aggregation-pipeline)
6. [Indexes](#6-indexes)
7. [Change Streams](#7-change-streams)
8. [Pydantic Models for MongoDB](#8-pydantic-models-for-mongodb)
9. [Mongoose vs SQLAlchemy Comparison](#9-mongoose-vs-sqlalchemy-comparison)
10. [Database Design Patterns](#10-database-design-patterns)
11. [Mini-Project: Blog Database Schema](#11-mini-project-blog-database-schema)
12. [Exercises](#12-exercises)

---

## 1. MongoDB Concepts

### Document Model

MongoDB stores data as **documents** — flexible, JSON-like structures called BSON (Binary JSON).

| MongoDB Term | SQL Equivalent | Description |
|-------------|---------------|-------------|
| Database | Database | Container for collections |
| Collection | Table | Group of related documents |
| Document | Row | A single record (JSON/BSON) |
| Field | Column | A key-value pair in a document |
| `_id` | Primary Key | Unique identifier (auto-generated ObjectId) |
| Embedded Document | JOIN (denormalized) | Nested document within a document |
| Array | ARRAY type | Ordered list of values |

### BSON vs JSON

```
JSON:
- Text-based format
- Supports: string, number, boolean, null, array, object
- No date type (dates stored as strings)
- No binary data

BSON (Binary JSON):
- Binary-encoded format
- Adds: Date, ObjectId, Binary, Int32, Int64, Decimal128
- More compact for some data types
- Supports field ordering
- Enables efficient database queries
```

### Document Structure Example

```json
{
    "_id": ObjectId("507f1f77bcf86cd799439011"),
    "username": "johndoe",
    "email": "john@example.com",
    "full_name": "John Doe",
    "profile": {
        "bio": "Full-stack developer",
        "avatar_url": "https://example.com/avatar.jpg",
        "social": {
            "twitter": "@johndoe",
            "github": "johndoe"
        }
    },
    "tags": ["python", "backend", "mongodb"],
    "posts_count": 42,
    "is_active": true,
    "created_at": ISODate("2026-01-15T10:30:00Z"),
    "updated_at": ISODate("2026-06-15T14:20:00Z")
}
```

### Referenced vs Embedded Documents

```python
# EMBEDDED (denormalized) — data nested inside parent
# Good for: one-to-few, data accessed together
{
    "_id": ObjectId("..."),
    "title": "My Post",
    "author": {
        "username": "johndoe",
        "email": "john@example.com"
    }
}

# REFERENCED (normalized) — data stored separately, linked by ID
# Good for: one-to-many, many-to-many, large sub-documents
{
    "_id": ObjectId("..."),
    "title": "My Post",
    "author_id": ObjectId("507f1f77bcf86cd799439011")
}
```

---

## 2. Motor Async Driver Setup

### Installation

```bash
pip install motor pymongo pydantic
```

- **motor**: Async MongoDB driver for Python
- **pymongo**: MongoDB driver (motor depends on it)
- **pydantic**: Data validation for document models

### Client Configuration

```python
import motor.motor_asyncio
from motor.motor_asyncio import AsyncIOMotorClient

# Local MongoDB
client = AsyncIOMotorClient("mongodb://localhost:27017")

# With authentication
client = AsyncIOMotorClient(
    "mongodb://admin:password@localhost:27017/myapp?authSource=admin"
)

# MongoDB Atlas (cloud)
client = AsyncIOMotorClient(
    "mongodb+srv://user:password@cluster0.xxxxx.mongodb.net/myapp?retryWrites=true&w=majority"
)

# With connection pool settings
client = AsyncIOMotorClient(
    "mongodb://localhost:27017",
    maxPoolSize=100,
    minPoolSize=10,
    maxIdleTimeMS=45000,
    connectTimeoutMS=5000,
    serverSelectionTimeoutMS=5000,
)

# Access database and collection
db = client.myapp
users_collection = db.users
posts_collection = db.posts
```

### FastAPI Integration Pattern

```python
from fastapi import FastAPI
from motor.motor_asyncio import AsyncIOMotorClient

app = FastAPI()

# Global client
MONGO_URI = "mongodb://localhost:27017"
DATABASE_NAME = "myapp"

@app.on_event("startup")
async def startup_db_client():
    app.mongodb_client = AsyncIOMotorClient(MONGO_URI)
    app.mongodb = app.mongodb_client[DATABASE_NAME]

@app.on_event("shutdown")
async def shutdown_db_client():
    app.mongodb_client.close()

# Dependency injection
async def get_database():
    return app.mongodb

# Usage in routes
@app.get("/users")
async def list_users(db=Depends(get_database)):
    users = await db.users.find().to_list(100)
    return users
```

### Connection Health Check

```python
@app.get("/health")
async def health_check():
    try:
        await app.mongodb_client.admin.command("ping")
        return {"status": "healthy", "database": "connected"}
    except Exception as e:
        return {"status": "unhealthy", "error": str(e)}
```

---

## 3. CRUD Operations

### CREATE — Insert Documents

```python
from bson import ObjectId
from datetime import datetime

# insert_one — insert a single document
async def create_user(user_data: dict):
    user_data["created_at"] = datetime.utcnow()
    result = await users_collection.insert_one(user_data)
    return str(result.inserted_id)  # Returns the new document's _id

# insert_many — insert multiple documents
async def create_users(users_list: list[dict]):
    for user in users_list:
        user["created_at"] = datetime.utcnow()
    result = await users_collection.insert_many(users_list)
    return [str(id) for id in result.inserted_ids]
```

### READ — Query Documents

```python
from bson import ObjectId

# find_one — get a single document
async def get_user(user_id: str):
    user = await users_collection.find_one({"_id": ObjectId(user_id)})
    if user:
        user["_id"] = str(user["_id"])
    return user

# find — get multiple documents (returns async cursor)
async def list_users(skip: int = 0, limit: int = 100):
    cursor = users_collection.find().skip(skip).limit(limit).sort("created_at", -1)
    users = []
    async for user in cursor:
        user["_id"] = str(user["_id"])
        users.append(user)
    return users

# find with filter
async def find_active_users():
    cursor = users_collection.find({"is_active": True})
    return [user async for user in cursor]

# count_documents — count matching documents
async def count_active_users():
    return await users_collection.count_documents({"is_active": True})

# distinct — get unique values
async def get_all_roles():
    return await users_collection.distinct("role")
```

### UPDATE — Modify Documents

```python
# update_one — update a single document
async def update_user(user_id: str, update_data: dict):
    update_data["updated_at"] = datetime.utcnow()
    result = await users_collection.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": update_data}
    )
    return result.modified_count  # 0 or 1

# update_many — update multiple documents
async def deactivate_inactive_users():
    cutoff = datetime.utcnow() - timedelta(days=90)
    result = await users_collection.update_many(
        {"last_login": {"$lt": cutoff}},
        {"$set": {"is_active": False}}
    )
    return result.modified_count

# upsert — update if exists, insert if not
async def upsert_user(username: str, user_data: dict):
    result = await users_collection.update_one(
        {"username": username},
        {"$set": user_data},
        upsert=True  # Creates document if no match
    )
    return result.upserted_id or result.modified_count

# replace_one — replace entire document (except _id)
async def replace_user(user_id: str, new_data: dict):
    result = await users_collection.replace_one(
        {"_id": ObjectId(user_id)},
        new_data
    )
    return result.modified_count
```

### DELETE — Remove Documents

```python
# delete_one — delete a single document
async def delete_user(user_id: str):
    result = await users_collection.delete_one({"_id": ObjectId(user_id)})
    return result.deleted_count

# delete_many — delete multiple documents
async def delete_all_inactive():
    result = await users_collection.delete_many({"is_active": False})
    return result.deleted_count
```

### CRUD Summary

| Method | Description | Returns |
|--------|-------------|---------|
| `insert_one(doc)` | Insert one document | `InsertOneResult` |
| `insert_many(docs)` | Insert multiple documents | `InsertManyResult` |
| `find_one(filter)` | Find one document | `dict` or `None` |
| `find(filter)` | Find multiple documents | `AsyncIOMotorCursor` |
| `update_one(filter, update)` | Update one document | `UpdateResult` |
| `update_many(filter, update)` | Update multiple documents | `UpdateResult` |
| `delete_one(filter)` | Delete one document | `DeleteResult` |
| `delete_many(filter)` | Delete multiple documents | `DeleteResult` |
| `count_documents(filter)` | Count matching documents | `int` |
| `distinct(field)` | Get unique field values | `list` |

---

## 4. Query Operators

### Comparison Operators

```python
# $gt — greater than
await users_collection.find({"age": {"$gt": 18}})

# $gte — greater than or equal
await users_collection.find({"age": {"$gte": 21}})

# $lt — less than
await users_collection.find({"price": {"$lt": 100}})

# $lte — less than or equal
await users_collection.find({"price": {"$lte": 50}})

# $eq — equal (explicit)
await users_collection.find({"status": {"$eq": "active"}})

# $ne — not equal
await users_collection.find({"role": {"$ne": "admin"}})

# $in — matches any value in array
await users_collection.find({"role": {"$in": ["admin", "moderator"]}})

# $nin — matches none of the values
await users_collection.find({"role": {"$nin": ["banned", "suspended"]}})
```

### Logical Operators

```python
# $and — both conditions must be true
await users_collection.find({
    "$and": [
        {"is_active": True},
        {"role": "admin"}
    ]
})

# $or — at least one condition must be true
await users_collection.find({
    "$or": [
        {"role": "admin"},
        {"role": "moderator"}
    ]
})

# $nor — neither condition is true
await users_collection.find({
    "$nor": [
        {"is_active": False},
        {"role": "banned"}
    ]
})

# Implicit AND (multiple fields in same object)
await users_collection.find({
    "is_active": True,
    "role": "admin"
})
```

### Element Operators

```python
# $exists — field exists (or doesn't)
await users_collection.find({"email": {"$exists": True}})
await users_collection.find({"deleted_at": {"$exists": False}})

# $type — field is of a certain type
await users_collection.find({"age": {"$type": "int"}})
```

### Regex Operator

```python
# $regex — regular expression match
# Find usernames starting with "john" (case-insensitive)
await users_collection.find({
    "username": {"$regex": "^john", "$options": "i"}
})

# Find emails from gmail
await users_collection.find({
    "email": {"$regex": "@gmail\\.com$", "$options": "i"}
})

# Options:
# i — case-insensitive
# m — multiline
# x — extended (ignore whitespace)
# s — dot matches newline
```

### Array Operators

```python
# $all — array contains all specified values
await posts_collection.find({"tags": {"$all": ["python", "fastapi"]}})

# $elemMatch — array element matches all conditions
await posts_collection.find({
    "comments": {
        "$elemMatch": {
            "author_id": ObjectId("..."),
            "created_at": {"$gte": some_date}
        }
    }
})

# $size — array has exact length
await posts_collection.find({"tags": {"$size": 3}})
```

### Update Operators

```python
# $set — set field value
await users_collection.update_one(
    {"_id": ObjectId(user_id)},
    {"$set": {"email": "new@example.com"}}
)

# $unset — remove field
await users_collection.update_one(
    {"_id": ObjectId(user_id)},
    {"$unset": {"temp_field": ""}}
)

# $inc — increment numeric value
await posts_collection.update_one(
    {"_id": ObjectId(post_id)},
    {"$inc": {"view_count": 1}}
)

# $push — add to array
await users_collection.update_one(
    {"_id": ObjectId(user_id)},
    {"$push": {"tags": "new-tag"}}
)

# $pull — remove from array
await users_collection.update_one(
    {"_id": ObjectId(user_id)},
    {"$pull": {"tags": "old-tag"}}
)

# $addToSet — add to array if not already present
await users_collection.update_one(
    {"_id": ObjectId(user_id)},
    {"$addToSet": {"tags": "python"}}
)

# $pop — remove first or last array element
await users_collection.update_one(
    {"_id": ObjectId(user_id)},
    {"$pop": {"tags": 1}}  # 1 = last, -1 = first
)

# $rename — rename field
await users_collection.update_one(
    {"_id": ObjectId(user_id)},
    {"$rename": {"name": "full_name"}}
)

# Current date
await users_collection.update_one(
    {"_id": ObjectId(user_id)},
    {"$currentDate": {"updated_at": {"$type": "date"}}}
)
```

### Projection (Select Fields)

```python
# Include specific fields (1 = include, 0 = exclude)
cursor = users_collection.find(
    {"is_active": True},
    {"username": 1, "email": 1, "_id": 0}  # exclude _id
)

# Exclude specific fields
cursor = users_collection.find(
    {"is_active": True},
    {"password_hash": 0, "temp_token": 0}
)
```

---

## 5. Aggregation Pipeline

The aggregation pipeline processes documents through a sequence of stages. Each stage transforms the documents before passing them to the next stage.

### Basic Pipeline Structure

```python
pipeline = [
    {"$match": {"is_active": True}},      # Stage 1: Filter
    {"$group": {"_id": "$role", "count": {"$sum": 1}}},  # Stage 2: Group
    {"$sort": {"count": -1}},             # Stage 3: Sort
    {"$limit": 10}                        # Stage 4: Limit
]

cursor = users_collection.aggregate(pipeline)
results = [doc async for doc in cursor]
```

### Common Stages

| Stage | Description | SQL Equivalent |
|-------|-------------|----------------|
| `$match` | Filter documents | WHERE |
| `$group` | Group by key | GROUP BY |
| `$sort` | Sort results | ORDER BY |
| `$project` | Select/reshape fields | SELECT |
| `$limit` | Limit results | LIMIT |
| `$skip` | Skip documents | OFFSET |
| `$unwind` | Deconstruct array field | LATERAL JOIN |
| `$lookup` | Join with another collection | JOIN |
| `$addFields` | Add computed fields | computed column |
| `$count` | Count documents | COUNT(*) |
| `$replaceRoot` | Replace document root | — |
| `$facet` | Multiple pipelines in parallel | — |
| `$bucket` | Group into buckets | — |

### $match — Filter Documents

```python
# Always put $match early to reduce dataset size
pipeline = [
    {"$match": {
        "status": "published",
        "created_at": {"$gte": datetime(2026, 1, 1)}
    }},
    {"$match": {"view_count": {"$gte": 100}}}
]
```

### $group — Group and Aggregate

```python
pipeline = [
    {"$match": {"is_active": True}},
    {"$group": {
        "_id": "$role",  # Group by role field
        "count": {"$sum": 1},              # Count documents
        "avg_age": {"$avg": "$age"},        # Average
        "min_age": {"$min": "$age"},        # Minimum
        "max_age": {"$max": "$age"},        # Maximum
        "total_posts": {"$sum": "$posts_count"},  # Sum
        "usernames": {"$push": "$username"}  # Collect into array
    }}
]
```

### $project — Reshape Documents

```python
pipeline = [
    {"$match": {"is_active": True}},
    {"$project": {
        "_id": 0,                    # Exclude _id
        "username": 1,               # Include username
        "email": 1,                  # Include email
        "full_name": {"$toUpper": "$full_name"},  # Transform
        "role": 1
    }}
]
```

### $unwind — Deconstruct Arrays

```python
# Flatten tags array so each tag becomes a separate document
pipeline = [
    {"$unwind": "$tags"},  # Each tag becomes a document
    {"$group": {
        "_id": "$tags",
        "post_count": {"$sum": 1}
    }},
    {"$sort": {"post_count": -1}},
    {"$limit": 10}
]
```

### $lookup — JOIN Collections

```python
# Join users with their posts
pipeline = [
    {"$lookup": {
        "from": "posts",              # Collection to join
        "localField": "_id",          # Field in users
        "foreignField": "author_id",  # Field in posts
        "as": "posts"                 # Output array field
    }},
    {"$addFields": {
        "post_count": {"$size": "$posts"}
    }},
    {"$match": {"post_count": {"$gt": 5}}},
    {"$project": {"username": 1, "post_count": 1}}
]
```

### $addFields — Computed Fields

```python
pipeline = [
    {"$addFields": {
        "full_name": {"$concat": ["$first_name", " ", "$last_name"]},
        "is_senior": {"$gte": ["$years_experience", 5]},
        "age_group": {
            "$switch": {
                "branches": [
                    {"case": {"$lt": ["$age", 25]}, "then": "young"},
                    {"case": {"$lt": ["$age", 40]}, "then": "adult"},
                ],
                "default": "senior"
            }
        }
    }}
]
```

### Practical Aggregation Examples

```python
# Monthly active users
pipeline = [
    {"$match": {"last_login": {"$gte": month_ago}}},
    {"$group": {
        "_id": {
            "year": {"$year": "$last_login"},
            "month": {"$month": "$last_login"}
        },
        "count": {"$sum": 1}
    }},
    {"$sort": {"_id.year": 1, "_id.month": 1}}
]

# Popular posts by engagement
pipeline = [
    {"$match": {"status": "published"}},
    {"$lookup": {
        "from": "comments",
        "localField": "_id",
        "foreignField": "post_id",
        "as": "comments"
    }},
    {"$addFields": {
        "comment_count": {"$size": "$comments"},
        "engagement": {
            "$add": ["$like_count", {"$size": "$comments"}]
        }
    }},
    {"$sort": {"engagement": -1}},
    {"$limit": 10},
    {"$project": {"title": 1, "view_count": 1, "like_count": 1, "comment_count": 1}}
]
```

---

## 6. Indexes

Indexes improve query performance by allowing MongoDB to find documents without scanning the entire collection.

### Creating Indexes

```python
# Single field index
await users_collection.create_index("email", unique=True)

# Compound index (multi-field)
await posts_collection.create_index([
    ("author_id", 1),    # 1 = ascending
    ("created_at", -1)   # -1 = descending
])

# Text index (full-text search)
await posts_collection.create_index([
    ("title", "text"),
    ("content", "text")
])

# TTL index (auto-expire documents)
await sessions_collection.create_index(
    "created_at",
    expireAfterSeconds=3600  # Documents expire after 1 hour
)

# Geospatial index
await locations_collection.create_index([("location", "2dsphere")])

# Sparse index (skip documents where field doesn't exist)
await users_collection.create_index("phone_number", sparse=True)

# Unique index
await users_collection.create_index("username", unique=True)
```

### Querying with Text Index

```python
# Full-text search
cursor = posts_collection.find(
    {"$text": {"$search": "python backend tutorial"}}
)

# Phrase search
cursor = posts_collection.find(
    {"$text": {"$search": "\"exact phrase\""}}
)

# Exclude terms
cursor = posts_collection.find(
    {"$text": {"$search": "python -django"}}
)

# Text search with sort by relevance
cursor = posts_collection.find(
    {"$text": {"$search": "python"}},
    {"score": {"$meta": "textScore"}}
).sort([("score", {"$meta": "textScore"})])
```

### Index Management

```python
# List all indexes
indexes = await users_collection.list_indexes().to_list(100)

# Drop an index
await users_collection.drop_index("email_1")

# Drop all indexes (except _id)
await users_collection.drop_indexes()
```

### Index Best Practices

```
DO:
- Index fields used in queries (WHERE, sort, JOIN conditions)
- Use compound indexes for multi-field queries
- Put selective fields first in compound indexes
- Monitor with explain()
- Use TTL indexes for session/temporary data
- Keep indexes small and targeted

DON'T:
- Over-index (slows down writes)
- Index low-cardinality fields (boolean, status with few values)
- Create duplicate indexes
- Ignore index size (should fit in RAM)
```

### Query Performance Analysis

```python
# Explain a query
result = await users_collection.find({
    "is_active": True,
    "role": "admin"
}).explain()

print(result["queryPlanner"])  # Shows index usage
print(result["executionStats"])  # Shows execution details
```

---

## 7. Change Streams

Change streams provide a real-time feed of database changes, similar to PostgreSQL's LISTEN/NOTIFY or triggers.

### Basic Usage

```python
async def watch_collection():
    async with users_collection.watch() as stream:
        async for change in stream:
            print(f"Operation: {change['operationType']}")
            if change["operationType"] == "insert":
                print(f"New document: {change['fullDocument']}")
            elif change["operationType"] == "update":
                print(f"Updated fields: {change['updateDescription']}")
            elif change["operationType"] == "delete":
                print(f"Deleted document ID: {change['documentKey']}")
```

### Filtered Change Streams

```python
# Watch for specific operations only
async def watch_user_changes():
    pipeline = [
        {"$match": {
            "operationType": {"$in": ["insert", "update"]},
            "fullDocument.role": "admin"
        }}
    ]

    async with users_collection.watch(pipeline) as stream:
        async for change in stream:
            print(f"Admin change: {change}")
```

### Resume Tokens

```python
# Save resume token to resume later
async def watch_with_resume():
    resume_token = None

    try:
        async with users_collection.watch() as stream:
            async for change in stream:
                # Process change
                process_change(change)
                # Save resume token
                resume_token = stream.resume_token
    except OperationFailure:
        # Resume from last token
        if resume_token:
            async with users_collection.watch(
                resume_after=resume_token
            ) as stream:
                async for change in stream:
                    process_change(change)
```

### FastAPI Real-Time Integration

```python
from fastapi import FastAPI
from sse_starlette.sse import EventSourceResponse

app = FastAPI()

@app.get("/events/users")
async def user_events():
    async def event_generator():
        async with users_collection.watch() as stream:
            async for change in stream:
                yield {
                    "event": change["operationType"],
                    "data": json.dumps({
                        "documentKey": str(change["documentKey"]["_id"]),
                        "operationType": change["operationType"]
                    }, default=str)
                }

    return EventSourceResponse(event_generator())
```

---

## 8. Pydantic Models for MongoDB

### ObjectId Handling

```python
from pydantic import BaseModel, Field, ConfigDict
from typing import Optional
from datetime import datetime
from bson import ObjectId

class PyObjectId(str):
    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, v):
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid ObjectId")
        return str(v)

    @classmethod
    def __get_pydantic_core_schema__(cls, _source_type, _handler):
        from pydantic import GetCoreSchemaHandler
        from pydantic_core import core_schema

        return core_schema.no_info_plain_validator_function(
            cls.validate,
            serialization=core_schema.to_string_ser_schema(),
        )
```

### Document Models

```python
class UserModel(BaseModel):
    model_config = ConfigDict(arbitrary_types_allowed=True)

    id: Optional[PyObjectId] = Field(default_factory=ObjectId, alias="_id")
    username: str
    email: str
    full_name: Optional[str] = None
    is_active: bool = True
    role: str = "user"
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: Optional[datetime] = None

class PostModel(BaseModel):
    model_config = ConfigDict(arbitrary_types_allowed=True)

    id: Optional[PyObjectId] = Field(default_factory=ObjectId, alias="_id")
    title: str
    content: str
    author_id: str
    tags: list[str] = []
    status: str = "draft"
    view_count: int = 0
    like_count: int = 0
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: Optional[datetime] = None

class CommentModel(BaseModel):
    model_config = ConfigDict(arbitrary_types_allowed=True)

    id: Optional[PyObjectId] = Field(default_factory=ObjectId, alias="_id")
    content: str
    post_id: str
    author_id: str
    parent_id: Optional[str] = None
    like_count: int = 0
    created_at: datetime = Field(default_factory=datetime.utcnow)
```

### Create/Response Schemas

```python
# Input schemas (no _id, no timestamps)
class UserCreate(BaseModel):
    username: str
    email: str
    full_name: Optional[str] = None
    password: str

class PostCreate(BaseModel):
    title: str
    content: str
    tags: list[str] = []

# Response schemas (with _id and timestamps)
class UserResponse(BaseModel):
    model_config = ConfigDict(arbitrary_types_allowed=True)

    id: str
    username: str
    email: str
    full_name: Optional[str] = None
    is_active: bool = True
    created_at: datetime

class PostResponse(BaseModel):
    model_config = ConfigDict(arbitrary_types_allowed=True)

    id: str
    title: str
    content: str
    tags: list[str]
    author: Optional[UserResponse] = None
    created_at: datetime
```

### FastAPI Route with Pydantic

```python
@app.post("/users", response_model=UserResponse)
async def create_user(user_data: UserCreate):
    user_dict = user_data.model_dump()
    user_dict["created_at"] = datetime.utcnow()
    result = await db.users.insert_one(user_dict)
    return UserResponse(
        id=str(result.inserted_id),
        **user_data.model_dump()
    )

@app.get("/users/{user_id}", response_model=UserResponse)
async def get_user(user_id: str):
    user = await db.users.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return UserResponse(**user)
```

---

## 9. Mongoose vs SQLAlchemy Comparison

### Overview

| Aspect | Mongoose (MongoDB) | SQLAlchemy (PostgreSQL) |
|--------|-------------------|------------------------|
| Database Type | NoSQL (Document) | SQL (Relational) |
| Schema Definition | Flexible, optional | Required, strict |
| Schema Changes | No migration needed | Migration required (Alembic) |
| Validation | Application level | Database + application level |
| Type Safety | Runtime | Runtime + static typing |
| Relationships | Embed or reference | Foreign keys + JOINs |

### Relationships

| Pattern | Mongoose | SQLAlchemy |
|---------|----------|-----------|
| One-to-One | `ref` + `populate()` | `ForeignKey` + `relationship(uselist=False)` |
| One-to-Many | `ref` + `populate()` | `ForeignKey` + `relationship` |
| Many-to-Many | Array of refs or subdocs | Junction table |

### Query Patterns

```python
# Mongoose (JavaScript)
User.find({ role: 'admin' })
    .populate('posts')
    .sort({ createdAt: -1 })
    .limit(10)

# SQLAlchemy (Python)
db.query(User).filter(User.role == 'admin').options(
    selectinload(User.posts)
).order_by(User.created_at.desc()).limit(10).all()

# Motor (Python)
cursor = users_collection.find({"role": "admin"}).sort("created_at", -1).limit(10)
users = [user async for user in cursor]
# Then fetch posts separately or use $lookup aggregation
```

### Performance Considerations

| Feature | MongoDB | PostgreSQL |
|---------|---------|------------|
| Embedded docs | No JOIN needed | JOIN required |
| Normalization | Denormalized by default | Normalized by default |
| Read-heavy | Great (embedded) | Good (with indexes) |
| Complex queries | Aggregation pipeline | SQL JOINs + CTEs |
| Scaling | Horizontal (sharding) | Vertical (bigger server) |
| Transactions | Multi-document (4.0+) | Full ACID support |

### When to Use Which

| Use Case | Recommended Database |
|----------|---------------------|
| User authentication & authorization | PostgreSQL |
| E-commerce (orders, inventory) | PostgreSQL |
| Content management (blog, CMS) | Either |
| Real-time analytics | MongoDB |
| IoT / sensor data | MongoDB |
| Financial transactions | PostgreSQL |
| Session storage | MongoDB |
| Product catalog (varied attributes) | MongoDB |
| Geospatial data | Either (PostGIS or MongoDB) |
| Rapid prototyping | MongoDB |
| Complex reporting | PostgreSQL |

---

## 10. Database Design Patterns

### Normalization (SQL)

```
First Normal Form (1NF):
- Each cell contains a single value
- Each record is unique

Second Normal Form (2NF):
- Meets 1NF
- All non-key columns depend on the entire primary key

Third Normal Form (3NF):
- Meets 2NF
- No transitive dependencies (non-key columns don't depend on other non-key columns)
```

### Denormalization (MongoDB)

```python
# Instead of referencing, embed frequently accessed data
# Good for read-heavy, data accessed together
{
    "_id": ObjectId("..."),
    "title": "My Post",
    "content": "...",
    "author": {  # Embedded — no extra query needed
        "username": "johndoe",
        "avatar_url": "https://..."
    },
    "comment_count": 42,  # Pre-calculated
    "like_count": 156     # Pre-calculated
}
```

### Soft Deletes

```python
# MongoDB: add deleted_at field
await users_collection.update_one(
    {"_id": ObjectId(user_id)},
    {"$set": {"deleted_at": datetime.utcnow()}}
)

# Query only non-deleted documents
cursor = users_collection.find({"deleted_at": {"$exists": False}})

# Or use a partial index
await users_collection.create_index(
    "email",
    partialFilterExpression={"deleted_at": {"$exists": False}}
)
```

### UUID vs Auto-Increment

| Feature | UUID | Auto-Increment |
|---------|------|----------------|
| Uniqueness | Globally unique | Unique per table |
| Storage | 16 bytes (ObjectId: 12) | 4 bytes (int) |
| Performance | Slower indexes | Faster indexes |
| Security | Not guessable | Sequential (guessable) |
| Distributed | No conflicts | Potential conflicts |
| Use case | Microservices, distributed | Single database |

### Audit Trails

```python
# Store change history in a separate collection
audit_log = db.audit_log

async def log_change(collection_name: str, document_id: str, action: str, data: dict):
    await audit_log.insert_one({
        "collection": collection_name,
        "document_id": document_id,
        "action": action,  # "insert", "update", "delete"
        "data": data,
        "timestamp": datetime.utcnow(),
        "changed_by": data.get("changed_by")
    })

# Apply to operations
async def update_user_with_audit(user_id: str, update_data: dict):
    old_user = await users_collection.find_one({"_id": ObjectId(user_id)})
    await users_collection.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": update_data}
    )
    await log_change("users", user_id, "update", {
        "old": old_user,
        "new": update_data
    })
```

### Timestamps Pattern

```python
# Auto-add timestamps to all documents
from datetime import datetime

async def insert_with_timestamps(collection, data: dict):
    data["created_at"] = datetime.utcnow()
    data["updated_at"] = datetime.utcnow()
    return await collection.insert_one(data)

async def update_with_timestamp(collection, filter_dict: dict, update_data: dict):
    update_data["updated_at"] = datetime.utcnow()
    return await collection.update_one(filter_dict, {"$set": update_data})
```

---

## 11. Mini-Project: Blog Database Schema

### Collection Design

```python
import motor.motor_asyncio
from bson import ObjectId
from datetime import datetime

client = motor.motor_asyncio.AsyncIOMotorClient("mongodb://localhost:27017")
db = client.blog_db

# Collections
users_col = db.users
posts_col = db.posts
comments_col = db.comments
tags_col = db.tags
categories_col = db.categories
```

### Schema Definitions

```python
# USER document
user_schema = {
    "_id": ObjectId(),
    "username": "johndoe",
    "email": "john@example.com",
    "password_hash": "hashed_password",
    "full_name": "John Doe",
    "bio": "Full-stack developer",
    "avatar_url": "https://example.com/avatar.jpg",
    "role": "author",  # user, author, admin
    "is_active": True,
    "settings": {
        "theme": "light",
        "notifications": True,
        "language": "en"
    },
    "followers_count": 0,
    "following_count": 0,
    "created_at": datetime.utcnow(),
    "updated_at": datetime.utcnow(),
    "last_login": None
}

# POST document
post_schema = {
    "_id": ObjectId(),
    "title": "Getting Started with FastAPI",
    "slug": "getting-started-with-fastapi",
    "content": "Full markdown content here...",
    "excerpt": "A brief introduction to FastAPI",
    "cover_image_url": "https://example.com/cover.jpg",
    "status": "published",  # draft, published, archived
    "author_id": ObjectId(),  # Reference to users collection
    "category_id": ObjectId(),  # Reference to categories collection
    "tags": ["python", "fastapi", "backend"],  # Embedded array
    "view_count": 0,
    "like_count": 0,
    "reading_time": 5,  # minutes
    "published_at": datetime.utcnow(),
    "created_at": datetime.utcnow(),
    "updated_at": datetime.utcnow(),
    "deleted_at": None
}

# COMMENT document (threaded)
comment_schema = {
    "_id": ObjectId(),
    "content": "Great article!",
    "post_id": ObjectId(),  # Reference to posts
    "author_id": ObjectId(),  # Reference to users
    "parent_id": None,  # None = top-level, ObjectId = reply
    "like_count": 0,
    "is_edited": False,
    "created_at": datetime.utcnow(),
    "updated_at": datetime.utcnow(),
    "deleted_at": None
}

# TAG document
tag_schema = {
    "_id": ObjectId(),
    "name": "python",
    "slug": "python",
    "post_count": 42,  # Pre-calculated
    "created_at": datetime.utcnow()
}

# CATEGORY document (hierarchical)
category_schema = {
    "_id": ObjectId(),
    "name": "Backend",
    "slug": "backend",
    "description": "Backend development articles",
    "parent_id": None,  # None = root category
    "post_count": 15,
    "sort_order": 0,
    "created_at": datetime.utcnow()
}
```

### Indexes

```python
async def create_indexes():
    # Users
    await users_col.create_index("email", unique=True)
    await users_col.create_index("username", unique=True)

    # Posts
    await posts_col.create_index("author_id")
    await posts_col.create_index("category_id")
    await posts_col.create_index("slug", unique=True)
    await posts_col.create_index([
        ("status", 1),
        ("published_at", -1)
    ], partialFilterExpression={"status": "published"})
    await posts_col.create_index([
        ("title", "text"),
        ("content", "text")
    ])

    # Comments
    await comments_col.create_index("post_id")
    await comments_col.create_index("author_id")
    await comments_col.create_index("parent_id", sparse=True)

    # Tags
    await tags_col.create_index("slug", unique=True)
    await tags_col.create_index("name", unique=True)

    # Categories
    await categories_col.create_index("slug", unique=True)
    await categories_col.create_index("parent_id")

    print("Indexes created successfully")
```

### CRUD Operations

```python
# CREATE
async def create_post(post_data: dict, author_id: str):
    post_data["author_id"] = ObjectId(author_id)
    post_data["created_at"] = datetime.utcnow()
    post_data["updated_at"] = datetime.utcnow()
    post_data["view_count"] = 0
    post_data["like_count"] = 0

    result = await posts_col.insert_one(post_data)

    # Update author's post count
    await users_col.update_one(
        {"_id": ObjectId(author_id)},
        {"$inc": {"posts_count": 1}}
    )

    return str(result.inserted_id)

# READ — Get post with author info (aggregation)
async def get_post_with_author(post_id: str):
    pipeline = [
        {"$match": {"_id": ObjectId(post_id)}},
        {"$lookup": {
            "from": "users",
            "localField": "author_id",
            "foreignField": "_id",
            "as": "author"
        }},
        {"$unwind": "$author"},
        {"$project": {
            "title": 1,
            "content": 1,
            "slug": 1,
            "tags": 1,
            "view_count": 1,
            "like_count": 1,
            "created_at": 1,
            "author.username": 1,
            "author.avatar_url": 1,
            "_id": 1
        }}
    ]

    result = await posts_col.aggregate(pipeline).to_list(1)
    return result[0] if result else None

# READ — Get post with comments
async def get_post_with_comments(post_id: str):
    pipeline = [
        {"$match": {"_id": ObjectId(post_id)}},
        {"$lookup": {
            "from": "comments",
            "localField": "_id",
            "foreignField": "post_id",
            "as": "comments",
            "pipeline": [
                {"$match": {"parent_id": None, "deleted_at": {"$exists": False}}},
                {"$lookup": {
                    "from": "users",
                    "localField": "author_id",
                    "foreignField": "_id",
                    "as": "author"
                }},
                {"$unwind": "$author"},
                {"$project": {
                    "content": 1,
                    "like_count": 1,
                    "created_at": 1,
                    "author.username": 1,
                    "author.avatar_url": 1
                }}
            ]
        }}
    ]

    result = await posts_col.aggregate(pipeline).to_list(1)
    return result[0] if result else None

# UPDATE
async def update_post(post_id: str, update_data: dict):
    update_data["updated_at"] = datetime.utcnow()
    result = await posts_col.update_one(
        {"_id": ObjectId(post_id)},
        {"$set": update_data}
    )
    return result.modified_count

# DELETE (soft)
async def delete_post(post_id: str):
    result = await posts_col.update_one(
        {"_id": ObjectId(post_id)},
        {"$set": {"deleted_at": datetime.utcnow()}}
    )
    return result.modified_count
```

### Aggregation Pipelines

```python
# Get trending posts (last 7 days)
async def get_trending_posts(limit: int = 10):
    week_ago = datetime.utcnow() - timedelta(days=7)
    pipeline = [
        {"$match": {
            "status": "published",
            "published_at": {"$gte": week_ago}
        }},
        {"$addFields": {
            "engagement": {"$add": ["$like_count", "$view_count"]}
        }},
        {"$sort": {"engagement": -1}},
        {"$limit": limit},
        {"$lookup": {
            "from": "users",
            "localField": "author_id",
            "foreignField": "_id",
            "as": "author"
        }},
        {"$unwind": "$author"},
        {"$project": {
            "title": 1,
            "slug": 1,
            "excerpt": 1,
            "cover_image_url": 1,
            "view_count": 1,
            "like_count": 1,
            "reading_time": 1,
            "published_at": 1,
            "author.username": 1,
            "author.avatar_url": 1
        }}
    ]
    return await posts_col.aggregate(pipeline).to_list(limit)

# Get posts by tag
async def get_posts_by_tag(tag_name: str, limit: int = 20):
    pipeline = [
        {"$match": {"tags": tag_name, "status": "published"}},
        {"$sort": {"published_at": -1}},
        {"$limit": limit},
        {"$lookup": {
            "from": "users",
            "localField": "author_id",
            "foreignField": "_id",
            "as": "author"
        }},
        {"$unwind": "$author"},
        {"$project": {
            "title": 1,
            "slug": 1,
            "excerpt": 1,
            "published_at": 1,
            "author.username": 1
        }}
    ]
    return await posts_col.aggregate(pipeline).to_list(limit)

# Get author statistics
async def get_author_stats():
    pipeline = [
        {"$match": {"status": "published"}},
        {"$group": {
            "_id": "$author_id",
            "post_count": {"$sum": 1},
            "total_views": {"$sum": "$view_count"},
            "total_likes": {"$sum": "$like_count"},
            "avg_reading_time": {"$avg": "$reading_time"}
        }},
        {"$lookup": {
            "from": "users",
            "localField": "_id",
            "foreignField": "_id",
            "as": "author"
        }},
        {"$unwind": "$author"},
        {"$sort": {"post_count": -1}},
        {"$project": {
            "author.username": 1,
            "author.avatar_url": 1,
            "post_count": 1,
            "total_views": 1,
            "total_likes": 1,
            "avg_reading_time": {"$round": ["$avg_reading_time", 1]}
        }}
    ]
    return await posts_col.aggregate(pipeline).to_list(10)
```

---

## 12. Exercises

### Exercise 1: Basic CRUD

Build a complete CRUD API for a "Products" resource:

```python
# Implement these functions:
# 1. create_product(product_data) -> str
# 2. get_product(product_id) -> dict
# 3. list_products(skip, limit, category) -> list
# 4. update_product(product_id, update_data) -> int
# 5. delete_product(product_id) -> int
# 6. search_products(query) -> list
# 7. get_products_by_price_range(min_price, max_price) -> list
```

### Exercise 2: Aggregation Pipelines

Build aggregation pipelines for:

```python
# 1. Monthly active users (group by month, count)
# 2. Top 5 categories by post count
# 3. User growth over time (group by month)
# 4. Average posts per user by role
# 5. Most popular tags (by usage count)
# 6. Posts with highest engagement rate
```

### Exercise 3: Change Streams

Implement real-time notifications:

```python
# 1. Watch for new comments and notify post author
# 2. Watch for new followers and update follower counts
# 3. Watch for post likes and update counters
# 4. Implement SSE endpoint for real-time updates
```

### Exercise 4: Database Design

Design a MongoDB schema for an e-commerce application:

```
Requirements:
- Users (with addresses, payment methods)
- Products (with variants, images, inventory)
- Categories (hierarchical, max 3 levels)
- Orders (with order items, status tracking)
- Reviews (with ratings, verified purchases)
- Shopping cart (per user)
- Wishlist

Consider:
- Embed vs reference decisions
- Index strategy
- Aggregation pipelines needed
- Soft deletes pattern
- Audit trail
```

### Exercise 5: Performance Optimization

```python
# 1. Create a slow query, profile it with explain(), then optimize
# 2. Design compound indexes for a multi-field query
# 3. Implement pagination using cursor-based approach
# 4. Build a caching layer with Redis for frequently accessed data
# 5. Implement batch operations for bulk inserts
```

---

## Quick Reference

### Motor Commands Cheat Sheet

```python
import motor.motor_asyncio
from bson import ObjectId
from datetime import datetime

client = motor.motor_asyncio.AsyncIOMotorClient("mongodb://localhost:27017")
db = client.myapp

# CRUD
await db.users.insert_one({"name": "John"})
await db.users.insert_many([{"name": "A"}, {"name": "B"}])
user = await db.users.find_one({"_id": ObjectId(id)})
users = await db.users.find({"age": {"$gt": 18}}).sort("name", 1).limit(10).to_list(100)
await db.users.update_one({"_id": ObjectId(id)}, {"$set": {"name": "Jane"}})
await db.users.update_many({"active": False}, {"$set": {"active": True}})
await db.users.delete_one({"_id": ObjectId(id)})
await db.users.delete_many({"active": False})
count = await db.users.count_documents({"role": "admin"})

# Aggregation
pipeline = [
    {"$match": {"status": "active"}},
    {"$group": {"_id": "$role", "count": {"$sum": 1}}},
]
results = await db.users.aggregate(pipeline).to_list(100)

# Indexes
await db.users.create_index("email", unique=True)
await db.users.create_index([("name", 1), ("age", -1)])

# Change streams
async with db.users.watch() as stream:
    async for change in stream:
        print(change)
```

### Common Patterns

```python
# Find or create
result = await collection.update_one(
    {"username": "johndoe"},
    {"$setOnInsert": {"username": "johndoe", "created_at": datetime.utcnow()}},
    upsert=True
)

# Atomic increment
await collection.update_one(
    {"_id": ObjectId(id)},
    {"$inc": {"view_count": 1}}
)

# Array operations
await collection.update_one(
    {"_id": ObjectId(id)},
    {"$push": {"tags": "new-tag"}}
)
await collection.update_one(
    {"_id": ObjectId(id)},
    {"$pull": {"tags": "old-tag"}}
)
await collection.update_one(
    {"_id": ObjectId(id)},
    {"$addToSet": {"tags": "unique-tag"}}
)
```

---

## Resources

- [Motor Documentation](https://motor.readthedocs.io/)
- [PyMongo Documentation](https://pymongo.readthedocs.io/)
- [MongoDB Manual](https://www.mongodb.com/docs/manual/)
- [MongoDB University](https://university.mongodb.com/)
- [Pydantic Documentation](https://docs.pydantic.dev/)

---

[Next: Building REST APIs →](./05-rest-apis.md)
