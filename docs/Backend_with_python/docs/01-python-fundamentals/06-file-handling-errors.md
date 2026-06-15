# File Handling and Error Handling

> Master file I/O with context managers, JSON/CSV operations, pathlib, and comprehensive error handling with try/except, custom exceptions, and exception chaining.

**Level:** Beginner | **Time:** 2.5h | **Prerequisites:** [Functions and Modules](./05-functions-modules.md)

[Back to Index](../README.md) | [Previous: Functions and Modules](./05-functions-modules.md) | [Next: CLI Project](./07-cli-project.md)

---

## Prerequisites

- Understanding of functions, modules, and imports
- Basic knowledge of data types and collections

## Learning Outcomes

By the end of this section, you will be able to:

- Read and write files using context managers
- Work with JSON and CSV files
- Use pathlib for object-oriented path manipulation
- Handle errors with try/except/else/finally
- Catch and raise specific exceptions
- Create custom exception classes
- Use exception chaining for better debugging

---

## 1. File Handling

### 1.1 Reading Files

```python
# Basic reading
with open("file.txt", "r") as f:
    content = f.read()          # Read entire file as string
    print(content)

# Read line by line
with open("file.txt", "r") as f:
    line = f.readline()         # Read one line
    while line:
        print(line, end="")     # print adds newline, so use end=""
        line = f.readline()

# Read all lines as list
with open("file.txt", "r") as f:
    lines = f.readlines()       # List of strings (with \n)
    print(lines)

# Iterate over lines (memory efficient)
with open("file.txt", "r") as f:
    for line in f:
        print(line, end="")

# Read with encoding
with open("file.txt", "r", encoding="utf-8") as f:
    content = f.read()
```

### 1.2 Writing Files

```python
# Write (creates new file or overwrites)
with open("output.txt", "w") as f:
    f.write("Hello, World!\n")
    f.write("Second line\n")

# Write multiple lines
with open("output.txt", "w") as f:
    f.writelines(["Line 1\n", "Line 2\n", "Line 3\n"])

# Append (adds to end of file)
with open("output.txt", "a") as f:
    f.write("Appended line\n")

# Write binary
with open("image.bin", "wb") as f:
    f.write(b"\x89PNG\r\n\x1a\n")

# Print to file
with open("output.txt", "w") as f:
    print("Hello, World!", file=f)
    print("Second line", file=f)
```

### 1.3 Context Managers

```python
# Basic context manager
with open("file.txt", "r") as f:
    content = f.read()
# File is automatically closed here

# Custom context manager
class Timer:
    def __enter__(self):
        import time
        self.start = time.time()
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        import time
        self.elapsed = time.time() - self.start
        print(f"Elapsed: {self.elapsed:.4f}s")

with Timer() as t:
    import time
    time.sleep(1)
# Elapsed: 1.00xxs

# Using contextlib
from contextlib import contextmanager

@contextmanager
def timer():
    import time
    start = time.time()
    try:
        yield
    finally:
        elapsed = time.time() - start
        print(f"Elapsed: {elapsed:.4f}s")

with timer():
    import time
    time.sleep(1)

# Multiple context managers
with open("input.txt") as infile, open("output.txt", "w") as outfile:
    for line in infile:
        outfile.write(line.upper())
```

### 1.4 Working with JSON

```python
import json

# Python to JSON
data = {
    "name": "Alice",
    "age": 30,
    "is_student": False,
    "courses": ["Math", "Science"],
    "address": {
        "city": "NYC",
        "zip": "10001"
    }
}

# Convert to JSON string
json_str = json.dumps(data, indent=2)
print(json_str)

# Write to file
with open("data.json", "w") as f:
    json.dump(data, f, indent=2)

# Read from file
with open("data.json", "r") as f:
    loaded = json.load(f)
    print(loaded)

# Parse JSON string
parsed = json.loads('{"name": "Alice", "age": 30}')
print(parsed["name"])

# Handle errors
try:
    parsed = json.loads("invalid json")
except json.JSONDecodeError as e:
    print(f"JSON error: {e}")

# Custom serialization
class User:
    def __init__(self, name, age):
        self.name = name
        self.age = age

def user_serializer(obj):
    if isinstance(obj, User):
        return {"name": obj.name, "age": obj.age}
    raise TypeError(f"Object of type {type(obj)} is not JSON serializable")

user = User("Alice", 30)
json_str = json.dumps(user, default=user_serializer)
print(json_str)  # {"name": "Alice", "age": 30}
```

