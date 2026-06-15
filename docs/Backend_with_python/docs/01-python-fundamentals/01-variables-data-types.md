# Variables and Data Types

> Learn Python's variable declaration, all built-in data types, type conversion, type hints, memory management, and variable scope.

**Level:** Beginner | **Time:** 2h | **Prerequisites:** None

[Back to Index](../README.md) | [Next: Operators and Strings](./02-operators-strings.md)

---

## Prerequisites

- Basic understanding of programming concepts
- Familiarity with JavaScript/Node.js (helpful but not required)

## Learning Outcomes

By the end of this section, you will be able to:

- Declare variables using Python conventions (PEP 8)
- Understand and use all Python data types: `str`, `int`, `float`, `bool`, `None`, `complex`
- Apply type hints for better code documentation
- Perform type conversion and casting safely
- Understand Python's memory management
- Manage variable scope effectively

---

## 1. Variable Declaration

In JavaScript, you declare variables with `const`, `let`, or `var`. Python uses simple assignment — no keyword needed.

```python
# JavaScript
const name = "Alice";    // Cannot reassign
let age = 30;            // Can reassign
var city = "New York";   // Function-scoped (avoid)

# Python
name = "Alice"           # No const/let/var
age = 30                 # Can reassign freely
city = "New York"        # Works the same
```

**Key Differences:**

| Feature | JavaScript | Python |
|---------|-----------|--------|
| Declaration | `const`, `let`, `var` | Direct assignment |
| Immutability | `const` prevents reassignment | No built-in const (use conventions) |
| Scope | `var` = function, `let/const` = block | Block scope (in functions/classes) |
| Naming Convention | camelCase | snake_case (PEP 8) |
| Semicolons | Required (or ASI) | Not required |
| Null values | `null`, `undefined` | `None` only |

```python
# Python naming conventions (PEP 8)
user_name = "Alice"          # snake_case for variables
MAX_SIZE = 100               # UPPER_CASE for constants
class_name = "User"          # snake_case for variables
get_user_name = lambda: None # snake_case for functions

# JavaScript equivalent
# userName = "Alice";          // camelCase
# const MAX_SIZE = 100;        // UPPER_CASE for constants
# getUserName = () => null;    // camelCase for functions
```

## 2. Dynamic Typing with Type Hints

Python is dynamically typed — you don't declare types. But Python 3.5+ supports type hints for documentation and tooling.

```python
# Dynamic typing (no type declaration)
name = "Alice"        # str
age = 30              # int
price = 19.99         # float
is_active = True      # bool

# Type hints (optional, for documentation)
name: str = "Alice"
age: int = 30
price: float = 19.99
is_active: bool = True

# Type hints don't enforce types — they're just hints
age: int = "thirty"   # This runs but is wrong!
print(age)            # Output: "thirty"

# Using type hints in functions
def greet(name: str) -> str:
    return f"Hello, {name}"

# JavaScript equivalent (no type hints in vanilla JS)
# function greet(name) {
#     return `Hello, ${name}`;
# }

# TypeScript equivalent (with types)
# function greet(name: string): string {
#     return `Hello, ${name}`;
# }
```

**Type Hint Syntax:**

```python
from typing import List, Dict, Tuple, Optional, Union, Any

# Basic types
x: int = 10
y: float = 10.5
z: str = "hello"
flag: bool = True

# Collections
scores: List[int] = [90, 85, 92]
user: Dict[str, str] = {"name": "Alice", "email": "alice@example.com"}
point: Tuple[int, int] = (10, 20)
unique: set[int] = {1, 2, 3}

# Optional (can be None)
middle_name: Optional[str] = None  # Equivalent to: str | None

# Union (multiple types)
value: Union[int, str] = 42        # Equivalent to: int | str

# Any (any type)
anything: Any = "could be anything"

# No return value
def log_message(msg: str) -> None:
    print(msg)
```

## 3. All Data Types

### Strings (`str`)

```python
# Creating strings
single = 'Hello'
double = "Hello"
triple = """Multi-line
string"""
raw = r"C:\new\folder"      # Raw string (no escape)
unicode_str = "\u0041\u0042\u0043"  # ABC in Unicode
byte_str = b"Hello bytes"   # Bytes string

# String operations
name = "Alice"
print(len(name))            # 5
print(name.upper())         # ALICE
print(name.lower())         # alice
print(name + " Bob")        # Alice Bob
print(name * 3)             # AliceAliceAlice
print("l" in name)          # True
```

### Integers (`int`)

```python
# Integers (arbitrary precision in Python!)
age = 30
negative = -100
large = 10**100            # Python handles this!
hex_val = 0xFF             # 255
oct_val = 0o17             # 15
bin_val = 0b1010           # 10

# Type check
print(type(age))           # <class 'int'>

# JavaScript comparison
# JS: Number.MAX_SAFE_INTEGER = 9007199254740991
# Python: No limit! Can be arbitrarily large.

# Integer division
print(7 // 2)             # 3 (floor division)
print(7 % 2)              # 1 (modulo)
print(2 ** 10)            # 1024 (power)
```

### Floats (`float`)

```python
price = 19.99
scientific = 3.14e2        # 314.0 (scientific notation)
negative = -0.001

# Precision issue (same as JS)
print(0.1 + 0.2)          # 0.30000000000000004

# Check for float equality with tolerance
import math
print(math.isclose(0.1 + 0.2, 0.3))  # True

# Float methods
print(float("inf"))        # infinity
print(float("-inf"))       # negative infinity
print(float("nan"))       # not a number
print(math.isnan(float("nan")))  # True
```

### Booleans (`bool`)

