# Type Hinting & Dataclasses

> Write clearer, safer Python code with static type hints and clean data representations — critical for large backend codebases.

**Level:** Intermediate | **Time:** 2.5h | **Prerequisites:** Async Programming

[Back to Index](./00-index.md) | [Previous: Async Programming](./03-async-programming.md) | [Next: Comprehensions & Patterns](./05-comprehensions-patterns.md)

---

## Prerequisites

- Understanding of Python classes and objects
- Familiarity with function signatures
- Basic knowledge of Python's `typing` module

## Learning Outcomes

By the end of this section, you will be able to:

- Add type hints to variables, functions, and classes
- Use `Optional`, `Union`, `List`, `Dict`, `TypeVar`, and `Generic`
- Define structural types with `Protocol`
- Create typed dictionaries with `TypedDict`
- Build dataclasses with `@dataclass`, `Field`, frozen mode, inheritance, and `__post_init__`
- Compare dataclasses with Pydantic models for validation

---

# Type Hinting (Detailed)

Type hints improve code readability and help catch bugs early. They're especially valuable in large codebases and when working with teams.

## 1.1 Basic Type Hints

```python
# Variable annotations
name: str = "John"
age: int = 30
height: float = 5.9
is_active: bool = True

# Function annotations
def greet(name: str) -> str:
    return f"Hello, {name}"

def add(a: int, b: int) -> int:
    return a + b
```

## 1.2 typing Module Types

```python
from typing import List, Dict, Tuple, Set, Optional, Union, Any

# Lists
numbers: List[int] = [1, 2, 3]
names: List[str] = ["Alice", "Bob"]

# Dictionaries
user: Dict[str, Any] = {"name": "John", "age": 30}
scores: Dict[str, int] = {"math": 95, "science": 88}

# Tuples
point: Tuple[int, int] = (10, 20)
mixed: Tuple[str, int, bool] = ("hello", 42, True)

# Sets
unique_numbers: Set[int] = {1, 2, 3}

# Optional (can be the type or None)
def find_user(user_id: int) -> Optional[str]:
    if user_id > 0:
        return "Found"
    return None

# Union (can be multiple types)
def process(value: Union[int, str]) -> str:
    return str(value)
```

## 1.3 TypeVar and Generics

```python
from typing import TypeVar, Generic, List

T = TypeVar('T')

class Stack(Generic[T]):
    def __init__(self) -> None:
        self._items: List[T] = []
    
    def push(self, item: T) -> None:
        self._items.append(item)
    
    def pop(self) -> T:
        return self._items.pop()

# Usage
int_stack: Stack[int] = Stack()
int_stack.push(1)
int_stack.push(2)

str_stack: Stack[str] = Stack()
str_stack.push("hello")

# Multiple type variables
K = TypeVar('K')
V = TypeVar('V')

class Mapping(Generic[K, V]):
    def __init__(self) -> None:
        self._data: Dict[K, V] = {}
    
    def set(self, key: K, value: V) -> None:
        self._data[key] = value
    
    def get(self, key: K) -> Optional[V]:
        return self._data.get(key)
```

## 1.4 Protocol (Structural Typing)

```python
from typing import Protocol

class Drawable(Protocol):
    def draw(self) -> None: ...

class Circle:
    def draw(self) -> None:
        print("Drawing circle")

class Square:
    def draw(self) -> None:
        print("Drawing square")

def draw_shape(shape: Drawable) -> None:
    shape.draw()

# Both work because they implement the draw method
draw_shape(Circle())  # OK
draw_shape(Square())  # OK
```

## 1.5 Literal Types

```python
from typing import Literal

def set_status(status: Literal["active", "inactive", "pending"]) -> None:
    print(f"Status set to {status}")

set_status("active")  # OK
set_status("invalid")  # Error

# Combining with Union
Direction = Literal["north", "south", "east", "west"]

def move(direction: Direction) -> None:
    print(f"Moving {direction}")
```

## 1.6 TypedDict

```python
from typing import TypedDict

class UserDict(TypedDict):
    name: str
    age: int
    email: str
    is_active: bool

def process_user(user: UserDict) -> str:
    return f"{user['name']} is {user['age']} years old"

# Usage
user: UserDict = {
    "name": "John",
    "age": 30,
    "email": "john@example.com",
    "is_active": True
}
print(process_user(user))
```

## 1.7 Callable Types

