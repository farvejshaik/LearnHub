# Dictionaries and Control Flow

> Master Python dictionaries with methods, comprehensions, and advanced patterns, plus complete control flow with if/elif/else, loops, and the match statement.

**Level:** Beginner | **Time:** 2.5h | **Prerequisites:** [Lists, Tuples, and Sets](./03-lists-tuples-sets.md)

[Back to Index](../README.md) | [Previous: Lists, Tuples, and Sets](./03-lists-tuples-sets.md) | [Next: Functions and Modules](./05-functions-modules.md)

---

## Prerequisites

- Understanding of lists, tuples, and sets
- Basic programming logic

## Learning Outcomes

By the end of this section, you will be able to:

- Create and manipulate dictionaries using all built-in methods
- Write dictionary comprehensions for data transformation
- Work with nested dictionaries and merging strategies
- Use `defaultdict` and `Counter` for specialized tasks
- Implement conditional logic with if/elif/else and ternary operators
- Use the match statement for pattern matching (Python 3.10+)
- Control loop execution with for, while, break, continue, and else

---

## 1. Dictionaries

### 1.1 Creating Dictionaries

```python
# Empty dict
empty = {}
empty = dict()

# Dict with values
user = {
    "name": "Alice",
    "age": 30,
    "email": "alice@example.com"
}

# From keyword arguments
user = dict(name="Alice", age=30, email="alice@example.com")

# From list of tuples
user = dict([("name", "Alice"), ("age", 30)])

# From zip
keys = ["name", "age", "email"]
values = ["Alice", 30, "alice@example.com"]
user = dict(zip(keys, values))

# Dict comprehension
squares = {x: x**2 for x in range(6)}
print(squares)  # {0: 0, 1: 1, 2: 4, 3: 9, 4: 16, 5: 25}
```

### 1.2 Dictionary Methods

```python
user = {"name": "Alice", "age": 30, "email": "alice@example.com"}

# --- Accessing ---
print(user["name"])           # "Alice" (KeyError if missing)
print(user.get("name"))      # "Alice"
print(user.get("phone"))     # None (no error)
print(user.get("phone", "N/A"))  # "N/A" (default value)

# --- Adding/Updating ---
user["phone"] = "123-456-7890"      # Add new key
user["age"] = 31                     # Update existing key
user.update({"age": 32, "city": "NYC"})  # Update multiple

# --- Removing ---
del user["phone"]                    # Remove by key (KeyError if missing)
popped = user.pop("email")          # Remove and return value
popped = user.pop("phone", None)    # Remove with default (no error)
last = user.popitem()               # Remove and return last item as tuple
user.clear()                        # Empty the dict

# --- Searching ---
user = {"name": "Alice", "age": 30}
print("name" in user)               # True (checks keys)
print("Alice" in user.values())     # True (checks values)

# --- Iterating ---
user = {"name": "Alice", "age": 30, "email": "alice@example.com"}

for key in user:                    # Iterate keys
    print(key)

for key in user.keys():             # Explicit keys
    print(key)

for value in user.values():         # Iterate values
    print(value)

for key, value in user.items():     # Iterate key-value pairs
    print(f"{key}: {value}")

# --- Copying ---
copy = user.copy()                  # Shallow copy
import copy
deep = copy.deepcopy(user)          # Deep copy

# --- Other Methods ---
print(len(user))                    # 3
print(dict.fromkeys(["a", "b"], 0))  # {'a': 0, 'b': 0}
print(user.setdefault("name", "Unknown"))  # "Alice" (doesn't overwrite)
print(user.setdefault("phone", "N/A"))     # "N/A" (adds default)
```

### 1.3 Dictionary Comprehensions