### 1.5 Working with CSV

```python
import csv

# Reading CSV
with open("data.csv", "r") as f:
    reader = csv.reader(f)
    for row in reader:
        print(row)  # ['Name', 'Age', 'City']

# Reading with DictReader
with open("data.csv", "r") as f:
    reader = csv.DictReader(f)
    for row in reader:
        print(row["Name"], row["Age"])

# Writing CSV
data = [
    ["Name", "Age", "City"],
    ["Alice", 30, "NYC"],
    ["Bob", 25, "LA"],
    ["Charlie", 35, "Chicago"]
]

with open("output.csv", "w", newline="") as f:
    writer = csv.writer(f)
    writer.writerows(data)

# Writing with DictWriter
with open("output.csv", "w", newline="") as f:
    fieldnames = ["Name", "Age", "City"]
    writer = csv.DictWriter(f, fieldnames=fieldnames)
    writer.writeheader()
    writer.writerow({"Name": "Alice", "Age": 30, "City": "NYC"})
    writer.writerow({"Name": "Bob", "Age": 25, "City": "LA"})
```

### 1.6 Working with Binary Files

```python
# Reading binary
with open("image.png", "rb") as f:
    data = f.read()
    print(type(data))  # <class 'bytes'>

# Writing binary
with open("output.bin", "wb") as f:
    f.write(b"\x00\x01\x02\x03")

# Copy binary file
def copy_file(src, dst, chunk_size=8192):
    with open(src, "rb") as infile, open(dst, "wb") as outfile:
        while chunk := infile.read(chunk_size):
            outfile.write(chunk)
```

### 1.7 pathlib Module

```python
from pathlib import Path

# Create Path object
p = Path(".")
p = Path("file.txt")
p = Path("/Users/alice/documents")

# Path operations
path = Path("/Users/alice/documents/report.txt")
print(path.name)      # "report.txt"
print(path.stem)      # "report"
print(path.suffix)    # ".txt"
print(path.parent)    # Path("/Users/alice/documents")
print(path.parts)     # ('/', 'Users', 'alice', 'documents', 'report.txt')

# Path operations
new_path = Path("new_dir") / "subdir" / "file.txt"
print(new_path)  # new_dir/subdir/file.txt

# Resolve path
p = Path(".").resolve()
print(p)  # Absolute path

# Glob patterns
python_files = list(Path(".").glob("**/*.py"))  # All .py files recursively
print(python_files)

# Read/write files
path = Path("file.txt")
path.write_text("Hello, World!")
content = path.read_text()
print(content)

path.write_bytes(b"Binary data")
data = path.read_bytes()

# File operations
path = Path("file.txt")
print(path.exists())      # True/False
print(path.is_file())     # True/False
print(path.is_dir())      # True/False
print(path.stat().st_size)  # File size

# Create directories
Path("new_dir/subdir").mkdir(parents=True, exist_ok=True)

# Remove
path = Path("file.txt")
if path.exists():
    path.unlink()  # Delete file

# Rename
path = Path("old_name.txt")
path.rename("new_name.txt")
```

### 1.8 os Module

```python
import os

# Current directory
print(os.getcwd())

# List files
files = os.listdir(".")
print(files)

# Create/remove directories
os.makedirs("new_dir/subdir", exist_ok=True)
os.rmdir("new_dir")

# File operations
os.rename("old.txt", "new.txt")
os.remove("file.txt")

# Environment variables
print(os.environ.get("PATH"))
print(os.environ.get("NONEXISTENT", "default"))

# Path operations
print(os.path.join("dir", "file.txt"))  # dir/file.txt
print(os.path.basename("/dir/file.txt"))  # file.txt
print(os.path.dirname("/dir/file.txt"))  # /dir
print(os.path.exists("file.txt"))  # True/False
print(os.path.isfile("file.txt"))  # True/False
print(os.path.isdir("dir"))  # True/False

# Walk directory tree
for root, dirs, files in os.walk("."):
    for file in files:
        print(os.path.join(root, file))
```

### 1.9 Temporary Files