```python
is_active = True
is_deleted = False

# Bool is subclass of int
print(True + True)         # 2
print(True * 10)           # 10
print(False + 1)           # 1

# Truthy and Falsy values
# Falsy: None, False, 0, 0.0, 0j, "", (), {}, set(), range(0), []
# Everything else is Truthy

# Converting to bool
print(bool(1))             # True
print(bool(0))             # False
print(bool("hello"))       # True
print(bool(""))            # False
print(bool([]))            # False
print(bool([1, 2]))        # True
```

### None

```python
# None is Python's null/undefined
result = None

# Check with 'is' (not ==)
if result is None:
    print("No result")

# JavaScript comparison
# JS: null and undefined are different
# Python: None is the only null value
# Use 'is' operator for None checks (not ==)
```

### Complex Numbers

```python
# Complex numbers (Python has built-in support!)
z1 = 3 + 4j
z2 = complex(3, 4)

print(z1.real)             # 3.0
print(z1.imag)             # 4.0
print(abs(z1))             # 5.0 (magnitude)

# JavaScript: No built-in complex number type
# Would need a library or manual implementation
```

## 4. Type Conversion and Casting

```python
# Implicit type conversion (automatic)
result = 10 + 3.14    # int + float = float (13.14)

# Explicit type casting
int_val = int("42")       # 42
float_val = float("3.14") # 3.14
str_val = str(42)         # "42"
bool_val = bool(1)        # True
list_val = list("abc")    # ['a', 'b', 'c']
tuple_val = tuple([1,2,3]) # (1, 2, 3)
set_val = set([1,1,2,2])  # {1, 2}

# Error cases
# int("3.14")   -> ValueError (not a pure integer)
# int("hello")  -> ValueError
# int(None)     -> TypeError

# Safe conversion pattern
def safe_int(value, default=0):
    try:
        return int(value)
    except (ValueError, TypeError):
        return default

print(safe_int("3.14"))    # ValueError caught, returns 0
print(safe_int("42"))      # 42
print(safe_int(None))      # TypeError caught, returns 0

# JavaScript comparison
# JS: parseInt("3.14") -> 3 (truncates, doesn't error)
# JS: Number("3.14") -> 3.14
# JS: Boolean(0) -> false
# Python is stricter — int("3.14") raises an error
```

## 5. Memory Management

```python
import sys

# Python uses reference counting + garbage collection
a = [1, 2, 3]
b = a                  # Both reference same list
print(sys.getrefcount(a))  # Reference count (2+1 from getrefcount)

# sys.getsizeof() shows memory usage
print(sys.getsizeof(42))           # 28 bytes (int)
print(sys.getsizeof(3.14))         # 24 bytes (float)
print(sys.getsizeof("hello"))      # 54 bytes (str)
print(sys.getsizeof([1, 2, 3]))    # 88 bytes (list)
print(sys.getsizeof((1, 2, 3)))    # 64 bytes (tuple - smaller!)
print(sys.getsizeof({1: 'a'}))     # 232 bytes (dict)
```

## 6. Variable Scope

```python
# Global scope
global_var = "I'm global"

def my_function():
    # Local scope
    local_var = "I'm local"
    print(global_var)    # Can read global
    print(local_var)     # Can read local

my_function()
print(global_var)        # Works
# print(local_var)       # NameError! Not accessible

# Using global keyword (avoid when possible)
counter = 0

def increment():
    global counter
    counter += 1

increment()
print(counter)           # 1

# Enclosing scope (closures)
def outer():
    message = "Hello"

    def inner():
        print(message)    # Can access enclosing scope

    inner()

outer()                   # Prints "Hello"
```

---

## Exercises

### Exercise 1: Type Identification

Write a function `identify_type(value)` that returns the type name of a value as a string.

```python
def identify_type(value):
    """Return the type name of a value."""
    return type(value).__name__

print(identify_type(42))        # "int"
print(identify_type("hello"))   # "str"
print(identify_type(3.14))      # "float"
print(identify_type(None))      # "NoneType"
print(identify_type([1, 2]))    # "list"
```

### Exercise 2: Safe Type Converter

Write a function `safe_convert(value, to_type, default=None)` that safely converts a value to the target type, returning the default if conversion fails.

```python
def safe_convert(value, to_type, default=None):
    """Convert value to target type safely."""
    try:
        return to_type(value)
    except (ValueError, TypeError):
        return default

print(safe_convert("42", int))           # 42
print(safe_convert("hello", int))        # None
print(safe_convert("3.14", float))       # 3.14
print(safe_convert("True", bool))        # True
print(safe_convert("abc", int, 0))       # 0
```

### Exercise 3: Variable Swapping

Swap the values of two variables without using a temporary variable.

```python
x, y = 10, 20
x, y = y, x
print(f"x={x}, y={y}")   # x=20, y=10
```

---

## Interview Questions

1. **What is the difference between `is` and `==` in Python?**
   - `is` checks identity (same object in memory)
   - `==` checks equality (same value)

2. **Why does Python not have `++` or `--` operators?**
   - Python uses `+= 1` instead. Integers are immutable, so `x++` would create a new object, which is misleading.

3. **What are Python's built-in numeric types?**
   - `int` (arbitrary precision), `float` (double precision), `complex`

4. **How does Python handle memory management?**
   - Reference counting + generational garbage collector + memory pool

5. **What is the difference between `None`, `0`, `""`, and `[]` in Python?**
   - All are "falsy" but represent different concepts: absence of value, zero, empty string, empty list.

---

## Next Steps

- Read [Operators and Strings](./02-operators-strings.md) to continue learning

[Back to Index](../README.md)
