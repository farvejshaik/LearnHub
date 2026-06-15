# Operators and Strings

> Master all Python operators including arithmetic, comparison, logical, identity, membership, bitwise, and the walrus operator. Learn comprehensive string methods, formatting, slicing, and validation.

**Level:** Beginner | **Time:** 2h | **Prerequisites:** [Variables and Data Types](./01-variables-data-types.md)

[Back to Index](../README.md) | [Previous: Variables and Data Types](./01-variables-data-types.md) | [Next: Lists, Tuples, and Sets](./03-lists-tuples-sets.md)

---

## Prerequisites

- Understanding of Python variables and data types
- Familiarity with strings, integers, and booleans

## Learning Outcomes

By the end of this section, you will be able to:

- Use all Python operators: arithmetic, comparison, logical, identity, membership, bitwise, and walrus
- Manipulate strings with built-in methods
- Format strings using f-strings, `.format()`, and other techniques
- Apply string slicing and validation
- Use regular expressions for pattern matching

---

## 1. Arithmetic Operators

```python
# Basic arithmetic
a, b = 17, 5

print(a + b)    # 22   Addition
print(a - b)    # 12   Subtraction
print(a * b)    # 85   Multiplication
print(a / b)    # 3.4  Division (always float)
print(a // b)   # 3    Floor division (integer result)
print(a % b)    # 2    Modulo (remainder)
print(a ** b)    # 1419857  Power

# JavaScript comparison
# JS: 17 / 5 -> 3.4 (same as Python)
# JS: 17 % 5 -> 2 (same as Python)
# JS: 17 ** 5 -> 1419857 (same as Python)
# JS: Math.floor(17 / 5) -> 3 (equivalent to //)
```

**Operator Precedence (High to Low):**

| Precedence | Operator | Description |
|-----------|----------|-------------|
| 1 | `**` | Exponentiation |
| 2 | `+x`, `-x`, `~x` | Unary plus, minus, bitwise NOT |
| 3 | `*`, `/`, `//`, `%` | Multiplication, division, floor div, modulo |
| 4 | `+`, `-` | Addition, subtraction |
| 5 | `<<`, `>>` | Bitwise shifts |
| 6 | `&` | Bitwise AND |
| 7 | `^` | Bitwise XOR |
| 8 | &#124; | Bitwise OR |

## 2. Comparison Operators

```python
x, y = 10, 20

print(x == y)   # False  Equal to
print(x != y)   # True   Not equal to
print(x > y)    # False  Greater than
print(x < y)    # True   Less than
print(x >= y)   # False  Greater or equal
print(x <= y)   # True   Less or equal

# Chained comparisons (Pythonic!)
age = 25
print(18 <= age <= 65)  # True (combines two comparisons)
# JavaScript: 18 <= age && age <= 65
# Python allows chaining: a < b < c

# String comparison (lexicographic)
print("apple" < "banana")   # True
print("A" < "a")            # True (uppercase < lowercase)

# Type mixing in comparisons
print(1 == 1.0)             # True (value equality)
print(1 == True)            # True (bool is subclass of int)
print(0 == False)           # True
```

## 3. Logical Operators

```python
# and, or, not (Python keywords, not &&, ||, !)
a, b = True, False

print(a and b)   # False
print(a or b)    # True
print(not a)     # False

# JavaScript: a && b, a || b, !a

# Short-circuit evaluation (same as JS)
# 'and' returns first falsy value, or last value if all truthy
# 'or' returns first truthy value, or last value if all falsy

print(0 and "hello")     # 0 (0 is falsy)
print("hello" and 5)     # 5 (both truthy, returns last)
print("" or "default")   # "default" (empty string is falsy)
print("hello" or "world")  # "hello" (first truthy)

# Practical uses
name = ""
display_name = name or "Anonymous"  # Default value pattern
# JavaScript: const displayName = name || "Anonymous";

# Chained logical operations
x = 5
result = x > 0 and x < 10  # True
# JS: x > 0 && x < 10
```

## 4. Identity Operators (`is` vs `==`)