```python
from typing import Callable, Awaitable

# Function that takes a callable
def apply_operation(x: int, y: int, operation: Callable[[int, int], int]) -> int:
    return operation(x, y)

add = lambda a, b: a + b
multiply = lambda a, b: a * b

print(apply_operation(5, 3, add))      # 8
print(apply_operation(5, 3, multiply))  # 15

# Async callable
async def async_add(a: int, b: int) -> int:
    return a + b

async def apply_async(func: Callable[[int, int], Awaitable[int]], a: int, b: int) -> int:
    return await func(a, b)
```

## 1.8 Return Type Hints

```python
from typing import List, Optional, Tuple

# Returning multiple types
def get_user_info(user_id: int) -> Tuple[str, int, bool]:
    return ("John", 30, True)

# Returning None explicitly
def log_message(message: str) -> None:
    print(message)

# Returning complex types
def get_users() -> List[Dict[str, Any]]:
    return [{"name": "John", "age": 30}]

# Generator return type
from typing import Generator

def fibonacci() -> Generator[int, None, None]:
    a, b = 0, 1
    while True:
        yield a
        a, b = b, a + b
```

## 1.9 Python 3.10+ Syntax (X | Y)

```python
# Python 3.10+ union syntax
def process(value: int | str) -> str:
    return str(value)

# Optional equivalent
def find_item(item_id: int) -> str | None:
    if item_id > 0:
        return "Found"
    return None

# Complex types
def get_data() -> list[int] | dict[str, int]:
    return [1, 2, 3]

# Type alias (Python 3.12+)
type Point = tuple[int, int]
type Vector = list[float]
```

## 1.10 Backend Use Cases

### API Response Models

```python
from typing import TypedDict, Optional
from datetime import datetime

class APIResponse(TypedDict):
    status: str
    data: Optional[dict]
    error: Optional[str]
    timestamp: datetime

def create_response(
    status: str,
    data: dict = None,
    error: str = None
) -> APIResponse:
    return {
        "status": status,
        "data": data,
        "error": error,
        "timestamp": datetime.now()
    }
```

### Database Models

```python
from dataclasses import dataclass
from typing import Optional

@dataclass
class User:
    id: int
    name: str
    email: str
    age: Optional[int] = None
    is_active: bool = True

def create_user(name: str, email: str, age: int = None) -> User:
    return User(
        id=generate_id(),
        name=name,
        email=email,
        age=age
    )
```

### Service Layer

```python
from typing import Protocol, List, Optional

class UserRepository(Protocol):
    def get_by_id(self, user_id: int) -> Optional[User]: ...
    def get_all(self) -> List[User]: ...
    def create(self, user: User) -> User: ...
    def update(self, user: User) -> User: ...
    def delete(self, user_id: int) -> bool: ...

class UserService:
    def __init__(self, repo: UserRepository) -> None:
        self.repo = repo
    
    def get_user(self, user_id: int) -> Optional[User]:
        return self.repo.get_by_id(user_id)
```

---

# Dataclasses (Detailed)

Dataclasses provide a decorator and functions for automatically generating special methods like `__init__`, `__repr__`, `__eq__`, etc.

## 2.1 @dataclass Decorator

```python
from dataclasses import dataclass

@dataclass
class User:
    name: str
    email: str
    age: int
    is_active: bool = True

# Automatically generates __init__, __repr__, __eq__, etc.
user = User("John", "john@example.com", 30)
print(user)  # User(name='John', email='john@example.com', age=30, is_active=True)
print(user == User("John", "john@example.com", 30))  # True
```

## 2.2 Field Customization

```python
from dataclasses import dataclass, field
from typing import List

@dataclass
class Team:
    name: str
    members: List[str] = field(default_factory=list)
    max_size: int = field(default=10, compare=False)
    
    def add_member(self, member: str) -> None:
        if len(self.members) < self.max_size:
            self.members.append(member)

team = Team("Engineering")
team.add_member("Alice")
team.add_member("Bob")
print(team)  # Team(name='Engineering', members=['Alice', 'Bob'], max_size=10)
```

**Field options:**
- `default`: Default value for the field
- `default_factory`: Factory function for mutable defaults
- `repr`: Include in repr string
- `eq`: Include in equality comparison
- `order`: Include in ordering comparisons
- `hash`: Include in hash
- `init`: Include in __init__

## 2.3 Default Values

```python
from dataclasses import dataclass, field
from typing import Dict
from datetime import datetime

@dataclass
class Product:
    name: str
    price: float
    created_at: datetime = field(default_factory=datetime.now)
    tags: List[str] = field(default_factory=list)
    metadata: Dict[str, any] = field(default_factory=dict)
    
    # Computed field (not stored)
    @property
    def formatted_price(self) -> str:
        return f"${self.price:.2f}"

product = Product("Laptop", 999.99)
print(product.created_at)  # Current datetime
print(product.formatted_price)  # $999.99
```

