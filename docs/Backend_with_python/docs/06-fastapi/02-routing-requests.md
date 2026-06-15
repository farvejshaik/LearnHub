# Routing and Requests

> Handle HTTP requests in FastAPI

**Level:** Advanced | **Time:** 4h

[Back to Index](../README.md) | [Previous: Getting Started](./01-getting-started.md)

---

## Table of Contents

1. [Path Operations](#1-path-operations)
2. [Path Parameters](#2-path-parameters)
3. [Query Parameters](#3-query-parameters)
4. [Request Body](#4-request-body)
5. [Combined Parameters](#5-combined-parameters)
6. [Headers and Cookies](#6-headers-and-cookies)
7. [File Uploads](#7-file-uploads)
8. [Form Data](#8-form-data)
9. [Multiple Response Models](#9-multiple-response-models)
10. [Status Codes](#10-status-codes)
11. [Response Handling](#11-response-handling)
12. [Exercises](#12-exercises)

---

## 1. Path Operations

### HTTP Methods

FastAPI provides decorators for all standard HTTP methods:

```python
from fastapi import FastAPI

app = FastAPI()


@app.get("/items")
async def list_items():
    """Read all items"""
    return {"items": []}


@app.post("/items")
async def create_item():
    """Create an item"""
    return {"message": "Item created"}


@app.get("/items/{item_id}")
async def read_item(item_id: int):
    """Read a specific item"""
    return {"item_id": item_id}


@app.put("/items/{item_id}")
async def update_item(item_id: int):
    """Fully replace an item"""
    return {"item_id": item_id}


@app.patch("/items/{item_id}")
async def partial_update_item(item_id: int):
    """Partially update an item"""
    return {"item_id": item_id}


@app.delete("/items/{item_id}")
async def delete_item(item_id: int):
    """Delete an item"""
    return {"message": "Item deleted"}
```

### Operation Decorators

| Decorator | HTTP Method | Idempotent | Use Case |
|-----------|-------------|------------|----------|
| `@app.get()` | GET | Yes | Read resources |
| `@app.post()` | POST | No | Create resources |
| `@app.put()` | PUT | Yes | Full update |
| `@app.patch()` | PATCH | Yes | Partial update |
| `@app.delete()` | DELETE | Yes | Remove resources |
| `@app.head()` | HEAD | Yes | Get metadata only |
| `@app.options()` | OPTIONS | Yes | CORS preflight |

### Operation Metadata

```python
@app.post(
    "/items",
    response_model=ItemResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new item",
    description="Create a new item with the provided details",
    response_description="The created item",
    tags=["items"],
    responses={
        400: {"description": "Bad request"},
        409: {"description": "Item already exists"}
    }
)
async def create_item(item: CreateItemRequest):
    pass
```

### Multiple HTTP Methods on One Function

```python
from fastapi import APIRouter

router = APIRouter()

@router.api_route("/items/{item_id}", methods=["GET", "POST"])
async def item_endpoint(item_id: int):
    return {"item_id": item_id}
```

### Router Organization

```python
# app/routers/items.py
from fastapi import APIRouter, HTTPException

router = APIRouter(
    prefix="/items",
    tags=["items"],
    responses={404: {"description": "Not found"}}
)


@router.get("/")
async def list_items():
    return {"items": []}


@router.get("/{item_id}")
async def get_item(item_id: int):
    return {"item_id": item_id}
```

```python
# app/main.py
from fastapi import FastAPI
from app.routers import items, users

app = FastAPI()
app.include_router(items.router)
app.include_router(users.router)
```

---

## 2. Path Parameters

### Basic Path Parameters

```python
@app.get("/items/{item_id}")
async def read_item(item_id: int):
    return {"item_id": item_id}
```

FastAPI automatically:
- Converts `item_id` from the URL string to the declared type
- Returns a 422 validation error if conversion fails
- Documents the parameter type in OpenAPI schema

### Type Validation

```python
from uuid import UUID

@app.get("/users/{user_id}")
async def get_user(user_id: UUID):
    return {"user_id": str(user_id)}


@app.get("/products/{product_id}")
async def get_product(product_id: int):
    return {"product_id": product_id}
```

### Path Parameter Constraints

```python
from fastapi import Path

@app.get("/items/{item_id}")
async def read_item(
    item_id: int = Path(..., title="Item ID", description="The ID of the item", gt=0)
):
    return {"item_id": item_id}
```

### Predefined Path Parameters

```python
from enum import Enum

class ModelName(str, Enum):
    ALEXNET = "alexnet"
    RESNET = "resnet"
    LENET = "lenet"


@app.get("/models/{model_name}")
async def get_model(model_name: ModelName):
    if model_name is ModelName.ALEXNET:
        return {"model_name": model_name, "message": "Deep Learning FTW!"}
    return {"model_name": model_name, "message": "Have some milkshakes"}
```

### Path Parameter with File Path

```python
@app.get("/files/{file_path:path}")
async def read_file(file_path: str):
    return {"file_path": file_path}
```

The `:path` converter allows the parameter to match slashes.

### Optional Path Parameters

```python
from typing import Optional

@app.get("/items/{item_id}")
async def read_item(item_id: str, optional_param: Optional[str] = None):
    return {"item_id": item_id, "optional_param": optional_param}
```

---

## 3. Query Parameters

### Basic Query Parameters

```python
from typing import Optional

@app.get("/items/")
async def list_items(skip: int = 0, limit: int = 10):
    return {"skip": skip, "limit": limit}

# GET /items/?skip=20&limit=50
# Returns: {"skip": 20, "limit": 50}
```

Query parameters are automatically extracted from the URL query string.

### Optional Query Parameters

```python
@app.get("/items/")
async def list_items(
    search: Optional[str] = None,
    category: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None
):
    filters = {}
    if search:
        filters["search"] = search
    if category:
        filters["category"] = category
    if min_price is not None:
        filters["min_price"] = min_price
    if max_price is not None:
        filters["max_price"] = max_price
    return {"filters": filters}
```

### Query Parameter Validation

```python
from fastapi import Query

@app.get("/items/")
async def list_items(
    skip: int = Query(default=0, ge=0, description="Number of items to skip"),
    limit: int = Query(default=10, ge=1, le=100, description="Max items to return"),
    search: Optional[str] = Query(default=None, min_length=1, max_length=100),
    sort_by: str = Query(default="created_at", regex="^(created_at|name|price)$"),
    order: str = Query(default="desc", regex="^(asc|desc)$")
):
    return {"skip": skip, "limit": limit}
```

### Query Parameter Constraints

```python
from fastapi import Query

# String constraints
Query(..., min_length=1, max_length=50)
Query(..., pattern=r"^[a-zA-Z0-9]+$")

# Numeric constraints
Query(..., gt=0)          # greater than
Query(..., ge=0)          # greater than or equal
Query(..., lt=100)        # less than
Query(..., le=100)        # less than or equal
Query(..., multiple_of=5) # must be multiple of 5

# List query params
Query(..., min_length=1)  # at least 1 item
```

### Repeated Query Parameters

```python
from typing import List

@app.get("/items/")
async def list_items(tag: List[str] = Query(...)):
    return {"tags": tag}

# GET /items/?tag=python&tag=fastapi
# Returns: {"tags": ["python", "fastapi"]}
```

### Alias Query Parameters

```python
@app.get("/items/")
async def list_items(
    item_name: str = Query(alias="item-name")
):
    return {"item_name": item_name}

# GET /items/?item-name=laptop
```

### Deprecated Query Parameters

```python
@app.get("/items/")
async def list_items(
    old_param: Optional[str] = Query(default=None, deprecated=True),
    new_param: Optional[str] = None
):
    return {"old_param": old_param, "new_param": new_param}
```

---

## 4. Request Body

### Pydantic Model as Body

```python
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class CreateItemRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    description: Optional[str] = Field(None, max_length=500)
    price: float = Field(..., gt=0)
    quantity: int = Field(default=1, ge=0)
    tags: list[str] = []
    category: str = Field(..., min_length=1)


@app.post("/items", status_code=status.HTTP_201_CREATED)
async def create_item(item: CreateItemRequest):
    return {"item": item.model_dump()}
```

### Body with embed=True

By default, FastAPI expects the body directly. With `embed=True`, it wraps in the model name:

```python
@app.post("/items")
async def create_item(item: CreateItemRequest):
    # Expects: {"name": "...", "price": 10}
    pass


@app.post("/items/", status_code=status.HTTP_201_CREATED)
async def create_item(item: CreateItemRequest = Body(..., embed=True)):
    # Expects: {"item": {"name": "...", "price": 10}}
    pass
```

### Multiple Body Parameters

```python
from pydantic import BaseModel, Field
from fastapi import Body


class UserInfo(BaseModel):
    name: str
    email: str


class AddressInfo(BaseModel):
    street: str
    city: str
    country: str


@app.post("/users/")
async def create_user(
    user: UserInfo = Body(..., embed=True),
    address: AddressInfo = Body(..., embed=True)
):
    return {"user": user, "address": address}
```

Expected JSON body:

```json
{
    "user": {
        "name": "John Doe",
        "email": "john@example.com"
    },
    "address": {
        "street": "123 Main St",
        "city": "Springfield",
        "country": "US"
    }
}
```

### Body Fields with Examples

```python
class Item(BaseModel):
    name: str = Field(
        ...,
        examples=["Laptop"],
        description="The name of the item",
        min_length=1,
        max_length=100
    )
    price: float = Field(
        ...,
        gt=0,
        examples=[999.99],
        description="The price of the item"
    )

    model_config = {
        "json_schema_extra": {
            "examples": [
                {
                    "name": "Laptop",
                    "price": 999.99,
                    "description": "A powerful laptop"
                }
            ]
        }
    }
```

---

## 5. Combined Parameters

### Path + Query + Body

```python
from pydantic import BaseModel
from typing import Optional


class UpdateItemRequest(BaseModel):
    name: Optional[str] = None
    price: Optional[float] = None
    description: Optional[str] = None


@app.put("/stores/{store_id}/items/{item_id}")
async def update_item(
    store_id: int,
    item_id: int,
    item: UpdateItemRequest,
    version: int = Query(1, ge=1),
    format: str = Query("json")
):
    return {
        "store_id": store_id,
        "item_id": item_id,
        "item": item.model_dump(exclude_unset=True),
        "version": version,
        "format": format
    }
```

### Path + Query

```python
@app.get("/users/{user_id}/posts")
async def get_user_posts(
    user_id: int,
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=50),
    status: str = Query("published", regex="^(published|draft|archived)$")
):
    return {"user_id": user_id, "skip": skip, "limit": limit, "status": status}
```

### Path + Body

```python
@app.put("/items/{item_id}")
async def update_item(
    item_id: int,
    name: str = Body(...),
    price: float = Body(...),
    description: Optional[str] = Body(None)
):
    return {"item_id": item_id, "name": name, "price": price, "description": description}
```

### Query + Body

```python
@app.post("/search")
async def search(
    query: str = Body(..., embed=True),
    page: int = Body(1, embed=True),
    filters: dict = Body({}, embed=True)
):
    return {"query": query, "page": page, "filters": filters}
```

### Everything Together

```python
class OrderItem(BaseModel):
    product_id: int
    quantity: int = Field(..., ge=1)


class CreateOrderRequest(BaseModel):
    items: list[OrderItem]
    shipping_address: str


@app.post("/users/{user_id}/orders")
async def create_order(
    user_id: int,
    order: CreateOrderRequest,
    coupon_code: Optional[str] = Query(None),
    dry_run: bool = Query(False)
):
    return {
        "user_id": user_id,
        "order": order.model_dump(),
        "coupon_code": coupon_code,
        "dry_run": dry_run
    }
```

---

## 6. Headers and Cookies

### Reading Headers

```python
from fastapi import Header
from typing import Optional


@app.get("/items/")
async def read_items(
    accept_language: Optional[str] = Header(None),
    user_agent: Optional[str] = Header(None),
    x_request_id: Optional[str] = Header(None),
    x_api_key: Optional[str] = Header(None)
):
    return {
        "accept_language": accept_language,
        "user_agent": user_agent,
        "x_request_id": x_request_id,
        "x_api_key": x_api_key
    }
```

### Headers with Aliases

```python
@app.get("/items/")
async def read_items(
    x_token: str = Header(..., alias="X-Token"),
    x_request_id: str = Header(..., alias="X-Request-ID")
):
    return {"x_token": x_token, "x_request_id": x_request_id}
```

### Reading Cookies

```python
from fastapi import Cookie
from typing import Optional


@app.get("/items/")
async def read_items(
    session_id: Optional[str] = Cookie(None),
    preferences: Optional[str] = Cookie(None)
):
    return {
        "session_id": session_id,
        "preferences": preferences
    }
```

### Setting Response Headers

```python
from fastapi import Response


@app.get("/items/")
async def read_items(response: Response):
    response.headers["X-Custom-Header"] = "custom-value"
    response.headers["Cache-Control"] = "no-cache"
    return {"items": []}
```

### Header Validation

```python
from fastapi import Header
from typing import Annotated


@app.get("/items/")
async def read_items(
    x_api_key: Annotated[str, Header(min_length=32, max_length=64)],
    x_request_id: Annotated[str, Header(pattern=r"^[a-f0-9-]{36}$")]
):
    return {"status": "ok"}
```

---

## 7. File Uploads

### Single File Upload

```python
from fastapi import File, UploadFile


@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    return {
        "filename": file.filename,
        "content_type": file.content_type,
        "size": file.size
    }
```

### Read File Content

```python
@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    contents = await file.read()
    return {"filename": file.filename, "size": len(contents)}
```

### Save File to Disk

```python
import shutil
from pathlib import Path


UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)


@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    file_path = UPLOAD_DIR / file.filename
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    return {"filename": file.filename, "path": str(file_path)}
```

### Multiple File Upload

```python
@app.post("/upload-multiple")
async def upload_files(files: list[UploadFile] = File(...)):
    results = []
    for file in files:
        results.append({
            "filename": file.filename,
            "content_type": file.content_type
        })
    return {"files": results, "count": len(results)}
```

### Upload with Form Data

```python
from fastapi import Form


@app.post("/upload-with-data")
async def upload_with_data(
    file: UploadFile = File(...),
    title: str = Form(...),
    description: str = Form(None),
    tags: list[str] = Form([])
):
    return {
        "filename": file.filename,
        "title": title,
        "description": description,
        "tags": tags
    }
```

### File Upload Validation

```python
from fastapi import HTTPException

ALLOWED_TYPES = {"image/jpeg", "image/png", "image/gif", "application/pdf"}
MAX_SIZE = 10 * 1024 * 1024  # 10MB


@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"File type {file.content_type} not allowed"
        )

    contents = await file.read()
    if len(contents) > MAX_SIZE:
        raise HTTPException(
            status_code=400,
            detail="File too large. Maximum size is 10MB"
        )

    return {"filename": file.filename, "size": len(contents)}
```

---

## 8. Form Data

### Basic Form Data

```python
from fastapi import Form


@app.post("/login")
async def login(
    username: str = Form(...),
    password: str = Form(...)
):
    return {"username": username, "authenticated": True}
```

### Form Data with Validation

```python
@app.post("/register")
async def register(
    username: str = Form(..., min_length=3, max_length=20, pattern=r"^[a-zA-Z0-9_]+$"),
    email: str = Form(...),
    password: str = Form(..., min_length=8),
    full_name: str = Form(..., min_length=1),
    age: int = Form(..., ge=13, le=120)
):
    return {
        "username": username,
        "email": email,
        "full_name": full_name,
        "age": age
    }
```

### Form Data with File

```python
from fastapi import Form, File, UploadFile


@app.post("/profile")
async def update_profile(
    username: str = Form(...),
    bio: str = Form(None),
    avatar: UploadFile = File(None)
):
    return {
        "username": username,
        "bio": bio,
        "avatar": avatar.filename if avatar else None
    }
```

### Checkbox and Boolean Fields

```python
@app.post("/preferences")
async def save_preferences(
    newsletter: bool = Form(False),
    dark_mode: bool = Form(True),
    terms_accepted: bool = Form(...)
):
    return {
        "newsletter": newsletter,
        "dark_mode": dark_mode,
        "terms_accepted": terms_accepted
    }
```

---

## 9. Multiple Response Models

### Response Model Definition

```python
from pydantic import BaseModel
from typing import Optional


class ItemResponse(BaseModel):
    id: int
    name: str
    price: float


class ItemResponseWithDetails(BaseModel):
    id: int
    name: str
    price: float
    description: Optional[str]
    created_at: str
```

### Using response_model

```python
@app.get("/items/{item_id}", response_model=ItemResponse)
async def get_item(item_id: int):
    return {"id": item_id, "name": "Laptop", "price": 999.99}
```

### response_model_exclude_unset

```python
class UpdateItem(BaseModel):
    name: Optional[str] = None
    price: Optional[float] = None


@app.patch("/items/{item_id}", response_model=ItemResponse)
async def update_item(item_id: int, item: UpdateItem):
    # Only returns fields that were explicitly set
    return item.model_dump(exclude_unset=True)
```

### response_model_exclude_defaults

```python
class User(BaseModel):
    name: str
    email: str
    is_active: bool = True


@app.get("/users/{user_id}", response_model=User)
async def get_user(user_id: int):
    return {"name": "John", "email": "john@example.com"}
    # is_active defaults to True, excluded from response


@app.get("/users/{user_id}", response_model=User, response_model_exclude_defaults=True)
async def get_user(user_id: int):
    return {"name": "John", "email": "john@example.com", "is_active": True}
    # is_active included because it was explicitly set
```

### Response Model with Different Status Codes

```python
@app.post(
    "/items",
    response_model=ItemResponse,
    status_code=status.HTTP_201_CREATED,
    responses={
        200: {"description": "Item already exists"},
        400: {"description": "Invalid input"}
    }
)
async def create_item(item: CreateItemRequest):
    existing = find_item(item.name)
    if existing:
        return existing
    return create_new(item)
```

### Filtering Response Fields

```python
class User(BaseModel):
    id: int
    name: str
    email: str
    password_hash: str
    is_active: bool


@app.get("/users/{user_id}", response_model=User)
async def get_user(user_id: int):
    return {"id": 1, "name": "John", "email": "john@example.com", "password_hash": "...", "is_active": True}
    # password_hash is included - NOT what we want


@app.get("/users/{user_id}", response_model=User, response_model_exclude={"password_hash"})
async def get_user(user_id: int):
    return {"id": 1, "name": "John", "email": "john@example.com", "password_hash": "...", "is_active": True}
    # password_hash is excluded from response
```

---

## 10. Status Codes

### Using status Module

```python
from fastapi import status


@app.post("/items", status_code=status.HTTP_201_CREATED)
async def create_item(item: CreateItemRequest):
    return item


@app.delete("/items/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_item(item_id: int):
    pass


@app.get("/items/{item_id}")
async def get_item(item_id: int):
    item = find_item(item_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Item not found"
        )
    return item
```

### Common Status Codes

| Code | Constant | Meaning |
|------|----------|---------|
| 200 | `HTTP_200_OK` | Success |
| 201 | `HTTP_201_CREATED` | Resource created |
| 204 | `HTTP_204_NO_CONTENT` | Success, no body |
| 400 | `HTTP_400_BAD_REQUEST` | Client error |
| 401 | `HTTP_401_UNAUTHORIZED` | Authentication required |
| 403 | `HTTP_403_FORBIDDEN` | Permission denied |
| 404 | `HTTP_404_NOT_FOUND` | Resource not found |
| 409 | `HTTP_409_CONFLICT` | Resource conflict |
| 422 | `HTTP_422_UNPROCESSABLE_ENTITY` | Validation error |
| 429 | `HTTP_429_TOO_MANY_REQUESTS` | Rate limit exceeded |
| 500 | `HTTP_500_INTERNAL_SERVER_ERROR` | Server error |

### HTTPException

```python
from fastapi import HTTPException


@app.get("/items/{item_id}")
async def get_item(item_id: int):
    if item_id < 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Item ID must be positive"
        )

    item = find_item(item_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Item with id {item_id} not found"
        )

    return item
```

---

## 11. Response Handling

### Using Response Class

```python
from fastapi.responses import (
    JSONResponse,
    PlainTextResponse,
    HTMLResponse,
    RedirectResponse,
    StreamingResponse,
    FileResponse
)
import io


@app.get("/json")
async def json_response():
    return JSONResponse(content={"message": "JSON response"})


@app.get("/text")
async def text_response():
    return PlainTextResponse(content="Plain text response")


@app.get("/html")
async def html_response():
    return HTMLResponse(content="<h1>Hello World</h1>")


@app.get("/redirect")
async def redirect():
    return RedirectResponse(url="https://example.com")


@app.get("/csv")
async def csv_response():
    content = "name,price\nLaptop,999\nMouse,29"
    return StreamingResponse(
        io.BytesIO(content.encode()),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=items.csv"}
    )


@app.get("/file")
async def file_response():
    return FileResponse("path/to/file.pdf", filename="document.pdf")
```

### Streaming Response

```python
async def generate_data():
    for i in range(100):
        yield f"chunk {i}\n"


@app.get("/stream")
async def stream_data():
    return StreamingResponse(
        generate_data(),
        media_type="text/plain"
    )
```

### Custom Headers

```python
@app.get("/items/{item_id}")
async def get_item(item_id: int):
    item = find_item(item_id)
    return JSONResponse(
        content=item,
        headers={
            "X-Custom-Header": "custom-value",
            "Cache-Control": "max-age=3600",
            "ETag": "abc123"
        }
    )
```

### OpenAPI Documentation

```python
@app.get(
    "/items/{item_id}",
    response_model=ItemResponse,
    summary="Get an item",
    description="Retrieve an item by its ID. Returns the full item details.",
    response_description="The item object",
    tags=["items"],
    responses={
        200: {
            "description": "Item found",
            "content": {
                "application/json": {
                    "example": {"id": 1, "name": "Laptop", "price": 999.99}
                }
            }
        },
        404: {"description": "Item not found"}
    }
)
async def get_item(item_id: int):
    return find_item(item_id)
```

---

## 12. Exercises

### Exercise 1: Book Store API

Create a complete book store API with:

- `GET /books` - List all books (with pagination)
- `POST /books` - Create a new book
- `GET /books/{book_id}` - Get a specific book
- `PUT /books/{book_id}` - Update a book
- `DELETE /books/{book_id}` - Delete a book
- `GET /authors/{author_id}/books` - Get books by author

Requirements:
- Pydantic models for request/response
- Proper status codes (201 for create, 204 for delete)
- Query parameters for filtering (genre, price range)
- Path parameter validation
- Response model with field exclusion (exclude internal fields)

### Exercise 2: File Management API

Build a file management system:

- `POST /upload` - Upload a single file (validate type and size)
- `POST /upload/multiple` - Upload multiple files
- `GET /files` - List uploaded files
- `GET /files/{file_id}` - Download a file
- `DELETE /files/{file_id}` - Delete a file

Requirements:
- Accept only images (JPEG, PNG, GIF) and PDFs
- Maximum file size: 5MB
- Return proper Content-Type headers
- Store files on disk with metadata

### Exercise 3: Auth Endpoints

Create authentication endpoints:

- `POST /auth/register` - Register with form data
- `POST /auth/login` - Login with form data
- `POST /auth/refresh` - Refresh token (header-based)
- `GET /auth/me` - Get current user (cookie-based)

Requirements:
- Validate username format and password strength
- Set session cookie on login
- Use custom headers for token refresh
- Return appropriate status codes (401, 403)

### Exercise 4: Parameter Validation

Build an API that demonstrates all parameter types:

- Path parameters with constraints
- Query parameters with defaults and validation
- Header parameters with aliases
- Cookie parameters
- Request body with nested models
- File uploads with form data

### Exercise 5: Error Handling

Implement a comprehensive error handling system:

- Custom exception classes for each error type
- Global exception handler returning consistent error format
- Validation error handler with field-level details
- 404 handler for missing resources
- 429 handler for rate limiting
- 500 handler for unexpected errors

---

## Summary

In this lesson you learned:

- All HTTP methods: GET, POST, PUT, PATCH, DELETE with decorators
- Path parameters with type conversion and constraints
- Query parameters with validation and defaults
- Request body with Pydantic models and embed option
- Combining path, query, and body parameters
- Headers and cookies (request and response)
- File uploads with type and size validation
- Form data handling
- Response models with field filtering
- Status codes and HTTPException
- Custom response classes (JSON, HTML, Streaming, File)

**Next:** [Pydantic Schemas](./03-pydantic-schemas.md) → Master data validation and serialization

---

*Last updated: June 2026*