```python
# 'is' checks if two variables point to the SAME object
# '==' checks if two variables have the SAME value

a = [1, 2, 3]
b = [1, 2, 3]
c = a

print(a == b)   # True  (same value)
print(a is b)   # False (different objects in memory)
print(a is c)   # True  (same object)

# Important: Small integers are cached (-5 to 256)
x = 256
y = 256
print(x is y)   # True (cached!)

x = 257
y = 257
print(x is y)   # False (not cached, may vary by implementation)

# Always use 'is' for None checks
if result is None:
    pass
# NOT: if result == None:  # Works but not Pythonic
```

## 5. Membership Operators (`in`)

```python
# Check if value exists in sequence
fruits = ["apple", "banana", "cherry"]

print("apple" in fruits)      # True
print("grape" not in fruits)  # True

# Works with strings
print("l" in "hello")         # True

# Works with dictionaries (checks keys)
user = {"name": "Alice", "age": 30}
print("name" in user)         # True
print("Alice" in user)        # False (checks keys, not values!)

# Check values in dictionary
print("Alice" in user.values())  # True
print("name" in user.keys())     # True
```

## 6. Bitwise Operators

```python
a, b = 12, 10  # Binary: 1100, 1010

print(a & b)    # 8   (AND: 1000)
print(a | b)    # 14  (OR:  1110)
print(a ^ b)    # 6   (XOR: 0110)
print(~a)       # -13 (NOT: flip all bits)
print(a << 2)   # 48  (Left shift: 110000)
print(a >> 2)   # 3   (Right shift: 11)

# Practical use cases
# Check if number is even/odd
num = 7
if num & 1:
    print("Odd")
else:
    print("Even")

# Swap without temp variable (using XOR)
x, y = 5, 10
x ^= y
y ^= x
x ^= y
print(x, y)    # 10, 5

# Flag operations
READ = 1       # 001
WRITE = 2      # 010
EXECUTE = 4    # 100

permissions = READ | WRITE       # 3 (011)
print(permissions & READ)        # 1 (has READ)
print(permissions & EXECUTE)     # 0 (no EXECUTE)
```

## 7. Walrus Operator (`:=`)

```python
# Assignment expression (Python 3.8+)
# Assign and use in same expression

# Without walrus operator
line = input("Enter: ")
while line != "quit":
    print(f"You said: {line}")
    line = input("Enter: ")

# With walrus operator (DRY)
while (line := input("Enter: ")) != "quit":
    print(f"You said: {line}")

# In list comprehensions
numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
results = [y for x in numbers if (y := x ** 2) > 20]
print(results)  # [25, 36, 49, 64, 81, 100]

# In if statements
data = {"name": "Alice", "age": 30}
if (name := data.get("name")):
    print(f"Name: {name}")

# JavaScript: No direct equivalent
# JS: const result = getValue(); if (result) { ... }
# Python: if (result := getValue()): ...
```

## 8. Operator Overloading Preview

```python
# Python classes can override operators
class Vector:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __add__(self, other):
        return Vector(self.x + other.x, self.y + other.y)

    def __repr__(self):
        return f"Vector({self.x}, {self.y})"

v1 = Vector(1, 2)
v2 = Vector(3, 4)
print(v1 + v2)  # Vector(4, 6)

# JavaScript: No operator overloading (use methods instead)
# JS: v1.add(v2)
# Python: v1 + v2 (more natural/mathematical)
```

---

## 9. String Creation Methods

```python
# Single quotes
s1 = 'Hello, World!'

# Double quotes
s2 = "Hello, World!"

# Triple quotes (multi-line)
s3 = """This is
a multi-line
string."""

s4 = '''Also
multi-line'''

# Escaping characters
escaped = "He said, \"Hello!\"\nNew line\tTab"
print(escaped)

# Raw strings (no escape processing)
raw = r"C:\new\folder\test"
print(raw)  # C:\new\folder\test

# Byte strings
byte_str = b"Hello"
print(type(byte_str))  # <class 'bytes'>

# Unicode strings
unicode_str = "\u0048\u0065\u006c\u006c\u006f"
print(unicode_str)  # Hello

# String repetition
line = "-" * 40
print(line)  # ----------------------------------------

# Empty string
empty = ""
print(len(empty))  # 0
```

