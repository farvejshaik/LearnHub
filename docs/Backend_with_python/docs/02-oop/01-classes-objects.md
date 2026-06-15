# Classes and Objects

> The fundamental building blocks of Object-Oriented Programming in Python

**Level:** Intermediate | **Time:** 2h | **Prerequisites:** Python basics, functions

[Back to Index](../README.md) | [Next: Inheritance & Polymorphism](./02-inheritance-polymorphism.md)

---

## Prerequisites

Before diving into classes and objects, you should be comfortable with:
- Python functions and variables
- Basic data types (strings, lists, dictionaries)
- Functions with parameters and return values
- Comparison with JavaScript (optional but helpful)

## Learning Outcomes

By the end of this section, you will be able to:
- Define classes and create objects (instances)
- Understand the role of `self` and `__init__`
- Differentiate between instance and class attributes
- Use `__repr__`, `__str__`, and `__del__` methods
- Implement constructors with `__new__` and `__init__`
- Compare Python classes with JavaScript classes

---

## 1. Classes and Objects

### What is a Class?

A class is a blueprint for creating objects. It defines attributes (data) and methods (behavior) that all objects of that type will have.

### Node.js Comparison

In JavaScript/Node.js, you use the `class` keyword or constructor functions. Python classes are similar but with different syntax and more powerful features.

### Class Definition

```python
# Basic class definition
class User:
    """A class representing a user in our system."""

    def __init__(self, name, email, age):
        self.name = name
        self.email = email
        self.age = age

    def greet(self):
        return f"Hello, my name is {self.name} and my email is {self.email}"

    def is_adult(self):
        return self.age >= 18


# Creating an object (instance)
user1 = User("Alice", "alice@example.com", 25)
user2 = User("Bob", "bob@example.com", 17)

print(user1.greet())  # Hello, my name is Alice and my email is alice@example.com
print(user1.is_adult())  # True
print(user2.is_adult())  # False
```

### JavaScript Comparison

```javascript
// JavaScript equivalent
class User {
    constructor(name, email, age) {
        this.name = name;
        this.email = email;
        this.age = age;
    }

    greet() {
        return `Hello, my name is ${this.name} and my email is ${this.email}`;
    }

    isAdult() {
        return this.age >= 18;
    }
}

const user1 = new User("Alice", "alice@example.com", 25);
```

### Instance Attributes vs Class Attributes

```python
class User:
    # Class attribute - shared by ALL instances
    species = "Homo sapiens"
    user_count = 0

    def __init__(self, name, email):
        # Instance attributes - unique to each instance
        self.name = name
        self.email = email
        User.user_count += 1  # Modify class attribute


user1 = User("Alice", "alice@example.com")
user2 = User("Bob", "bob@example.com")

# Instance attributes are unique
print(user1.name)  # Alice
print(user2.name)  # Bob

# Class attributes are shared
print(user1.species)  # Homo sapiens
print(user2.species)  # Homo sapiens
print(User.user_count)  # 2

# Modifying class attribute affects all instances
User.species = "Homo sapiens sapiens"
print(user1.species)  # Homo sapiens sapiens
print(user2.species)  # Homo sapiens sapiens

# But modifying through an instance creates a new INSTANCE attribute
user1.species = "Custom Species"
print(user1.species)  # Custom Species (now an instance attribute)
print(user2.species)  # Homo sapiens sapiens (still the class attribute)
```

### The `self` Parameter

`self` represents the current instance of the class. It's Python's equivalent of `this` in JavaScript.

```python
class Calculator:
    def __init__(self, value=0):
        self.value = value  # self.value is an instance attribute

    def add(self, number):
        self.value += number  # Access instance attribute via self
        return self  # Enable method chaining

    def subtract(self, number):
        self.value -= number
        return self

    def get_value(self):
        return self.value


calc = Calculator(10)
result = calc.add(5).subtract(3).get_value()
print(result)  # 12
```

### Instance Methods

```python
class BankAccount:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance
        self._transactions = []

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("Deposit amount must be positive")
        self.balance += amount
        self._transactions.append(f"Deposit: +{amount}")
        return self.balance

    def withdraw(self, amount):
        if amount <= 0:
            raise ValueError("Withdrawal amount must be positive")
        if amount > self.balance:
            raise ValueError("Insufficient funds")
        self.balance -= amount
        self._transactions.append(f"Withdrawal: -{amount}")
        return self.balance

    def get_statement(self):
        return "\n".join(self._transactions)

    def __repr__(self):
        return f"BankAccount(owner='{self.owner}', balance={self.balance})"


account = BankAccount("Alice", 1000)
account.deposit(500)
account.withdraw(200)
print(account.balance)  # 1300
print(account.get_statement())
# Deposit: +500
# Withdrawal: -200
print(account)  # BankAccount(owner='Alice', balance=1300)
```

### `__repr__` and `__str__`

```python
class Product:
    def __init__(self, name, price, category):
        self.name = name
        self.price = price
        self.category = category

    def __repr__(self):
        """Developer-friendly representation"""
        return f"Product(name='{self.name}', price={self.price}, category='{self.category}')"

    def __str__(self):
        """User-friendly representation"""
        return f"{self.name} - ${self.price:.2f}"


product = Product("Laptop", 999.99, "Electronics")
print(repr(product))  # Product(name='Laptop', price=999.99, category='Electronics')
print(str(product))   # Laptop - $999.99

# In interactive console, Python uses __repr__
# In print() and str(), Python uses __str__
```