## 2.4 frozen=True (Immutable)

```python
@dataclass(frozen=True)
class Point:
    x: float
    y: float
    
    def distance_to(self, other: 'Point') -> float:
        return ((self.x - other.x) ** 2 + (self.y - other.y) ** 2) ** 0.5

point = Point(1.0, 2.0)
# point.x = 5.0  # Raises FrozenInstanceError

# Can be used as dictionary keys
points = {Point(1, 2): "origin", Point(3, 4): "other"}
```

## 2.5 Inheritance

```python
from dataclasses import dataclass, field

@dataclass
class Vehicle:
    make: str
    model: str
    year: int

@dataclass
class Car(Vehicle):
    num_doors: int = 4
    is_electric: bool = False

@dataclass
class Truck(Vehicle):
    payload_capacity: float = 1000.0
    num_axles: int = 2

car = Car("Toyota", "Camry", 2023, num_doors=4)
truck = Truck("Ford", "F-150", 2023, payload_capacity=2000.0)

print(car)   # Car(make='Toyota', model='Camry', year=2023, num_doors=4, is_electric=False)
print(truck) # Truck(make='Ford', model='F-150', year=2023, payload_capacity=2000.0, num_axles=2)
```

## 2.6 __post_init__

```python
from dataclasses import dataclass, field
from typing import List

@dataclass
class Order:
    items: List[str]
    tax_rate: float = 0.1
    
    # Computed after initialization
    total: float = field(init=False)
    item_count: int = field(init=False)
    
    def __post_init__(self):
        """Called after __init__ to compute derived values."""
        self.item_count = len(self.items)
        # Simulate price calculation
        prices = {"item1": 10.0, "item2": 20.0, "item3": 15.0}
        subtotal = sum(prices.get(item, 0) for item in self.items)
        self.total = subtotal * (1 + self.tax_rate)

order = Order(["item1", "item2", "item3"])
print(f"Items: {order.item_count}")  # 3
print(f"Total: ${order.total:.2f}")  # $55.00
```

## 2.7 slots=True

```python
@dataclass(slots=True)
class Point:
    x: float
    y: float

# Uses __slots__ for memory efficiency
# Faster attribute access
# Cannot add arbitrary attributes

point = Point(1.0, 2.0)
# point.z = 3.0  # Raises AttributeError
```

## 2.8 Pydantic Models Preview

```python
from pydantic import BaseModel, validator
from typing import Optional, List
from datetime import datetime

class UserBase(BaseModel):
    name: str
    email: str
    age: int
    
    @validator('age')
    def age_must_be_positive(cls, v):
        if v < 0:
            raise ValueError('Age must be positive')
        return v

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int
    created_at: datetime
    is_active: bool = True
    
    class Config:
        orm_mode = True

# Usage with validation
user = UserCreate(name="John", email="john@example.com", age=30, password="secret")
print(user.dict())  # Serialized to dict
```

## 2.9 vs Regular Classes

| Feature | Dataclass | Regular Class |
|---------|-----------|---------------|
| __init__ | Auto-generated | Manual |
| __repr__ | Auto-generated | Manual |
| __eq__ | Auto-generated | Manual |
| Type hints | Required | Optional |
| Immutability | frozen=True | Manual |
| Memory | slots=True option | __slots__ manual |
| Validation | __post_init__ | Manual |

---

## Exercises

1. **Type-Hinted API** — Add comprehensive type hints to an existing REST API codebase.
2. **Generic Repository** — Create a generic repository class using `TypeVar` and `Generic` for different entity types.
3. **Protocol-Based DI** — Implement dependency injection using `Protocol` for testability.
4. **Dataclass Models** — Build a set of dataclass models for an e-commerce system with inheritance and validation.
5. **Pydantic vs Dataclasses** — Create the same API models using both dataclasses and Pydantic, comparing the trade-offs.
6. **TypedDict Schema** — Define `TypedDict` schemas for a complex nested API response.

---

## Interview Questions

1. What is the difference between `Optional[X]` and `Union[X, None]`?
2. How do TypeVars work with generics?
3. What is structural typing (Protocol)?
4. When should you use TypedDict vs dataclasses?
5. How do type hints affect runtime performance?
6. What methods are auto-generated by `@dataclass`?
7. How do you handle mutable default values in dataclasses?

---

[Back to Index](./00-index.md) | [Previous: Async Programming](./03-async-programming.md) | [Next: Comprehensions & Patterns](./05-comprehensions-patterns.md)