```python
import tempfile

# Create temporary file
with tempfile.NamedTemporaryFile(mode='w', suffix='.txt', delete=False) as f:
    f.write("Temporary data")
    temp_path = f.name

print(temp_path)
os.remove(temp_path)  # Clean up

# Create temporary directory
with tempfile.TemporaryDirectory() as tmpdir:
    print(f"Created temp dir: {tmpdir}")
    # Use the temporary directory
    temp_file = Path(tmpdir) / "temp.txt"
    temp_file.write_text("Temporary data")
# Directory is automatically deleted

# Get system temp directory
print(tempfile.gettempdir())
```

---

## 2. Error Handling

### 2.1 try/except/else/finally

```python
# Basic try/except
try:
    result = 10 / 0
except ZeroDivisionError:
    print("Cannot divide by zero")

# try/except with variable
try:
    result = 10 / 0
except ZeroDivisionError as e:
    print(f"Error: {e}")  # Error: division by zero

# try/except/else
try:
    result = 10 / 2
except ZeroDivisionError:
    print("Cannot divide by zero")
else:
    print(f"Result: {result}")  # Result: 5.0 (only runs if no exception)

# try/except/finally
try:
    result = 10 / 0
except ZeroDivisionError:
    print("Cannot divide by zero")
finally:
    print("This always runs")  # Cleanup code

# Full pattern
def safe_divide(a, b):
    try:
        result = a / b
    except ZeroDivisionError:
        return "Cannot divide by zero"
    except TypeError:
        return "Invalid types"
    else:
        return result
    finally:
        print("Division attempted")

print(safe_divide(10, 2))    # 5.0
print(safe_divide(10, 0))    # Cannot divide by zero
print(safe_divide("10", 2))  # Invalid types
```

### 2.2 Exception Types

```python
# Built-in exceptions hierarchy
# BaseException
#  +-- SystemExit
#  +-- KeyboardInterrupt
#  +-- GeneratorExit
#  +-- Exception
#       +-- StopIteration
#       +-- ArithmeticError
#       |    +-- FloatingPointError
#       |    +-- OverflowError
#       |    +-- ZeroDivisionError
#       +-- AttributeError
#       +-- EOFError
#       +-- ImportError
#       |    +-- ModuleNotFoundError
#       +-- LookupError
#       |    +-- IndexError
#       |    +-- KeyError
#       +-- NameError
#       |    +-- UnboundLocalError
#       +-- OSError
#       |    +-- FileExistsError
#       |    +-- FileNotFoundError
#       |    +-- PermissionError
#       +-- TypeError
#       +-- ValueError
#            +-- UnicodeError

# Common exceptions
try:
    # ValueError
    int("abc")
except ValueError as e:
    print(f"ValueError: {e}")

try:
    # TypeError
    "hello" + 123
except TypeError as e:
    print(f"TypeError: {e}")

try:
    # IndexError
    lst = [1, 2, 3]
    print(lst[10])
except IndexError as e:
    print(f"IndexError: {e}")

try:
    # KeyError
    d = {"name": "Alice"}
    print(d["age"])
except KeyError as e:
    print(f"KeyError: {e}")

try:
    # FileNotFoundError
    open("nonexistent.txt")
except FileNotFoundError as e:
    print(f"FileNotFoundError: {e}")

try:
    # AttributeError
    "hello".nonexistent_method()
except AttributeError as e:
    print(f"AttributeError: {e}")
```

### 2.3 Catching Multiple Exceptions

```python
# Catch multiple exceptions
try:
    # Some code
    result = int("abc")
except (ValueError, TypeError) as e:
    print(f"Error: {e}")

# Different handling for different exceptions
try:
    result = 10 / "2"
except ZeroDivisionError:
    print("Cannot divide by zero")
except TypeError as e:
    print(f"Type error: {e}")
except Exception as e:
    print(f"Unexpected error: {e}")

# Catch all exceptions (use sparingly)
try:
    result = 10 / "2"
except Exception as e:
    print(f"Error: {e}")
    # Log the error, don't suppress it!

# Best practice: catch specific exceptions
def process_data(data):
    try:
        value = int(data)
        result = 100 / value
        return result
    except ValueError:
        print(f"Invalid number: {data}")
    except ZeroDivisionError:
        print("Cannot divide by zero")
    except Exception as e:
        print(f"Unexpected error: {e}")
        raise  # Re-raise if you can't handle it
```

### 2.4 Raising Exceptions

