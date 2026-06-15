# Functions and Modules

> Master Python functions with parameters, closures, recursion, type annotations, and modular code organization with imports, packages, and virtual environments.

**Level:** Beginner | **Time:** 3h | **Prerequisites:** [Dictionaries and Control Flow](./04-dictionaries-control-flow.md)

[Back to Index](../README.md) | [Previous: Dictionaries and Control Flow](./04-dictionaries-control-flow.md) | [Next: File Handling and Errors](./06-file-handling-errors.md)

---

## Prerequisites

- Understanding of control flow (if/else, loops)
- Familiarity with data types and collections

## Learning Outcomes

By the end of this section, you will be able to:

- Define functions with positional, keyword, and default parameters
- Use `*args` and `**kwargs` for flexible function signatures
- Write lambda functions and use map/filter/reduce
- Understand closures and recursion
- Add type annotations and docstrings
- Import modules and create packages
- Manage virtual environments with pip and venv

---

## 1. Functions

### 1.1 Function Definition

```python
# Basic function
def greet():
    print("Hello!")

greet()  # Hello!

# Function with parameters
def greet(name):
    print(f"Hello, {name}!")

greet("Alice")  # Hello, Alice!

# Function with return value
def add(a, b):
    return a + b

result = add(3, 5)
print(result)  # 8

# Multiple return values (tuple)
def get_stats(numbers):
    return min(numbers), max(numbers), sum(numbers) / len(numbers)

minimum, maximum, average = get_stats([1, 2, 3, 4, 5])

# Docstrings
def multiply(a, b):
    """
    Multiply two numbers.

    Args:
        a: First number
        b: Second number

    Returns:
        Product of a and b
    """
    return a * b

print(multiply.__doc__)
```

### 1.2 Parameters and Arguments

```python
# Positional arguments
def greet(first, last):
    return f"Hello, {first} {last}!"

print(greet("Alice", "Smith"))  # Hello, Alice Smith!

# Keyword arguments
print(greet(last="Smith", first="Alice"))  # Same result

# Mix positional and keyword (positional must come first)
def greet(title, first, last):
    return f"Hello, {title} {first} {last}!"

print(greet("Ms.", last="Smith", first="Alice"))  # Hello, Ms. Alice Smith!
```

### 1.3 Default Parameters

```python
# Default parameter values
def greet(name, greeting="Hello"):
    return f"{greeting}, {name}!"

print(greet("Alice"))            # Hello, Alice!
print(greet("Alice", "Hi"))     # Hi, Alice!

# Multiple defaults
def power(base, exp=2):
    return base ** exp

print(power(3))      # 9
print(power(3, 3))   # 27

# Common pattern: mutable default argument (DANGER!)
def add_item(item, lst=[]):  # BAD! List is created once
    lst.append(item)
    return lst

print(add_item("apple"))     # ['apple']
print(add_item("banana"))    # ['apple', 'banana'] — WRONG!

# Correct approach
def add_item(item, lst=None):
    if lst is None:
        lst = []
    lst.append(item)
    return lst

print(add_item("apple"))     # ['apple']
print(add_item("banana"))    # ['banana'] — Correct!
```

### 1.4 *args and **kwargs

```python
# *args — variable positional arguments (tuple)
def sum_all(*args):
    print(type(args))  # <class 'tuple'>
    return sum(args)

print(sum_all(1, 2, 3, 4, 5))  # 15

# **kwargs — variable keyword arguments (dict)
def print_info(**kwargs):
    print(type(kwargs))  # <class 'dict'>
    for key, value in kwargs.items():
        print(f"{key}: {value}")

print_info(name="Alice", age=30, city="NYC")

# Combined with regular parameters
def function(a, b, *args, **kwargs):
    print(f"a: {a}, b: {b}")
    print(f"args: {args}")
    print(f"kwargs: {kwargs}")

function(1, 2, 3, 4, x=5, y=6)
# a: 1, b: 2
# args: (3, 4)
# kwargs: {'x': 5, 'y': 6}

# Keyword-only arguments (after *)
def create_user(name, *, email, age):
    return {"name": name, "email": email, "age": age}

user = create_user("Alice", email="alice@example.com", age=30)
# create_user("Alice", "alice@example.com", 30)  # TypeError!

# Unpacking arguments
def add(a, b, c):
    return a + b + c

nums = [1, 2, 3]
print(add(*nums))  # 6

config = {"a": 1, "b": 2, "c": 3}
print(add(**config))  # 6
```