## 10. String Methods

```python
s = "  Hello, World!  "

# --- Case Methods ---
print(s.upper())           # "  HELLO, WORLD!  "
print(s.lower())           # "  hello, world!  "
print(s.title())           # "  Hello, World!  "
print(s.capitalize())      # "  hello, world!  "
print(s.swapcase())        # "  hELLO, wORLD!  "
print(s.casefold())        # "  hello, world!  " (aggressive lowercase)

# --- Whitespace Methods ---
print(s.strip())           # "Hello, World!"
print(s.lstrip())          # "Hello, World!  "
print(s.rstrip())          # "  Hello, World!"
print(s.strip(" !"))       # "Hello, World"

# --- Search Methods ---
text = "Hello, World! Hello, Python!"
print(text.find("Hello"))       # 0 (first occurrence index)
print(text.find("Hello", 5))    # 14 (start searching from index 5)
print(text.rfind("Hello"))      # 14 (last occurrence)
print(text.index("World"))      # 7 (same as find, but raises ValueError if not found)
print(text.count("Hello"))      # 2
print(text.startswith("Hello")) # True
print(text.endswith("Python!")) # True
print(text.replace("Hello", "Hi"))  # "Hi, World! Hi, Python!"
print(text.replace("Hello", "Hi", 1))  # "Hi, World! Hello, Python! (replace only first)"

# --- Split and Join ---
csv_data = "apple,banana,cherry"
fruits = csv_data.split(",")     # ["apple", "banana", "cherry"]
print(fruits)

result = " - ".join(fruits)      # "apple - banana - cherry"
print(result)

multi_line = "line1\nline2\nline3"
lines = multi_line.splitlines()  # ["line1", "line2", "line3"]
print(lines)

# --- Check Methods ---
print("hello".isalpha())     # True (all letters)
print("123".isdigit())       # True (all digits)
print("hello123".isalnum())  # True (letters and digits)
print("  ".isspace())        # True (all whitespace)
print("Hello".istitle())     # True (title case)
print("HELLO".isupper())     # True
print("hello".islower())     # True
print("123.45".isnumeric())  # False (has decimal)
print("123".isnumeric())     # True

# --- Encoding/Decoding ---
encoded = "Hello".encode("utf-8")  # b'Hello'
print(encoded)
decoded = encoded.decode("utf-8")  # "Hello"
print(decoded)

# --- Formatting Methods ---
name, age = "Alice", 30
print("My name is {} and I am {} years old".format(name, age))
print("My name is {0} and I am {1} years old".format(name, age))
print("My name is {n} and I am {a} years old".format(n=name, a=age))

# Center, ljust, rjust
print("hello".center(20, "-"))  # "-------hello--------"
print("hello".ljust(20, "-"))   # "hello---------------"
print("hello".rjust(20, "-"))   # "---------------hello"
print("42".zfill(5))            # "00042"
```

## 11. String Formatting

```python
name = "Alice"
age = 30
height = 5.7

# --- Method 1: f-strings (Python 3.6+) — PREFERRED ---
print(f"My name is {name} and I am {age} years old")
print(f"Next year I will be {age + 1}")
print(f"Height: {height:.1f}")          # 5.7
print(f"Price: ${99.99:.2f}")           # $99.99
print(f"{'centered':^20}")              #       centered
print(f"{'left':<20}")                  # left
print(f"{'right':>20}")                 #                 right
print(f"{1000000:,}")                   # 1,000,000
print(f"{0.25:.0%}")                    # 25%
print(f"Binary: {42:b}")                # 101010
print(f"Hex: {255:x}")                  # ff
print(f"Oct: {8:o}")                    # 10
print(f"Scientific: {1000:.2e}")        # 1.00e+03

# Debugging (Python 3.8+)
x = 10
print(f"{x=}")                          # x=10
print(f"{x + 5=}")                      # x + 5=15

# Nested f-strings
print(f"{'Hello ' + name.upper():^20}")

# --- Method 2: .format() method ---
print("My name is {} and I am {} years old".format(name, age))
print("My name is {0} and I am {1} years old".format(name, age))
print("My name is {n} and I am {a} years old".format(n=name, a=age))
print("{:.2f}".format(3.14159))         # 3.14

# --- Method 3: % formatting (old style) ---
print("My name is %s and I am %d years old" % (name, age))
print("Pi is approximately %.2f" % 3.14159)
# %s = string, %d = integer, %f = float, %r = repr

# --- Method 4: Template strings ---
from string import Template
t = Template("My name is $name and I am $age years old")
print(t.substitute(name=name, age=age))
# JavaScript equivalent: `My name is ${name} and I am ${age} years old`
```

