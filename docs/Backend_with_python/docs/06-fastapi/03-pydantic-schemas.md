# Pydantic Schemas

> Data validation and serialization

**Level:** Advanced | **Time:** 3h

[Back to Index](../README.md) | [Previous: Routing](./02-routing-requests.md)

---

## Table of Contents

1. [What is Pydantic](#1-what-is-pydantic)
2. [BaseModel Basics](#2-basemodel-basics)
3. [Field Validation](#3-field-validation)
4. [Field Types](#4-field-types)
5. [Nested Models](#5-nested-models)
6. [Model Inheritance](#6-model-inheritance)
7. [Computed Fields](#7-computed-fields)
8. [Custom Validators](#8-custom-validators)
9. [Model Configuration](#9-model-configuration)
10. [Response Models](#10-response-models)
11. [Example Values](#11-example-values)
12. [Model Dumps](#12-model-dumps)
13. [Exercises](#13-exercises)

---

## 1. What is Pydantic

Pydantic is a Python library for data validation using type annotations. It enforces types at runtime and provides friendly error messages when validation fails.

### Why Pydantic

- **Type safety**: Catch errors at runtime, not in production
- **Automatic serialization**: Convert between Python objects and JSON
- **Documentation**: Auto-generate OpenAPI schemas
- **IDE support**: Full autocompletion and type checking
- **Performance**: Pydantic v2 uses Rust core (pydantic-core) for speed

### Pydantic v1 vs v2

```python
# Pydantic v1 (old - deprecated)
from pydantic import BaseModel, validator

class User(BaseModel):
    name: str

    @validator("name")
    def validate_name(cls, v):
        return v.title()

# Pydantic v2 (current)
from pydantic import BaseModel, field_validator

class User(BaseModel):
    name: str

    @field_validator("name")
    @classmethod
    def validate_name(cls, v):
        return v.title()
```

Key v2 changes:
- `@validator` → `@field_validator`
- `@root_validator` → `@model_validator`
- `dict()` → `model_dump()`
- `json()` → `model_dump_json()`
- `.parse_obj()` → `.model_validate()`
- `.parse_raw()` → `.model_validate_json()`

---

## 2. BaseModel Basics

### Defining a Model

```python
from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class User(BaseModel):
    id: int
    name: str
    email: str
    is_active: bool = True
    created_at: datetime
    bio: Optional[str] = None
```

### Creating Instances

```python
# From keyword arguments
user = User(id=1, name="John", email="john@example.com", created_at="2024-01-15T10:00:00")

# From dictionary
user_dict = {"id": 1, "name": "John", "email": "john@example.com", "created_at": "2024-01-15T10:00:00"}
user = User(**user_dict)

# From dictionary using model_validate
user = User.model_validate(user_dict)

# From JSON string using model_validate_json
user_json = '{"id": 1, "name": "John", "email": "john@example.com", "created_at": "2024-01-15T10:00:00"}'
user = User.model_validate_json(user_json)
```

### Accessing Fields

```python
user = User(id=1, name="John", email="john@example.com", created_at="2024-01-15T10:00:00")

print(user.name)           # "John"
print(user.email)          # "john@example.com"
print(user.is_active)      # True (default value)
print(user.bio)            # None (default value)
```

### Immutability

```python
# Pydantic v2 models are mutable by default
user.name = "Jane"  # This works

# To make immutable
class ImmutableUser(BaseModel):
    model_config = {"frozen": True}
    name: str
    email: str

user = ImmutableUser(name="John", email="john@example.com")
user.name = "Jane"  # Raises ValidationError
```

---

## 3. Field Validation

### Using Field()

```python
from pydantic import BaseModel, Field
from typing import Optional


class Product(BaseModel):
    name: str = Field(
        ...,
        min_length=1,
        max_length=100,
        description="The product name",
        examples=["Laptop"]
    )
    price: float = Field(
        ...,
        gt=0,
        le=10000,
        description="The product price",
        examples=[999.99]
    )
    quantity: int = Field(
        default=0,
        ge=0,
        description="Available quantity"
    )
    description: Optional[str] = Field(
        default=None,
        max_length=1000,
        description="Product description"
    )
```

### Field Constraints

```python
# String constraints
Field(..., min_length=1)          # minimum characters
Field(..., max_length=100)        # maximum characters
Field(..., pattern=r"^[a-z]+$")   # regex pattern

# Numeric constraints
Field(..., gt=0)          # greater than
Field(..., ge=0)          # greater than or equal
Field(..., lt=100)        # less than
Field(..., le=100)        # less than or equal
Field(..., multiple_of=5) # must be multiple

# List constraints
Field(..., min_length=1)   # at least 1 item
Field(..., max_length=10)  # at most 10 items
```

### Field Aliases

```python
class APIResponse(BaseModel):
    user_id: int = Field(alias="userId")
    user_name: str = Field(alias="userName")
    is_active: bool = Field(alias="isActive", default=True)

    model_config = {"populate_by_name": True}

# Can create with aliases
response = APIResponse(userId=1, userName="John")

# Or with field names (if populate_by_name=True)
response = APIResponse(user_id=1, user_name="John")
```

### Field Metadata

```python
class User(BaseModel):
    name: str = Field(
        ...,
        title="User Name",
        description="The full name of the user",
        examples=["John Doe"],
        json_schema_extra={"custom_key": "custom_value"}
    )
```

---

## 4. Field Types

### Basic Types

```python
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Set, Tuple
from datetime import datetime, date, time
from decimal import Decimal
from enum import Enum
from uuid import UUID
from pathlib import Path
from ipaddress import IPv4Address, IPv6Address


class AllTypes(BaseModel):
    # Strings
    name: str
    bio: Optional[str] = None

    # Numbers
    age: int
    price: float
    exact_price: Decimal
    score: int = Field(ge=0, le=100)

    # Boolean
    is_active: bool

    # Date/Time
    created_at: datetime
    birth_date: date
    wake_time: time

    # UUID
    id: UUID

    # Collections
    tags: List[str]
    metadata: Dict[str, any]
    unique_tags: Set[str]
    coordinates: Tuple[float, float]

    # Path
    file_path: Path

    # IP
    ip_address: IPv4Address
```

### String Types

```python
from pydantic import BaseModel, Field


class StringTypes(BaseModel):
    # Regular string
    name: str

    # Constrained string
    username: str = Field(min_length=3, max_length=20, pattern=r"^[a-zA-Z0-9_]+$")

    # Email (requires pydantic[email])
    email: EmailStr

    # URL (requires pydantic[email])
    website: HttpUrl

    # NameEmail
    contact: NameEmail
```

### Numeric Types

```python
from pydantic import BaseModel, Field
from typing import Annotated
from pydantic import Field as PydanticField


class NumericTypes(BaseModel):
    # Integers
    age: int
    positive_int: Annotated[int, Field(gt=0)]
    non_negative: Annotated[int, Field(ge=0)]
    small_int: Annotated[int, Field(ge=-100, le=100)]

    # Floats
    price: float
    percentage: Annotated[float, Field(ge=0, le=100)]

    # Decimal (for precise calculations)
    exact_price: Decimal
    tax_rate: Decimal = Field(decimal_places=4)
```

### Enum Types

```python
from enum import Enum


class Color(str, Enum):
    RED = "red"
    GREEN = "green"
    BLUE = "blue"


class Priority(int, Enum):
    LOW = 1
    MEDIUM = 2
    HIGH = 3


class Task(BaseModel):
    name: str
    color: Color
    priority: Priority


task = Task(name="Fix bug", color=Color.RED, priority=Priority.HIGH)
print(task.color)  # Color.RED
print(task.color.value)  # "red"
```

---

## 5. Nested Models

### Basic Nesting

```python
from pydantic import BaseModel
from typing import List, Optional


class Address(BaseModel):
    street: str
    city: str
    state: str
    zip_code: str
    country: str = "US"


class User(BaseModel):
    name: str
    email: str
    address: Address
    billing_address: Optional[Address] = None


# Create with nested model
user = User(
    name="John",
    email="john@example.com",
    address={
        "street": "123 Main St",
        "city": "Springfield",
        "state": "IL",
        "zip_code": "62701"
    }
)
```

### Nested Lists

```python
class Tag(BaseModel):
    name: str
    color: str = "gray"


class Post(BaseModel):
    title: str
    content: str
    tags: List[Tag]


post = Post(
    title="Hello",
    content="World",
    tags=[
        {"name": "python", "color": "blue"},
        {"name": "fastapi", "color": "green"}
    ]
)
```

### Deep Nesting

```python
class Country(BaseModel):
    name: str
    code: str


class State(BaseModel):
    name: str
    country: Country


class City(BaseModel):
    name: str
    state: State


class Address(BaseModel):
    street: str
    city: City


class User(BaseModel):
    name: str
    address: Address


# Deeply nested creation
user = User(
    name="John",
    address={
        "street": "123 Main St",
        "city": {
            "name": "Springfield",
            "state": {
                "name": "Illinois",
                "country": {
                    "name": "United States",
                    "code": "US"
                }
            }
        }
    }
)
```

### Recursive Models

```python
from typing import Optional, List


class TreeNode(BaseModel):
    value: str
    children: List["TreeNode"] = []


# Self-referencing model
tree = TreeNode(
    value="root",
    children=[
        TreeNode(value="child1", children=[
            TreeNode(value="grandchild1"),
            TreeNode(value="grandchild2")
        ]),
        TreeNode(value="child2")
    ]
)
```

---

## 6. Model Inheritance

### Basic Inheritance

```python
from pydantic import BaseModel, Field
from typing import Optional


class BaseUser(BaseModel):
    id: int
    email: str
    created_at: datetime


class UserCreate(BaseUser):
    password: str = Field(..., min_length=8)


class UserResponse(BaseUser):
    name: str
    is_active: bool = True


class UserAdmin(BaseUser):
    role: str = "admin"
    permissions: List[str] = []
```

### Multi-Level Inheritance

```python
class BaseModel:
    id: int


class TimestampMixin:
    created_at: datetime
    updated_at: Optional[datetime] = None


class SoftDeleteMixin:
    is_deleted: bool = False
    deleted_at: Optional[datetime] = None


class User(TimestampMixin, SoftDeleteMixin, BaseModel):
    name: str
    email: str


class Product(TimestampMixin, BaseModel):
    name: str
    price: float
```

### Override Fields in Subclass

```python
class BaseItem(BaseModel):
    name: str
    price: float = Field(..., gt=0)
    description: Optional[str] = None


class DiscountItem(BaseItem):
    price: float = Field(..., gt=0, le=100)  # Override with stricter constraint
    discount_percent: float = Field(..., ge=0, le=100)


class FreeItem(BaseItem):
    price: float = 0  # Override to always be 0
```

### Mixin Pattern

```python
from pydantic import BaseModel, Field
from typing import List


class ValidationMixin:
    """Add common validation patterns"""
    model_config = {"str_strip_whitespace": True}


class PaginationMixin:
    """Add pagination fields"""
    page: int = Field(default=1, ge=1)
    per_page: int = Field(default=10, ge=1, le=100)
    total: int = Field(default=0, ge=0)


class ListResponse(ValidationMixin, PaginationMixin, BaseModel):
    data: List[dict]
    page: int
    per_page: int
    total: int
```

---

## 7. Computed Fields

### Basic Computed Fields

```python
from pydantic import BaseModel, Field, computed_field
from typing import Optional


class User(BaseModel):
    first_name: str
    last_name: str
    email: str
    birth_date: date

    @computed_field
    @property
    def full_name(self) -> str:
        return f"{self.first_name} {self.last_name}"

    @computed_field
    @property
    def age(self) -> int:
        today = date.today()
        return today.year - self.birth_date.year - (
            (today.month, today.day) < (self.birth_date.month, self.birth_date.day)
        )


user = User(
    first_name="John",
    last_name="Doe",
    email="john@example.com",
    birth_date="1990-01-15"
)

print(user.full_name)  # "John Doe"
print(user.age)        # 34
```

### Computed Fields in Serialization

```python
class Product(BaseModel):
    name: str
    price: float
    quantity: int

    @computed_field
    @property
    def total_value(self) -> float:
        return self.price * self.quantity


product = Product(name="Laptop", price=999.99, quantity=5)
print(product.model_dump())
# {
#     "name": "Laptop",
#     "price": 999.99,
#     "quantity": 5,
#     "total_value": 4999.95
# }
```

### Computed Fields with Conditions

```python
class Order(BaseModel):
    items: List[dict]
    discount_code: Optional[str] = None
    tax_rate: float = 0.1

    @computed_field
    @property
    def subtotal(self) -> float:
        return sum(item["price"] * item["quantity"] for item in self.items)

    @computed_field
    @property
    def discount_amount(self) -> float:
        if self.discount_code == "SAVE20":
            return self.subtotal * 0.2
        elif self.discount_code == "SAVE10":
            return self.subtotal * 0.1
        return 0.0

    @computed_field
    @property
    def tax_amount(self) -> float:
        return (self.subtotal - self.discount_amount) * self.tax_rate

    @computed_field
    @property
    def total(self) -> float:
        return self.subtotal - self.discount_amount + self.tax_amount
```

### Cached Computed Fields

```python
from pydantic import BaseModel, computed_field
import hashlib


class Document(BaseModel):
    content: str
    title: str

    @computed_field
    @property
    def content_hash(self) -> str:
        return hashlib.sha256(self.content.encode()).hexdigest()

    @computed_field
    @property
    def word_count(self) -> int:
        return len(self.content.split())

    model_config = {"cache_strings": True}
```

---

## 8. Custom Validators

### field_validator (Pydantic v2)

```python
from pydantic import BaseModel, field_validator, model_validator


class User(BaseModel):
    email: str
    password: str
    confirm_password: str

    @field_validator("email")
    @classmethod
    def validate_email(cls, v):
        if "@" not in v:
            raise ValueError("Invalid email format")
        return v.lower()

    @field_validator("password")
    @classmethod
    def validate_password(cls, v):
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters")
        if not any(c.isupper() for c in v):
            raise ValueError("Password must contain an uppercase letter")
        if not any(c.isdigit() for c in v):
            raise ValueError("Password must contain a digit")
        return v

    @model_validator(mode="after")
    def check_passwords_match(self):
        if self.password != self.confirm_password:
            raise ValueError("Passwords do not match")
        return self
```

### Before and After Validators

```python
class User(BaseModel):
    name: str
    email: str

    @field_validator("name", mode="before")
    @classmethod
    def clean_name(cls, v):
        if isinstance(v, str):
            return v.strip()
        return v

    @field_validator("name", mode="after")
    @classmethod
    def format_name(cls, v):
        return v.title()

    @field_validator("email", mode="before")
    @classmethod
    def clean_email(cls, v):
        if isinstance(v, str):
            return v.strip().lower()
        return v
```

### Multiple Validators

```python
class Product(BaseModel):
    name: str
    price: float
    tags: List[str]

    @field_validator("name")
    @classmethod
    def validate_name(cls, v):
        v = v.strip()
        if len(v) < 2:
            raise ValueError("Name must be at least 2 characters")
        return v

    @field_validator("price")
    @classmethod
    def validate_price(cls, v):
        if v <= 0:
            raise ValueError("Price must be positive")
        return round(v, 2)

    @field_validator("tags", mode="before")
    @classmethod
    def normalize_tags(cls, v):
        if isinstance(v, str):
            return [tag.strip().lower() for tag in v.split(",")]
        return [tag.strip().lower() for tag in v]

    @field_validator("tags")
    @classmethod
    def validate_tags(cls, v):
        if len(v) > 10:
            raise ValueError("Maximum 10 tags allowed")
        return list(set(v))  # Remove duplicates
```

### Context Validators

```python
from pydantic import BaseModel, field_validator, ValidationInfo


class User(BaseModel):
    username: str
    email: str

    @field_validator("email")
    @classmethod
    def validate_email(cls, v, info: ValidationInfo):
        if info.context and info.context.get("strict_mode"):
            if not v.endswith("@company.com"):
                raise ValueError("In strict mode, only company emails allowed")
        return v


# Usage with context
user = User(username="john", email="john@gmail.com")
user = User.model_validate(
    {"username": "john", "email": "john@gmail.com"},
    context={"strict_mode": True}
)
```

---

## 9. Model Configuration

### Basic Configuration

```python
from pydantic import BaseModel


class User(BaseModel):
    name: str
    email: str
    age: int

    model_config = {
        "str_strip_whitespace": True,
        "str_min_length": 1,
        "validate_default": True,
        "extra": "forbid",
        " frozen": False,
        "populate_by_name": True,
        "use_enum_values": True,
        "validate_assignment": True,
    }
```

### Configuration Options

| Option | Default | Description |
|--------|---------|-------------|
| `str_strip_whitespace` | False | Strip whitespace from strings |
| `str_min_length` | 1 | Minimum string length |
| `validate_default` | False | Validate default values |
| `extra` | "ignore" | "allow", "forbid", or "ignore" extra fields |
| `frozen` | False | Make model immutable |
| `populate_by_name` | False | Allow field name or alias |
| `use_enum_values` | False | Use enum values instead of enum instances |
| `validate_assignment` | False | Validate on attribute assignment |
| `from_attributes` | False | Enable ORM mode |
| `json_schema_extra` | None | Extra JSON schema properties |

### JSON Schema Customization

```python
class User(BaseModel):
    name: str
    email: str
    age: int

    model_config = {
        "json_schema_extra": {
            "examples": [
                {
                    "name": "John Doe",
                    "email": "john@example.com",
                    "age": 30
                }
            ],
            "title": "User Schema",
            "description": "A user model for the API",
        }
    }
```

### Arbitrary Types

```python
from pydantic import BaseModel
import numpy as np


class Model(BaseModel):
    vector: np.ndarray

    model_config = {"arbitrary_types_allowed": True}


model = Model(vector=np.array([1.0, 2.0, 3.0]))
```

### Custom JSON Encoders

```python
from pydantic import BaseModel
from datetime import datetime
import json


class Event(BaseModel):
    name: str
    date: datetime


event = Event(name="Conference", date=datetime.now())

# Custom serialization
json_str = event.model_dump_json(indent=2)
```

---

## 10. Response Models

### Basic Response Model

```python
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()


class User(BaseModel):
    id: int
    name: str
    email: str
    password_hash: str  # Internal field


class UserResponse(BaseModel):
    id: int
    name: str
    email: str


@app.get("/users/{user_id}", response_model=UserResponse)
async def get_user(user_id: int):
    return {"id": user_id, "name": "John", "email": "john@example.com", "password_hash": "xxx"}
```

### Response Model with Exclude

```python
class User(BaseModel):
    id: int
    name: str
    email: str
    is_active: bool = True
    created_at: datetime


@app.get("/users/{user_id}", response_model=User, response_model_exclude={"created_at"})
async def get_user(user_id: int):
    return {"id": user_id, "name": "John", "email": "john@example.com", "created_at": datetime.now()}
```

### Multiple Response Models

```python
class SuccessResponse(BaseModel):
    data: dict
    message: str


class ErrorResponse(BaseModel):
    error: str
    detail: str


@app.post(
    "/items",
    response_model=SuccessResponse,
    responses={
        400: {"model": ErrorResponse, "description": "Bad request"},
        409: {"model": ErrorResponse, "description": "Conflict"}
    }
)
async def create_item(item: CreateItemRequest):
    try:
        result = create_item_in_db(item)
        return SuccessResponse(data=result, message="Item created")
    except ConflictError:
        raise HTTPException(status_code=409, detail="Item already exists")
```

### Response Model with List

```python
from typing import List


class UserResponse(BaseModel):
    id: int
    name: str
    email: str


class UserListResponse(BaseModel):
    data: List[UserResponse]
    total: int
    page: int
    per_page: int


@app.get("/users", response_model=UserListResponse)
async def list_users(page: int = 1, per_page: int = 10):
    users = get_users(page, per_page)
    return UserListResponse(
        data=users,
        total=100,
        page=page,
        per_page=per_page
    )
```

---

## 11. Example Values

### Using Field Examples

```python
from pydantic import BaseModel, Field


class User(BaseModel):
    name: str = Field(..., examples=["John Doe"])
    email: str = Field(..., examples=["john@example.com"])
    age: int = Field(..., examples=[30], ge=0, le=150)
    bio: str = Field(default="", examples=["Software developer"])
```

### Using model_config Examples

```python
class User(BaseModel):
    name: str
    email: str
    age: int

    model_config = {
        "json_schema_extra": {
            "examples": [
                {
                    "name": "John Doe",
                    "email": "john@example.com",
                    "age": 30
                },
                {
                    "name": "Jane Smith",
                    "email": "jane@example.com",
                    "age": 25
                }
            ]
        }
    }
```

### OpenAPI Examples

```python
from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI()


class CreateUserRequest(BaseModel):
    name: str = Field(
        ...,
        examples=["John Doe"],
        json_schema_extra={"example": "John Doe"}
    )
    email: str = Field(
        ...,
        examples=["john@example.com"],
        json_schema_extra={"example": "john@example.com"}
    )


@app.post(
    "/users",
    responses={
        201: {
            "description": "User created successfully",
            "content": {
                "application/json": {
                    "example": {
                        "id": 1,
                        "name": "John Doe",
                        "email": "john@example.com"
                    }
                }
            }
        }
    }
)
async def create_user(user: CreateUserRequest):
    return {"id": 1, "name": user.name, "email": user.email}
```

---

## 12. Model Dumps

### model_dump()

```python
from pydantic import BaseModel
from datetime import datetime


class User(BaseModel):
    id: int
    name: str
    email: str
    created_at: datetime


user = User(id=1, name="John", email="john@example.com", created_at=datetime.now())

# Basic dump
data = user.model_dump()
print(data)
# {'id': 1, 'name': 'John', 'email': 'john@example.com', 'created_at': datetime(2024, 1, 15, 10, 0)}

# With JSON serialization
json_str = user.model_dump_json()
print(json_str)
# '{"id":1,"name":"John","email":"john@example.com","created_at":"2024-01-15T10:00:00"}'
```

### Exclude Fields

```python
# Exclude specific fields
data = user.model_dump(exclude={"email", "created_at"})
print(data)
# {'id': 1, 'name': 'John'}

# Exclude unset fields (only include explicitly set values)
class UpdateUser(BaseModel):
    name: str | None = None
    email: str | None = None

update = UpdateUser(name="Jane")
data = update.model_dump(exclude_unset=True)
print(data)
# {'name': 'Jane'}
```

### Include Fields

```python
data = user.model_dump(include={"id", "name"})
print(data)
# {'id': 1, 'name': 'John'}
```

### Nested Model Dumps

```python
class Address(BaseModel):
    street: str
    city: str


class User(BaseModel):
    name: str
    address: Address


user = User(name="John", address=Address(street="123 Main St", city="Springfield"))

# Dump nested model
data = user.model_dump()
print(data)
# {'name': 'John', 'address': {'street': '123 Main St', 'city': 'Springfield'}}

# Dump with depth
data = user.model_dump(depth=1)
print(data)
# {'name': 'John', 'address': Address(street='123 Main St', city='Springfield')}
```

### Custom Serialization

```python
from pydantic import BaseModel, field_serializer


class User(BaseModel):
    name: str
    password: str

    @field_serializer("password")
    def serialize_password(self, v):
        return "***"


user = User(name="John", password="secret123")
print(user.model_dump())
# {'name': 'John', 'password': '***'}
```

---

## 13. Exercises

### Exercise 1: User Registration Schema

Create a complete user registration schema with:

- Username: 3-20 characters, alphanumeric + underscore
- Email: valid email format
- Password: min 8 chars, uppercase, lowercase, digit, special char
- Confirm password: must match password
- Age: optional, 13-150
- Bio: optional, max 500 characters
- Terms accepted: must be True

Include computed field for `password_strength` score.

### Exercise 2: Product Catalog

Build a product catalog schema system:

- `ProductCreate`: name, description, price, category, tags
- `ProductUpdate`: all fields optional
- `ProductResponse`: includes id, created_at, updated_at
- `ProductListResponse`: paginated list with metadata
- Nested models: Category, Price (amount, currency)
- Computed fields: discounted_price, is_on_sale

### Exercise 3: API Response Wrappers

Create a standardized API response system:

- `SuccessResponse`: wraps any data with status and message
- `ErrorResponse`: error code, message, details list
- `PaginatedResponse`: data, total, page, per_page, has_next, has_prev
- Generic response model using TypeVar

### Exercise 4: Complex Validation

Build schemas with complex validation rules:

- Credit card number: Luhn algorithm validation
- Phone number: international format with country code
- Address: conditional validation based on country
- Date range: end_date must be after start_date
- At least one of multiple optional fields must be provided

### Exercise 5: Model Inheritance Hierarchy

Create a schema hierarchy for an e-commerce system:

- `BaseProduct`: common fields for all products
- `PhysicalProduct`: extends with weight, dimensions
- `DigitalProduct`: extends with file_size, download_url
- `VariantProduct`: extends with variants (size, color)
- Mixin for audit fields (created_at, updated_at, created_by)

---

## Summary

In this lesson you learned:

- Pydantic v2 provides type-safe validation using Python type hints
- BaseModel is the foundation for all data schemas
- Field() provides constraints like min_length, gt, pattern
- Nested models handle complex data structures
- Model inheritance enables reusable schema patterns
- Computed fields derive values from other fields
- @field_validator and @model_validator add custom validation logic
- model_config controls model behavior (frozen, extra, str_strip_whitespace)
- response_model in FastAPI controls API response shape
- model_dump() and model_dump_json() serialize models to dict/JSON

**Next:** [Dependency Injection](./04-dependency-injection.md) → Manage dependencies cleanly in FastAPI

---

*Last updated: June 2026*