### 1.5 Return Values

```python
# Single return
def square(n):
    return n ** 2

# Multiple returns (tuple)
def min_max(numbers):
    return min(numbers), max(numbers)

lo, hi = min_max([3, 1, 4, 1, 5, 9])

# Return early
def classify(age):
    if age < 0:
        return None  # Early return
    if age < 18:
        return "Minor"
    return "Adult"

# No return (returns None implicitly)
def log(message):
    print(message)
    # Implicit return None

result = log("Hello")
print(result)  # None
```

### 1.6 Lambda Functions

```python
# Lambda (anonymous function)
square = lambda x: x ** 2
print(square(5))  # 25

# Multiple parameters
add = lambda a, b: a + b
print(add(3, 5))  # 8

# Lambda is most useful with higher-order functions
numbers = [1, 2, 3, 4, 5]
squared = list(map(lambda x: x**2, numbers))
print(squared)  # [1, 4, 9, 16, 25]

evens = list(filter(lambda x: x % 2 == 0, numbers))
print(evens)  # [2, 4]

# Sorting with lambda
students = [("Alice", 90), ("Bob", 80), ("Charlie", 95)]
students.sort(key=lambda s: s[1], reverse=True)
print(students)  # [('Charlie', 95), ('Alice', 90), ('Bob', 80)]

# When to use lambda vs def
# Lambda: simple, one-line expressions
# def: complex logic, multiple statements, need docstring
```

### 1.7 Higher-Order Functions: map, filter, reduce

```python
# map() — apply function to each element
numbers = [1, 2, 3, 4, 5]
squared = list(map(lambda x: x**2, numbers))
print(squared)  # [1, 4, 9, 16, 25]

# With multiple iterables
a = [1, 2, 3]
b = [4, 5, 6]
sums = list(map(lambda x, y: x + y, a, b))
print(sums)  # [5, 7, 9]

# filter() — keep elements where function returns True
numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
evens = list(filter(lambda x: x % 2 == 0, numbers))
print(evens)  # [2, 4, 6, 8, 10]

# reduce() — reduce iterable to single value
from functools import reduce
numbers = [1, 2, 3, 4, 5]
total = reduce(lambda acc, x: acc + x, numbers)
print(total)  # 15

# reduce with initial value
total = reduce(lambda acc, x: acc + x, numbers, 100)
print(total)  # 115

# sorted() with key
words = ["banana", "apple", "cherry", "date"]
sorted_by_length = sorted(words, key=len)
print(sorted_by_length)  # ['date', 'apple', 'banana', 'cherry']

# any() and all()
numbers = [2, 4, 6, 8]
print(all(x % 2 == 0 for x in numbers))  # True (all even)
print(any(x > 5 for x in numbers))       # True (some > 5)
```

### 1.8 Closures

```python
# Closure: inner function remembers enclosing scope
def outer(msg):
    def inner():
        print(f"Message: {msg}")
    return inner

hello = outer("Hello")
hello()  # Message: Hello
hello()  # Message: Hello (remembers msg)

# Practical use: counter
def make_counter(start=0):
    count = [start]  # Use list to allow mutation in closure
    def counter():
        count[0] += 1
        return count[0]
    return counter

counter = make_counter()
print(counter())  # 1
print(counter())  # 2
print(counter())  # 3

# Practical use: multiplier
def make_multiplier(factor):
    def multiplier(x):
        return x * factor
    return multiplier

double = make_multiplier(2)
triple = make_multiplier(3)
print(double(5))   # 10
print(triple(5))   # 15
```