**Formatting Comparison Table:**

| Feature | f-string | .format() | % formatting |
|---------|----------|-----------|--------------|
| Syntax | `f"{var}"` | `"{0}".format(var)` | `"%s" % var` |
| Speed | Fastest | Medium | Slow |
| Expressions | `f"{x+1}"` | Not supported | Not supported |
| Readability | Best | Good | Poor |
| Python version | 3.6+ | 2.6+ | All |

## 12. String Slicing

```python
s = "Hello, World!"
#    0123456789...

# Basic slicing: string[start:stop:step]
print(s[0:5])      # "Hello" (index 0 to 4)
print(s[7:12])     # "World"
print(s[:5])       # "Hello" (from start)
print(s[7:])       # "World!" (to end)
print(s[:])        # "Hello, World!" (full copy)

# Negative indexing
print(s[-1])       # "!" (last character)
print(s[-6:-1])    # "World" (negative indices)
print(s[-5:])      # "World!" (last 5 characters)

# Step parameter
print(s[::2])      # "Hlo ol!" (every 2nd character)
print(s[1::2])     # "el,Wrd" (every 2nd, starting at 1)

# Reverse string
print(s[::-1])     # "!dlroW ,olleH"

# JavaScript comparison
# JS: s.substring(0, 5) — similar to s[0:5]
# JS: s.slice(-5) — similar to s[-5:]
# JS: s.split("").reverse().join("") — Python: s[::-1]
```

## 13. String Validation

```python
# Email validation (basic)
import re

def is_valid_email(email):
    """Basic email validation."""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return bool(re.match(pattern, email))

print(is_valid_email("alice@example.com"))  # True
print(is_valid_email("invalid-email"))      # False

# URL validation
def is_valid_url(url):
    """Basic URL validation."""
    pattern = r'^https?://[^\s/$.?#].[^\s]*$'
    return bool(re.match(pattern, url))

# Phone number validation
def is_valid_phone(phone):
    """US phone number validation."""
    pattern = r'^\+?1?\d{10,14}$'
    cleaned = re.sub(r'[\s\-\(\)]', '', phone)
    return bool(re.match(pattern, cleaned))

print(is_valid_phone("+1234567890"))     # True
print(is_valid_phone("123-456-7890"))    # True

# Password strength
def password_strength(password):
    """Check password strength."""
    if len(password) < 8:
        return "Weak: too short"
    has_upper = any(c.isupper() for c in password)
    has_lower = any(c.islower() for c in password)
    has_digit = any(c.isdigit() for c in password)
    has_special = any(not c.isalnum() for c in password)

    score = sum([has_upper, has_lower, has_digit, has_special])
    if score == 4:
        return "Strong"
    elif score >= 3:
        return "Medium"
    else:
        return "Weak"

print(password_strength("MyP@ssw0rd"))  # Strong
print(password_strength("password"))     # Weak
```

## 14. Regular Expressions Introduction

```python
import re

text = "My phone is 123-456-7890 and email is alice@example.com"

# Find all phone numbers
phones = re.findall(r'\d{3}-\d{3}-\d{4}', text)
print(phones)  # ['123-456-7890']

# Find all words starting with 'a'
words = re.findall(r'\ba\w+', text, re.IGNORECASE)
print(words)  # ['and', 'alice@example']

# Replace pattern
cleaned = re.sub(r'\d', '*', text)
print(cleaned)  # My phone is ***-***-**** and email is alice@example.com

# Split by multiple delimiters
data = "apple, banana; cherry orange"
fruits = re.split(r'[,;\s]+', data)
print(fruits)  # ['apple', 'banana', 'cherry', 'orange']

# Search and extract groups
match = re.search(r'(\d{3})-(\d{3})-(\d{4})', text)
if match:
    print(match.group(0))   # 123-456-7890 (full match)
    print(match.group(1))   # 123 (first group)
    print(match.group(2))   # 456 (second group)
    print(match.group(3))   # 7890 (third group)

# Compile pattern for reuse
email_pattern = re.compile(r'[\w.+-]+@[\w-]+\.[\w.-]+')
emails = email_pattern.findall(text)
print(emails)  # ['alice@example.com']
```