```python
# Raise exception
def set_age(age):
    if age < 0:
        raise ValueError("Age cannot be negative")
    if age > 150:
        raise ValueError("Age seems unrealistic")
    return age

try:
    set_age(-5)
except ValueError as e:
    print(e)  # Age cannot be negative

# Re-raise exception
def process():
    try:
        result = 10 / 0
    except ZeroDivisionError:
        print("Logging error...")
        raise  # Re-raise the exception

# Raise with custom message
def divide(a, b):
    if b == 0:
        raise ZeroDivisionError(f"Cannot divide {a} by zero")
    return a / b

# Raise different exception
def convert(value):
    try:
        return int(value)
    except ValueError:
        raise TypeError(f"Cannot convert '{value}' to integer")
```

### 2.5 Custom Exceptions

```python
# Custom exception class
class InsufficientFundsError(Exception):
    """Raised when account has insufficient funds."""

    def __init__(self, balance, amount):
        self.balance = balance
        self.amount = amount
        self.deficit = amount - balance
        super().__init__(
            f"Insufficient funds: have ${balance}, need ${amount}"
        )

class BankAccount:
    def __init__(self, balance=0):
        self.balance = balance

    def withdraw(self, amount):
        if amount > self.balance:
            raise InsufficientFundsError(self.balance, amount)
        self.balance -= amount
        return self.balance

account = BankAccount(100)
try:
    account.withdraw(150)
except InsufficientFundsError as e:
    print(e)  # Insufficient funds: have $100, need $150
    print(f"Deficit: ${e.deficit}")

# Exception hierarchy
class AppError(Exception):
    """Base application error."""
    pass

class ValidationError(AppError):
    """Validation error."""
    pass

class NotFoundError(AppError):
    """Resource not found."""
    pass

class DatabaseError(AppError):
    """Database error."""
    pass

# Catch all app errors
try:
    raise ValidationError("Invalid email")
except AppError as e:
    print(f"App error: {e}")
```

### 2.6 Exception Chaining

```python
# Implicit chaining (using 'from')
def parse_config(path):
    try:
        with open(path) as f:
            return json.load(f)
    except FileNotFoundError as e:
        raise AppError(f"Config not found: {path}") from e

# Explicit chaining
def process_data(data):
    try:
        return int(data)
    except ValueError as original:
        raise TypeError("Invalid data") from original

# Accessing chained exceptions
try:
    try:
        1 / 0
    except ZeroDivisionError as e:
        raise RuntimeError("Processing failed") from e
except RuntimeError as e:
    print(f"Error: {e}")
    print(f"Original: {e.__cause__}")

# Suppressing exception chain
def no_chain():
    try:
        1 / 0
    except ZeroDivisionError:
        raise RuntimeError("Failed") from None  # Suppresses chain
```

### 2.7 Common Exceptions Reference

| Exception | When It Occurs | Example |
|-----------|---------------|---------|
| `ValueError` | Wrong value | `int("abc")` |
| `TypeError` | Wrong type | `"hello" + 1` |
| `IndexError` | Index out of range | `[1,2,3][5]` |
| `KeyError` | Dict key not found | `{}["key"]` |
| `FileNotFoundError` | File not found | `open("missing.txt")` |
| `AttributeError` | Attribute doesn't exist | `"str".foo()` |
| `ImportError` | Module import fails | `import nonexistent` |
| `StopIteration` | Iterator exhausted | `next(iter([]))` |
| `ZeroDivisionError` | Division by zero | `1/0` |
| `OverflowError` | Number too large | `math.exp(1000)` |
| `RecursionError` | Max recursion depth | Infinite recursion |
| `MemoryError` | Out of memory | Very large list |
| `PermissionError` | Insufficient permissions | Write to protected file |

---

## Practice Exercises