### 1.9 Recursion

```python
# Basic recursion
def factorial(n):
    """Calculate factorial recursively."""
    if n <= 1:  # Base case
        return 1
    return n * factorial(n - 1)  # Recursive case

print(factorial(5))  # 120

# Fibonacci sequence
def fibonacci(n):
    """Return nth Fibonacci number."""
    if n <= 1:
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)

# print(fibonacci(10))  # 55 (slow for large n)

# Memoized Fibonacci (much faster)
from functools import lru_cache

@lru_cache(maxsize=None)
def fib_memo(n):
    if n <= 1:
        return n
    return fib_memo(n - 1) + fib_memo(n - 2)

print(fib_memo(100))  # 354224848179261915075 (instant!)

# Tree traversal
def tree_sum(node):
    """Sum all values in a binary tree."""
    if node is None:
        return 0
    return node["value"] + tree_sum(node["left"]) + tree_sum(node["right"])
```

### 1.10 Type Annotations

```python
# Basic annotations
def add(a: int, b: int) -> int:
    return a + b

# Complex annotations
from typing import List, Dict, Optional, Callable

def process_items(items: List[str], callback: Callable[[str], str]) -> List[str]:
    return [callback(item) for item in items]

def get_user(user_id: int) -> Optional[Dict[str, str]]:
    if user_id == 1:
        return {"name": "Alice"}
    return None

# Type aliases
Vector = List[float]
Matrix = List[Vector]

def dot_product(a: Vector, b: Vector) -> float:
    return sum(x * y for x, y in zip(a, b))
```

### 1.11 Docstrings

```python
def calculate_bmi(weight: float, height: float) -> str:
    """
    Calculate Body Mass Index (BMI).

    Args:
        weight: Weight in kilograms (kg)
        height: Height in meters (m)

    Returns:
        String indicating BMI category:
        - "Underweight" if BMI < 18.5
        - "Normal weight" if 18.5 <= BMI < 25
        - "Overweight" if 25 <= BMI < 30
        - "Obese" if BMI >= 30

    Raises:
        ValueError: If height is zero or negative

    Examples:
        >>> calculate_bmi(70, 1.75)
        'Normal weight'
        >>> calculate_bmi(90, 1.75)
        'Overweight'
    """
    if height <= 0:
        raise ValueError("Height must be positive")

    bmi = weight / (height ** 2)

    if bmi < 18.5:
        return "Underweight"
    elif bmi < 25:
        return "Normal weight"
    elif bmi < 30:
        return "Overweight"
    else:
        return "Obese"
```

---

## 2. Modules and Packages

### 2.1 Import Statements

```python
# Import entire module
import math
print(math.sqrt(16))  # 4.0

# Import specific item
from math import sqrt, pi
print(sqrt(16))  # 4.0
print(pi)        # 3.141592653589793

# Import with alias
import numpy as np
from datetime import datetime as dt

# Import all (avoid — namespace pollution)
from math import *

# Selective import
from math import (sqrt, pi, e)
```

### 2.2 Standard Library Modules