```python
# Basic comprehension
squares = {x: x**2 for x in range(10)}
print(squares)  # {0: 0, 1: 1, 2: 4, ...}

# With condition
evens = {x: x**2 for x in range(10) if x % 2 == 0}
print(evens)  # {0: 0, 2: 4, 4: 16, 6: 36, 8: 64}

# Swap keys and values
original = {"a": 1, "b": 2, "c": 3}
swapped = {v: k for k, v in original.items()}
print(swapped)  # {1: "a", 2: "b", 3: "c"}

# Filter by value
prices = {"apple": 1.0, "banana": 0.5, "cherry": 2.0, "date": 3.0}
expensive = {k: v for k, v in prices.items() if v > 1.5}
print(expensive)  # {"cherry": 2.0, "date": 3.0}

# Transform values
lowered = {k: v.lower() for k, v in {"Hello": "WORLD", "Foo": "BAR"}.items()}
print(lowered)  # {"Hello": "world", "Foo": "bar"}
```

### 1.4 Nested Dictionaries

```python
# Nested dictionary structure
company = {
    "engineering": {
        "name": "Engineering",
        "employees": {
            "alice": {"age": 30, "role": "Senior Dev"},
            "bob": {"age": 25, "role": "Junior Dev"}
        }
    },
    "marketing": {
        "name": "Marketing",
        "employees": {
            "charlie": {"age": 35, "role": "Manager"}
        }
    }
}

# Access nested values
print(company["engineering"]["employees"]["alice"]["age"])  # 30

# Safely access nested values
def deep_get(d, keys, default=None):
    """Safely get nested dictionary value."""
    for key in keys:
        if isinstance(d, dict):
            d = d.get(key, default)
        else:
            return default
    return d

print(deep_get(company, ["engineering", "employees", "alice", "age"]))  # 30
print(deep_get(company, ["engineering", "employees", "eve", "age"]))    # None

# Flatten nested dict
def flatten_dict(d, parent_key="", sep="."):
    """Flatten nested dictionary."""
    items = []
    for k, v in d.items():
        new_key = f"{parent_key}{sep}{k}" if parent_key else k
        if isinstance(v, dict):
            items.extend(flatten_dict(v, new_key, sep).items())
        else:
            items.append((new_key, v))
    return dict(items)

flat = flatten_dict(company)
print(flat)
# {'engineering.name': 'Engineering', 'engineering.employees.alice.age': 30, ...}
```

### 1.5 Merging Dictionaries

```python
# Method 1: unpacking (Python 3.5+)
dict1 = {"a": 1, "b": 2}
dict2 = {"b": 3, "c": 4}
merged = {**dict1, **dict2}
print(merged)  # {"a": 1, "b": 3, "c": 4}

# Method 2: union operator (Python 3.9+)
merged = dict1 | dict2
print(merged)  # {"a": 1, "b": 3, "c": 4}

# Method 3: update()
merged = dict1.copy()
merged.update(dict2)
print(merged)  # {"a": 1, "b": 3, "c": 4}

# Deep merge (for nested dicts)
def deep_merge(dict1, dict2):
    """Deep merge two dictionaries."""
    result = dict1.copy()
    for key, value in dict2.items():
        if key in result and isinstance(result[key], dict) and isinstance(value, dict):
            result[key] = deep_merge(result[key], value)
        else:
            result[key] = value
    return result

d1 = {"a": {"x": 1}, "b": 2}
d2 = {"a": {"y": 2}, "c": 3}
print(deep_merge(d1, d2))  # {"a": {"x": 1, "y": 2}, "b": 2, "c": 3}
```

### 1.6 defaultdict and Counter