```python
# Exercise 1: Robust Input Handler
def get_valid_input(prompt, validator, error_message="Invalid input"):
    """Get valid input from user."""
    while True:
        try:
            value = input(prompt)
            if validator(value):
                return value
            print(error_message)
        except KeyboardInterrupt:
            print("\nOperation cancelled")
            raise
        except Exception as e:
            print(f"Error: {e}")

# Exercise 2: File Processor with Error Handling
def safe_file_processor(filename):
    """Process file with comprehensive error handling."""
    try:
        with open(filename, "r") as f:
            content = f.read()
    except FileNotFoundError:
        print(f"File not found: {filename}")
        return None
    except PermissionError:
        print(f"Permission denied: {filename}")
        return None
    except Exception as e:
        print(f"Error reading file: {e}")
        return None

    try:
        lines = content.splitlines()
        return {
            "filename": filename,
            "line_count": len(lines),
            "word_count": sum(len(line.split()) for line in lines),
            "char_count": len(content)
        }
    except Exception as e:
        print(f"Error processing content: {e}")
        return None

# Exercise 3: Custom Exception Hierarchy
class APIError(Exception):
    """Base API error."""
    def __init__(self, message, status_code=None):
        super().__init__(message)
        self.status_code = status_code

class AuthenticationError(APIError):
    """Authentication failed."""
    pass

class NotFoundError(APIError):
    """Resource not found."""
    pass

class RateLimitError(APIError):
    """Rate limit exceeded."""
    pass

def api_call(endpoint):
    """Simulate API call with error handling."""
    import random
    error = random.choice([None, AuthenticationError, NotFoundError, RateLimitError])

    if error:
        raise error("API error occurred", status_code=400)

    return {"status": "success", "data": {}}

try:
    result = api_call("/users")
except AuthenticationError as e:
    print(f"Auth failed: {e}")
except NotFoundError as e:
    print(f"Not found: {e}")
except RateLimitError as e:
    print(f"Rate limited: {e}")
except APIError as e:
    print(f"API error: {e}")

# Exercise 4: JSON Database
class JSONDatabase:
    """Simple JSON-based database."""

    def __init__(self, filename):
        self.filename = filename
        self.data = self._load()

    def _load(self):
        try:
            with open(self.filename, "r") as f:
                return json.load(f)
        except FileNotFoundError:
            return {}
        except json.JSONDecodeError:
            return {}

    def _save(self):
        with open(self.filename, "w") as f:
            json.dump(self.data, f, indent=2)

    def get(self, key, default=None):
        return self.data.get(key, default)

    def set(self, key, value):
        self.data[key] = value
        self._save()

    def delete(self, key):
        if key in self.data:
            del self.data[key]
            self._save()

    def list_all(self):
        return self.data.copy()

# Exercise 5: Log Parser
def parse_log_file(filename):
    """Parse a log file and return statistics."""
    from collections import Counter
    levels = Counter()
    messages = []

    try:
        with open(filename, "r") as f:
            for line in f:
                if line.startswith("["):
                    level = line[1:line.index("]")]
                    levels[level] += 1
                    messages.append(line[line.index("]")+2:].strip())
    except FileNotFoundError:
        return {"error": f"File not found: {filename}"}

    return {"levels": dict(levels), "messages": messages}
```

---

## Interview Questions

1. **What is the difference between `'r'`, `'w'`, and `'a'` modes?**
   - `'r'`: read (file must exist)
   - `'w'`: write (creates new or overwrites)
   - `'a'`: append (creates new or adds to end)

2. **Why use context managers (`with` statement)?**
   - Ensures file is properly closed, even if exception occurs
   - More concise than try/finally

3. **What is the difference between `read()` and `readlines()`?**
   - `read()`: returns entire file as single string
   - `readlines()`: returns list of strings (one per line)

4. **How do you handle large files efficiently?**
   - Iterate line by line: `for line in f:`
   - Use generators for processing
   - Avoid reading entire file into memory

5. **What is pathlib and why use it over os.path?**
   - Object-oriented path manipulation
   - More readable, Pythonic syntax
   - Platform-independent

6. **What is the difference between `except Exception` and `except BaseException`?**
   - `Exception`: catches all "normal" exceptions
   - `BaseException`: catches everything including SystemExit, KeyboardInterrupt

7. **Should you use bare `except:` clauses?**
   - No — catches too much, makes debugging harder
   - Always catch specific exceptions

8. **What is exception chaining?**
   - Preserving the original exception when raising a new one
   - Use `raise NewError() from original_error`

9. **When should you create custom exceptions?**
   - When built-in exceptions don't express your domain's errors
   - When you need additional context (attributes)

10. **What is the purpose of `finally`?**
    - Cleanup code that runs regardless of exception
    - Closing files, database connections, releasing resources

---

*Next: [CLI Project](./07-cli-project.md)*