```python
# os — Operating system interface
import os
print(os.getcwd())           # Current directory
print(os.listdir('.'))       # List files
os.makedirs("new_dir", exist_ok=True)  # Create directory

# sys — System-specific parameters
import sys
print(sys.version)           # Python version
print(sys.path)              # Module search path
print(sys.platform)          # Operating system

# datetime — Date and time
from datetime import datetime, timedelta
now = datetime.now()
print(now.strftime("%Y-%m-%d %H:%M:%S"))
tomorrow = now + timedelta(days=1)

# json — JSON encoding/decoding
import json
data = {"name": "Alice", "age": 30}
json_str = json.dumps(data, indent=2)
parsed = json.loads(json_str)

# re — Regular expressions
import re
pattern = r'\d+'
numbers = re.findall(pattern, "I have 3 cats and 5 dogs")

# random — Random number generation
import random
print(random.randint(1, 10))     # Random integer 1-10
print(random.choice([1, 2, 3]))  # Random element
print(random.random())           # Random float 0-1

# collections — Specialized containers
from collections import Counter, defaultdict, namedtuple, deque

# itertools — Iterator tools
import itertools
print(list(itertools.permutations([1, 2, 3])))
print(list(itertools.combinations([1, 2, 3], 2)))

# functools — Higher-order functions
from functools import reduce, lru_cache, partial

# pathlib — Object-oriented paths
from pathlib import Path
p = Path(".")
print(p.glob("*.py"))  # Find Python files
```

### 2.3 Creating Modules

```python
# math_utils.py
"""A simple math utilities module."""

PI = 3.14159

def add(a, b):
    """Add two numbers."""
    return a + b

def subtract(a, b):
    """Subtract b from a."""
    return a - b

def multiply(a, b):
    """Multiply two numbers."""
    return a * b

def circle_area(radius):
    """Calculate circle area."""
    return PI * radius ** 2

class Calculator:
    """A simple calculator class."""

    def __init__(self):
        self.result = 0

    def add(self, value):
        self.result += value
        return self

    def subtract(self, value):
        self.result -= value
        return self

    def get_result(self):
        return self.result

# Using the module
import math_utils
print(math_utils.add(3, 5))
print(math_utils.PI)

from math_utils import add, subtract
print(add(3, 5))

from math_utils import Calculator
calc = Calculator()
calc.add(5).add(3).subtract(2)
print(calc.get_result())  # 6
```

### 2.4 Creating Packages

```
mypackage/
    __init__.py
    math_tools.py
    string_tools.py
    utils/
        __init__.py
        file_utils.py
        date_utils.py
```

```python
# mypackage/__init__.py
"""My package."""
from .math_tools import add, subtract
from .string_tools import capitalize_words

# mypackage/math_tools.py
def add(a, b):
    return a + b

def subtract(a, b):
    return a - b

# mypackage/string_tools.py
def capitalize_words(s):
    return " ".join(word.capitalize() for word in s.split())

# mypackage/utils/__init__.py
from .file_utils import read_file, write_file
from .date_utils import get_current_date

# mypackage/utils/file_utils.py
def read_file(path):
    with open(path) as f:
        return f.read()

def write_file(path, content):
    with open(path, 'w') as f:
        f.write(content)

# mypackage/utils/date_utils.py
from datetime import datetime

def get_current_date():
    return datetime.now().strftime("%Y-%m-%d")

# Using the package
import mypackage
print(mypackage.add(3, 5))

from mypackage import subtract
print(subtract(10, 3))

from mypackage.utils import read_file, get_current_date
print(get_current_date())
```

### 2.5 `__name__ == "__main__"`

```python
# mymodule.py
"""Module documentation."""

def main():
    """Main function."""
    print("Running as main script")

def helper():
    """Helper function."""
    print("Helper function")

# This code only runs when script is executed directly
if __name__ == "__main__":
    main()
    # When imported, __name__ is 'mymodule'
    # When run directly, __name__ is '__main__'
```

### 2.6 pip and Virtual Environments

```bash
# pip commands
pip install requests            # Install package
pip install requests==2.28.0    # Install specific version
pip install --upgrade requests  # Upgrade package
pip uninstall requests          # Uninstall package
pip list                        # List installed packages
pip show requests               # Show package info
pip freeze                      # List with versions (for requirements.txt)
pip freeze > requirements.txt   # Save dependencies

# Virtual environments
python -m venv myenv            # Create virtual environment
source myenv/bin/activate       # Activate (macOS/Linux)
myenv\Scripts\activate          # Activate (Windows)
deactivate                      # Deactivate

# Using virtual environments
python -m venv venv
source venv/bin/activate
pip install flask requests sqlalchemy
pip freeze > requirements.txt

# New environment setup
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### 2.7 requirements.txt

```txt
# requirements.txt
flask==2.3.2
requests>=2.28.0
sqlalchemy>=1.4.0,<2.0.0
python-dotenv==1.0.0
pytest>=7.0.0
black>=23.0.0  # Code formatter
mypy>=1.0.0    # Type checker