```python
from collections import defaultdict, Counter

# defaultdict with int (for counting)
word_count = defaultdict(int)
for word in "hello world hello python world hello":
    word_count[word] += 1
print(dict(word_count))  # {'hello': 3, 'world': 2, 'python': 1}

# defaultdict with list (for grouping)
grouped = defaultdict(list)
for fruit in ["apple", "banana", "cherry", "avocado", "blueberry", "cantaloupe"]:
    grouped[fruit[0]].append(fruit)
print(dict(grouped))
# {'a': ['apple', 'avocado'], 'b': ['banana', 'blueberry'], 'c': ['cherry', 'cantaloupe']}

# Counter
text = "hello world hello python world hello"
counter = Counter(text.split())
print(counter)  # Counter({'hello': 3, 'world': 2, 'python': 1})

# Most common
print(counter.most_common(2))  # [('hello', 3), ('world', 2)]

# Arithmetic with counters
a = Counter({"x": 5, "y": 3})
b = Counter({"x": 2, "z": 4})
print(a + b)  # Counter({'x': 7, 'y': 3, 'z': 4})
print(a - b)  # Counter({'y': 3})  (only positive)
print(a & b)  # Counter({'x': 2})  (minimum)
print(a | b)  # Counter({'x': 5, 'z': 4, 'y': 3})  (maximum)
```

### 1.7 Python Dict vs JavaScript Object

| Feature | Python Dict | JavaScript Object |
|---------|------------|-------------------|
| Syntax | `{"key": "value"}` | `{"key": "value"}` |
| Access | `d["key"]` or `d.get("key")` | `obj.key` or `obj["key"]` |
| Check key | `"key" in d` | `"key" in obj` |
| Delete | `del d["key"]` | `delete obj.key` |
| Keys | `d.keys()` | `Object.keys(obj)` |
| Values | `d.values()` | `Object.values(obj)` |
| Pairs | `d.items()` | `Object.entries(obj)` |
| Merge | `{**d1, **d2}` | `{...obj1, ...obj2}` |
| Default | `d.get("key", default)` | `obj.key ?? default` |

---

## 2. Control Flow

### 2.1 if/elif/else

```python
# Basic if statement
age = 25
if age >= 18:
    print("Adult")

# if/else
if age >= 18:
    print("Adult")
else:
    print("Minor")

# if/elif/else
score = 85
if score >= 90:
    grade = "A"
elif score >= 80:
    grade = "B"
elif score >= 70:
    grade = "C"
elif score >= 60:
    grade = "D"
else:
    grade = "F"
print(grade)  # B

# Nested if
if age >= 18:
    if age >= 65:
        print("Senior")
    else:
        print("Adult")
else:
    print("Minor")
```

### 2.2 Ternary Operator

```python
# Python: value_if_true if condition else value_if_false
age = 25
status = "Adult" if age >= 18 else "Minor"
print(status)  # Adult

# Nested ternary (avoid when complex)
score = 85
grade = "A" if score >= 90 else "B" if score >= 80 else "C" if score >= 70 else "F"
print(grade)  # B

# Practical uses
name = None
display_name = name if name else "Anonymous"

num = -5
absolute = num if num >= 0 else -num

# Multi-line ternary (for readability)
result = (
    "positive" if num > 0
    else "negative" if num < 0
    else "zero"
)
```

### 2.3 Match Statement (Python 3.10+)

```python
# Structural pattern matching (like switch/case on steroids)
def http_status(status):
    match status:
        case 200:
            return "OK"
        case 301:
            return "Moved Permanently"
        case 404:
            return "Not Found"
        case 500:
            return "Internal Server Error"
        case _:
            return "Unknown"

print(http_status(200))  # OK
print(http_status(404))  # Not Found

# Pattern matching with values
def classify(value):
    match value:
        case 0:
            return "zero"
        case int() if value > 0:
            return "positive integer"
        case int() if value < 0:
            return "negative integer"
        case str():
            return "string"
        case list():
            return "list"
        case _:
            return "other"

# Destructuring patterns
def process_point(point):
    match point:
        case (0, 0):
            print("Origin")
        case (x, 0):
            print(f"On x-axis at {x}")
        case (0, y):
            print(f"On y-axis at {y}")
        case (x, y):
            print(f"Point at ({x}, {y})")

process_point((0, 0))    # Origin
process_point((5, 0))    # On x-axis at 5
process_point((3, 4))    # Point at (3, 4)
```

### 2.4 For Loops