### `__del__` Destructor

```python
class Resource:
    def __init__(self, name):
        self.name = name
        print(f"Resource '{self.name}' acquired")

    def __del__(self):
        """Called when the object is garbage collected"""
        print(f"Resource '{self.name}' released")


# When reference count drops to 0, __del__ is called
r = Resource("Database Connection")
del r  # Resource 'Database Connection' released
```

### Memory Management

```python
import sys

class User:
    def __init__(self, name):
        self.name = name


user1 = User("Alice")
user2 = user1  # Both reference the same object

print(sys.getrefcount(user1))  # 2 (user1 + getrefcount parameter)
print(id(user1) == id(user2))  # True - same object

del user2  # Remove one reference
print(sys.getrefcount(user1))  # 1
```

---

## 2. Constructors and Initialization

### The `__init__` Method

```python
class User:
    def __init__(self, name, email, age=None, is_active=True):
        self.name = name
        self.email = email
        self.age = age
        self.is_active = is_active
        self.created_at = self._get_timestamp()

    def _get_timestamp(self):
        from datetime import datetime
        return datetime.now()


user = User("Alice", "alice@example.com")
print(user.name)        # Alice
print(user.age)         # None
print(user.is_active)   # True
```

### The `__new__` Method

`__new__` creates the instance before `__init__` initializes it. Rarely used, but important for singletons and immutable types.

```python
class Singleton:
    _instance = None

    def __new__(cls, *args, **kwargs):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance

    def __init__(self, value):
        self.value = value


s1 = Singleton(1)
s2 = Singleton(2)
print(s1 is s2)      # True - same instance
print(s1.value)       # 2 - __init__ was called again
print(s2.value)       # 2
```

### Frozen/Immutable Types

```python
class FrozenPoint:
    """An immutable 2D point"""
    __slots__ = ('_x', '_y')

    def __new__(cls, x, y):
        instance = super().__new__(cls)
        object.__setattr__(instance, '_x', x)
        object.__setattr__(instance, '_y', y)
        return instance

    @property
    def x(self):
        return self._x

    @property
    def y(self):
        return self._y

    def __repr__(self):
        return f"FrozenPoint({self._x}, {self._y})"


point = FrozenPoint(3, 4)
print(point.x)  # 3
# point.x = 5  # AttributeError: 'FrozenPoint' object has no attribute 'x'
```

### Default Values

```python
class User:
    def __init__(self, name, email, preferences=None):
        self.name = name
        self.email = email
        # NEVER use mutable default arguments!
        # Bad: def __init__(self, name, preferences={}):
        self.preferences = preferences if preferences is not None else {}


user1 = User("Alice", "alice@example.com")
user2 = User("Bob", "bob@example.com")
user1.preferences["theme"] = "dark"

print(user1.preferences)  # {'theme': 'dark'}
print(user2.preferences)  # {} - Not affected!
```

---

## Exercises

### Exercise 1: Person Class
Create a `Person` class with `name`, `age`, and `email` attributes. Add methods:
- `introduce()` - returns a greeting string
- `is_adult()` - returns True if age >= 18
- `__repr__` and `__str__` methods

### Exercise 2: Bank Account
Build a `BankAccount` class with:
- `deposit(amount)`, `withdraw(amount)`, `get_balance()` methods
- Validation (no negative deposits, no overdrafts)
- A `transactions` list that records all operations
- `__repr__` showing owner and balance

### Exercise 3: Singleton Pattern
Implement a `DatabaseConnection` singleton using `__new__` that ensures only one instance exists.

### Exercise 4: Node.js Comparison
Rewrite this JavaScript class in Python, including `__repr__`:
```javascript
class Animal {
    constructor(name, sound) {
        this.name = name;
        this.sound = sound;
    }
    speak() { return `${this.name} says ${this.sound}!`; }
}
```

---

## Interview Questions

1. **What is the difference between a class and an object?**
   - A class is a blueprint; an object is an instance of that class.

2. **What is `self` in Python?**
   - `self` refers to the current instance of the class. It's how instance methods access instance data.

3. **What is the difference between `__init__` and `__new__`?**
   - `__new__` creates the instance; `__init__` initializes it.

4. **What is the difference between a class variable and an instance variable?**
   - Class variables are shared across all instances; instance variables are unique to each instance.

---

## Summary

| Concept | Key Points |
|---------|-----------|
| **Classes** | Blueprints for objects, define attributes and methods |
| **Objects** | Instances of classes, created with `ClassName()` |
| **`self`** | Reference to current instance, equivalent to JS `this` |
| **`__init__`** | Constructor method, initializes new instances |
| **`__new__`** | Creates the instance before `__init__` runs |
| **Class Attributes** | Shared by all instances, defined outside methods |
| **Instance Attributes** | Unique to each instance, defined with `self.` |
| **`__repr__`** | Developer-friendly string representation |
| **`__str__`** | User-friendly string representation |
| **`__del__`** | Destructor, called when object is garbage collected |

---

**Next:** [Inheritance & Polymorphism →](./02-inheritance-polymorphism.md)