## 15. String Performance Tips

```python
# BAD: String concatenation in loop
result = ""
for i in range(10000):
    result += str(i)  # Creates new string each time O(n^2)

# GOOD: Use join
result = "".join(str(i) for i in range(10000))  # O(n)

# GOOD: Use list and join for building strings
parts = []
for i in range(10000):
    parts.append(str(i))
result = "".join(parts)

# String containment
# BAD: s.find("pattern") != -1
# GOOD: "pattern" in s (much faster for simple checks)

# Use io.StringIO for building large strings
from io import StringIO
buffer = StringIO()
for i in range(10000):
    buffer.write(str(i))
result = buffer.getvalue()
```

---

## Exercises

### Exercise 1: Calculator

Write a function `calculator(a, b, operation)` that performs basic arithmetic operations.

```python
def calculator(a, b, operation):
    """Perform basic arithmetic."""
    if operation == "+": return a + b
    if operation == "-": return a - b
    if operation == "*": return a * b
    if operation == "/": return a / b if b != 0 else "Division by zero"
    return "Invalid operation"

print(calculator(10, 5, "+"))   # 15
print(calculator(10, 0, "/"))   # Division by zero
```

### Exercise 2: Reverse Words

Write a function that reverses the order of words in a sentence.

```python
def reverse_words(sentence):
    """Reverse the order of words in a sentence."""
    return " ".join(sentence.split()[::-1])

print(reverse_words("Hello World"))  # "World Hello"
```

### Exercise 3: Caesar Cipher

Write a function that encrypts text using the Caesar cipher algorithm.

```python
def caesar_cipher(text, shift):
    """Encrypt text using Caesar cipher."""
    result = []
    for char in text:
        if char.isalpha():
            base = ord('A') if char.isupper() else ord('a')
            shifted = (ord(char) - base + shift) % 26 + base
            result.append(chr(shifted))
        else:
            result.append(char)
    return "".join(result)

encrypted = caesar_cipher("Hello World", 3)
print(encrypted)  # Khoor Zruog
decrypted = caesar_cipher(encrypted, -3)
print(decrypted)  # Hello World
```

### Exercise 4: Palindrome Check

```python
def is_palindrome(s):
    """Check if string is a palindrome."""
    cleaned = s.lower().replace(" ", "")
    return cleaned == cleaned[::-1]

print(is_palindrome("racecar"))   # True
print(is_palindrome("hello"))     # False
print(is_palindrome("A man a plan a canal Panama"))  # True
```

### Exercise 5: Permission Checker

```python
def has_permission(user_perms, required):
    """Check if user has all required permissions."""
    return (user_perms & required) == required

READ, WRITE, EXECUTE = 1, 2, 4
user_perms = READ | WRITE
print(has_permission(user_perms, READ))      # True
print(has_permission(user_perms, EXECUTE))   # False
```

---

## Interview Questions

1. **What is the difference between `is` and `==`?**
   - `is` checks object identity, `==` checks value equality.

2. **How does short-circuit evaluation work in Python?**
   - `and` returns first falsy or last truthy. `or` returns first truthy or last falsy.

3. **What is the walrus operator and why was it added?**
   - `:=` assigns and returns a value in an expression, reducing repetition.

4. **Why are f-strings faster than .format()?**
   - f-strings are evaluated at compile time, while .format() parses the template at runtime.

5. **How do you reverse a string in Python?**
   - `s[::-1]` (slice notation)

---

## Next Steps

- Read [Lists, Tuples, and Sets](./03-lists-tuples-sets.md) to continue learning

[Back to Index](../README.md)