```python
# Iterate over list
fruits = ["apple", "banana", "cherry"]
for fruit in fruits:
    print(fruit)

# Iterate over string
for char in "hello":
    print(char)

# Iterate over dictionary
user = {"name": "Alice", "age": 30}
for key, value in user.items():
    print(f"{key}: {value}")

# Iterate over range
for i in range(5):
    print(i)  # 0, 1, 2, 3, 4

for i in range(2, 10, 2):
    print(i)  # 2, 4, 6, 8

for i in range(10, 0, -1):
    print(i)  # 10, 9, 8, ..., 1

# Iterate with index
fruits = ["apple", "banana", "cherry"]
for index, fruit in enumerate(fruits):
    print(f"{index}: {fruit}")

for index, fruit in enumerate(fruits, start=1):
    print(f"{index}: {fruit}")
```

### 2.5 While Loops

```python
# Basic while loop
count = 0
while count < 5:
    print(count)
    count += 1

# While with break
while True:
    user_input = input("Enter 'quit' to exit: ")
    if user_input == "quit":
        break
    print(f"You entered: {user_input}")

# While with else
count = 0
while count < 3:
    print(count)
    count += 1
else:
    print("Loop completed normally")
```

### 2.6 enumerate() and zip()

```python
# enumerate() adds index to iteration
fruits = ["apple", "banana", "cherry"]

for index, fruit in enumerate(fruits):
    print(f"{index}: {fruit}")

for index, fruit in enumerate(fruits, start=1):
    print(f"{index}: {fruit}")

# zip() combines multiple iterables
names = ["Alice", "Bob", "Charlie"]
ages = [30, 25, 35]
cities = ["NYC", "LA", "Chicago"]

for name, age, city in zip(names, ages, cities):
    print(f"{name}, {age}, lives in {city}")

# Create dictionary from zip
keys = ["name", "age", "city"]
values = ["Alice", 30, "NYC"]
user = dict(zip(keys, values))
print(user)  # {'name': 'Alice', 'age': 30, 'city': 'NYC'}

# Unzip
pairs = [(1, 'a'), (2, 'b'), (3, 'c')]
nums, letters = zip(*pairs)
print(nums)      # (1, 2, 3)
print(letters)   # ('a', 'b', 'c')
```

### 2.7 range()

```python
# range(stop)
for i in range(5):
    print(i)  # 0, 1, 2, 3, 4

# range(start, stop)
for i in range(2, 7):
    print(i)  # 2, 3, 4, 5, 6

# range(start, stop, step)
for i in range(0, 10, 2):
    print(i)  # 0, 2, 4, 6, 8

# Count down
for i in range(10, 0, -1):
    print(i)  # 10, 9, 8, ..., 1

# Convert to list
print(list(range(5)))     # [0, 1, 2, 3, 4]
print(list(range(1, 10))) # [1, 2, 3, 4, 5, 6, 7, 8, 9]
```

### 2.8 break, continue, else

```python
# break — exit loop immediately
for i in range(10):
    if i == 5:
        break
    print(i)  # 0, 1, 2, 3, 4

# continue — skip to next iteration
for i in range(10):
    if i % 2 == 0:
        continue
    print(i)  # 1, 3, 5, 7, 9

# else — executes if loop completes without break
for i in range(5):
    if i == 10:  # Never true
        break
else:
    print("Loop completed without break")  # This prints!

for i in range(5):
    if i == 3:
        break
else:
    print("This won't print")  # Because break was hit

# Practical use: search with else
def find_item(lst, target):
    for item in lst:
        if item == target:
            print(f"Found {target}")
            break
    else:
        print(f"{target} not found")

find_item([1, 2, 3, 4], 3)  # Found 3
find_item([1, 2, 3, 4], 5)  # 5 not found
```

### 2.9 Nested Loops