# Install all
# pip install -r requirements.txt

# Generate
# pip freeze > requirements.txt
```

---

## Practice Exercises

```python
# Exercise 1: Decorator
def timer(func):
    """Time a function execution."""
    import time
    def wrapper(*args, **kwargs):
        start = time.time()
        result = func(*args, **kwargs)
        end = time.time()
        print(f"{func.__name__} took {end - start:.4f}s")
        return result
    return wrapper

@timer
def slow_function():
    import time
    time.sleep(1)

# Exercise 2: Curry Function
def curry(func):
    """Curry a function."""
    import inspect
    params = inspect.signature(func).parameters

    def curried(*args):
        if len(args) >= len(params):
            return func(*args)
        return lambda *more: curried(*args, *more)

    return curried

@curry
def add(a, b, c):
    return a + b + c

print(add(1)(2)(3))  # 6
print(add(1, 2)(3))  # 6

# Exercise 3: Memoization
def memoize(func):
    """Memoize function results."""
    cache = {}
    def wrapper(*args):
        if args not in cache:
            cache[args] = func(*args)
        return cache[args]
    return wrapper

@memoize
def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)

# Exercise 4: Composition
def compose(*funcs):
    """Compose multiple functions."""
    return reduce(lambda f, g: lambda x: f(g(x)), funcs)

add_one = lambda x: x + 1
double = lambda x: x * 2
square = lambda x: x ** 2

composed = compose(square, double, add_one)
print(composed(3))  # (3+1)*2 = 64

# Exercise 5: Retry Decorator
def retry(max_attempts=3, exceptions=(Exception,)):
    """Retry function on exception."""
    def decorator(func):
        def wrapper(*args, **kwargs):
            for attempt in range(max_attempts):
                try:
                    return func(*args, **kwargs)
                except exceptions as e:
                    if attempt == max_attempts - 1:
                        raise
                    print(f"Attempt {attempt + 1} failed: {e}")
        return wrapper
    return decorator

@retry(max_attempts=3, exceptions=(ConnectionError,))
def unreliable_api():
    import random
    if random.random() < 0.5:
        raise ConnectionError("Connection failed")
    return "Success!"
```

---

## Interview Questions

1. **What is the difference between `*args` and `**kwargs`?**
   - `*args` collects positional arguments as a tuple
   - `**kwargs` collects keyword arguments as a dict

2. **Why are mutable default arguments dangerous?**
   - They're created once at function definition, not each call
   - Use `None` and create inside function

3. **What is a closure and when would you use one?**
   - Inner function that remembers enclosing scope
   - Use for data encapsulation, callbacks, decorators

4. **How does Python pass arguments (by value or reference)?**
   - "Pass by object reference" — references are passed, but immutable objects can't be modified

5. **What is the difference between `return` and `yield`?**
   - `return` exits function, `yield` produces value and pauses (generator)

6. **What is the difference between a module and a package?**
   - Module: single .py file
   - Package: directory with `__init__.py`

7. **What does `if __name__ == "__main__"` do?**
   - Checks if script is run directly (not imported)

8. **How do you avoid circular imports?**
   - Use local imports, restructure code, or use dependency injection

9. **What is the difference between `import` and `from ... import`?**
   - `import module` — import whole module, access via `module.func`
   - `from module import func` — import specific name, use directly

10. **What are namespace packages (PEP 420)?**
    - Packages without `__init__.py` — allow split packages across directories

---

*Next: [File Handling and Errors](./06-file-handling-errors.md)*