```python
# Multiplication table
for i in range(1, 6):
    for j in range(1, 6):
        print(f"{i*j:4d}", end="")
    print()

# Flatten nested list
matrix = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
flat = []
for row in matrix:
    for num in row:
        flat.append(num)
print(flat)  # [1, 2, 3, 4, 5, 6, 7, 8, 9]

# List comprehension equivalent
flat = [num for row in matrix for num in row]

# Find pairs that sum to target
def find_pairs(lst, target):
    pairs = []
    for i in range(len(lst)):
        for j in range(i + 1, len(lst)):
            if lst[i] + lst[j] == target:
                pairs.append((lst[i], lst[j]))
    return pairs

print(find_pairs([1, 2, 3, 4, 5, 6], 7))  # [(1,6), (2,5), (3,4)]
```

---

## Practice Exercises

```python
# Exercise 1: Merge Two Dicts
def merge_dicts(d1, d2):
    """Merge two dicts, summing values for common keys."""
    result = d1.copy()
    for key, value in d2.items():
        result[key] = result.get(key, 0) + value
    return result

print(merge_dicts({"a": 1, "b": 2}, {"b": 3, "c": 4}))
# {'a': 1, 'b': 5, 'c': 4}

# Exercise 2: Invert Dictionary
def invert_dict(d):
    """Invert keys and values."""
    return {v: k for k, v in d.items()}

print(invert_dict({"a": 1, "b": 2, "c": 3}))
# {1: "a", 2: "b", 3: "c"}

# Exercise 3: Word Frequency Analysis
def analyze_text(text):
    """Comprehensive text analysis."""
    from collections import Counter
    words = text.lower().split()
    word_count = Counter(words)
    char_count = Counter(text.lower().replace(" ", ""))

    return {
        "total_words": len(words),
        "unique_words": len(word_count),
        "most_common_words": word_count.most_common(5),
        "char_frequency": dict(char_count.most_common(10)),
        "avg_word_length": sum(len(w) for w in words) / len(words)
    }

print(analyze_text("the cat sat on the mat the cat ate the rat"))

# Exercise 4: FizzBuzz
def fizzbuzz(n):
    """Print FizzBuzz from 1 to n."""
    result = []
    for i in range(1, n + 1):
        if i % 3 == 0 and i % 5 == 0:
            result.append("FizzBuzz")
        elif i % 3 == 0:
            result.append("Fizz")
        elif i % 5 == 0:
            result.append("Buzz")
        else:
            result.append(str(i))
    return result

print(fizzbuzz(15))

# Exercise 5: Prime Numbers
def is_prime(n):
    """Check if number is prime."""
    if n < 2:
        return False
    for i in range(2, int(n**0.5) + 1):
        if n % i == 0:
            return False
    return True

primes = [n for n in range(50) if is_prime(n)]
print(primes)  # [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47]
```

---

## Interview Questions

1. **What is the time complexity of dictionary operations?**
   - Access, insert, delete: O(1) average
   - Search by value: O(n)

2. **How do you merge two dictionaries?**
   - `{**d1, **d2}` (3.5+), `d1 | d2` (3.9+), `d1.update(d2)`

3. **What is the difference between `get()` and direct access?**
   - `get()` returns None (or default) if key missing
   - Direct access raises KeyError

4. **How do you sort a dictionary by value?**
   - `dict(sorted(d.items(), key=lambda x: x[1]))`

5. **What is `defaultdict` and when would you use it?**
   - Automatically initializes missing keys with a default value
   - Useful for counting, grouping, accumulating

6. **What is the difference between `break` and `continue`?**
   - `break` exits the loop entirely
   - `continue` skips to the next iteration

7. **How does the `else` clause work with loops?**
   - Executes after loop completes normally (without `break`)

8. **What is the difference between `for` and `while` loops?**
   - `for`: iterate over a sequence
   - `while`: repeat while condition is True

9. **What is the match statement and how is it different from switch?**
   - Python 3.10+ structural pattern matching — supports patterns, guards, destructuring

10. **How do you flatten a nested list with loops?**
    - Nested for loop with append, or list comprehension: `[x for sub in lst for x in sub]`

---

*Next: [Functions and Modules](./05-functions-modules.md)*
