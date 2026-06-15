# Encapsulation and Abstraction

> Controlling access, hiding complexity, and designing clean interfaces

**Level:** Intermediate | **Time:** 2.5h | **Prerequisites:** [Inheritance & Polymorphism](./02-inheritance-polymorphism.md)

[Back to Index](../README.md) | [Previous: Inheritance & Polymorphism](./02-inheritance-polymorphism.md) | [Next: ORM Project](./04-orm-project.md)

---

## Prerequisites

Before diving into encapsulation and abstraction, you should be comfortable with:
- Classes, objects, and constructors
- Inheritance and `super()`
- Method overriding and polymorphism
- Basic dunder methods (`__init__`, `__repr__`)

## Learning Outcomes

By the end of this section, you will be able to:
- Implement public, protected, and private attributes
- Understand Python's name mangling mechanism
- Use `@property` for controlled attribute access
- Define abstract classes with ABC and `@abstractmethod`
- Implement static and class methods with `@staticmethod` and `@classmethod`
- Use descriptors for custom attribute behavior
- Apply special/magic methods for rich object behavior
- Choose between composition and inheritance

---

## 1. Encapsulation

### Public Attributes

```python
class User:
    def __init__(self, name, email):
        self.name = name      # Public
        self.email = email    # Public


user = User("Alice", "alice@example.com")
print(user.name)   # Accessible
print(user.email)  # Accessible
```

### Protected Attributes

```python
class BankAccount:
    def __init__(self, owner, balance):
        self.owner = owner
        self._balance = balance  # Protected - convention only
        self._transactions = []

    def deposit(self, amount):
        self._balance += amount
        self._transactions.append(amount)
        return self._balance

    def get_balance(self):
        return self._balance


account = BankAccount("Alice", 1000)
print(account._balance)  # Accessible but should not be accessed directly
```

### Private Attributes

```python
class User:
    def __init__(self, name, password):
        self.name = name
        self.__password = password  # Private - name mangled
        self.__secret = "hidden"

    def check_password(self, password):
        return self.__password == password

    def get_secret(self):
        return self.__secret


user = User("Alice", "secret123")
print(user.name)             # Alice
print(user.check_password("secret123"))  # True

# Direct access fails
try:
    print(user.__password)
except AttributeError as e:
    print(f"Error: {e}")
    # Error: 'User' object has no attribute '__password'

# Name mangling makes it accessible but shouldn't be done
print(user._User__password)   # secret123
print(user._User__secret)     # hidden
```

### Properties

```python
class Circle:
    def __init__(self, radius):
        self._radius = radius

    @property
    def radius(self):
        """Get the radius"""
        return self._radius

    @radius.setter
    def radius(self, value):
        """Set the radius with validation"""
        if value < 0:
            raise ValueError("Radius cannot be negative")
        self._radius = value

    @radius.deleter
    def radius(self):
        """Delete the radius"""
        print("Deleting radius")
        del self._radius

    @property
    def area(self):
        """Computed property - read only"""
        import math
        return math.pi * self._radius ** 2

    @property
    def diameter(self):
        """Computed property"""
        return self._radius * 2


circle = Circle(5)
print(circle.radius)    # 5 (calls getter)
circle.radius = 10      # Calls setter
print(circle.area)      # 314.1592653589793
print(circle.diameter)  # 20

# circle.radius = -5    # ValueError: Radius cannot be negative

del circle.radius       # Deleting radius
```

### Getters and Setters

```python
class Temperature:
    def __init__(self, celsius=0):
        self._celsius = celsius

    @property
    def celsius(self):
        return self._celsius

    @celsius.setter
    def celsius(self, value):
        self._celsius = value

    @property
    def fahrenheit(self):
        return (self._celsius * 9/5) + 32

    @fahrenheit.setter
    def fahrenheit(self, value):
        self._celsius = (value - 32) * 5/9

    @property
    def kelvin(self):
        return self._celsius + 273.15

    @kelvin.setter
    def kelvin(self, value):
        self._celsius = value - 273.15


temp = Temperature(100)
print(temp.celsius)     # 100
print(temp.fahrenheit)  # 212.0
print(temp.kelvin)      # 373.15

temp.fahrenheit = 32
print(temp.celsius)     # 0.0
print(temp.kelvin)      # 273.15
```

### Dataclasses Preview

```python
from dataclasses import dataclass, field
from typing import List

@dataclass
class User:
    name: str
    email: str
    age: int = 0
    is_active: bool = True
    tags: List[str] = field(default_factory=list)

    def __post_init__(self):
        if self.age < 0:
            raise ValueError("Age cannot be negative")
        self.email = self.email.lower()

    @property
    def is_adult(self):
        return self.age >= 18


user = User(name="Alice", email="ALICE@EXAMPLE.COM", age=25)
print(user)                # User(name='Alice', email='alice@example.com', age=25, is_active=True, tags=[])
print(user.is_adult)       # True
print(user == User(name="Alice", email="alice@example.com", age=25))  # True
```

---

## 2. Abstraction

### Abstract Base Classes (ABC)

```python
from abc import ABC, abstractmethod

class Shape(ABC):
    @abstractmethod
    def area(self):
        """Calculate the area of the shape"""
        pass

    @abstractmethod
    def perimeter(self):
        """Calculate the perimeter of the shape"""
        pass

    def describe(self):
        """Concrete method - not abstract"""
        return f"{self.__class__.__name__} with area {self.area():.2f}"


# Cannot instantiate abstract class
try:
    shape = Shape()
except TypeError as e:
    print(f"Error: {e}")
    # Can't instantiate abstract class Shape with abstract methods area, perimeter


class Circle(Shape):
    def __init__(self, radius):
        self.radius = radius

    def area(self):
        import math
        return math.pi * self.radius ** 2

    def perimeter(self):
        import math
        return 2 * math.pi * self.radius


class Rectangle(Shape):
    def __init__(self, width, height):
        self.width = width
        self.height = height

    def area(self):
        return self.width * self.height

    def perimeter(self):
        return 2 * (self.width + self.height)


circle = Circle(5)
rect = Rectangle(4, 6)

print(circle.describe())  # Circle with area 78.54
print(rect.describe())    # Rectangle with area 24.00
```

### Interface Design

```python
from abc import ABC, abstractmethod

class Repository(ABC):
    """Generic repository interface"""

    @abstractmethod
    def find_by_id(self, id):
        pass

    @abstractmethod
    def find_all(self):
        pass

    @abstractmethod
    def save(self, entity):
        pass

    @abstractmethod
    def delete(self, id):
        pass

    @abstractmethod
    def count(self):
        pass


class UserRepository(Repository):
    def __init__(self):
        self._users = {}
        self._next_id = 1

    def find_by_id(self, id):
        return self._users.get(id)

    def find_all(self):
        return list(self._users.values())

    def save(self, entity):
        if entity.get('id') is None:
            entity['id'] = self._next_id
            self._next_id += 1
        self._users[entity['id']] = entity
        return entity

    def delete(self, id):
        if id in self._users:
            del self._users[id]
            return True
        return False

    def count(self):
        return len(self._users)


# Usage
repo = UserRepository()
repo.save({'name': 'Alice', 'email': 'alice@example.com'})
repo.save({'name': 'Bob', 'email': 'bob@example.com'})
print(repo.count())      # 2
print(repo.find_by_id(1))  # {'name': 'Alice', 'email': 'alice@example.com', 'id': 1}
```

---

## 3. Method Overriding and Overloading

### Method Overriding

```python
class Animal:
    def speak(self):
        return "..."


class Dog(Animal):
    def speak(self):  # Override
        return "Woof!"


class Cat(Animal):
    def speak(self):  # Override
        return "Meow!"


animals = [Dog(), Cat(), Animal()]
for animal in animals:
    print(animal.speak())
# Woof!
# Meow!
# ...
```

### Python Doesn't Support Overloading (Traditional)

```python
class Calculator:
    def add(self, a, b=None, c=None):
        if b is not None and c is not None:
            return a + b + c
        elif b is not None:
            return a + b
        return a


calc = Calculator()
print(calc.add(5))        # 5
print(calc.add(5, 3))     # 8
print(calc.add(5, 3, 2))  # 10
```

### `functools.singledispatch`

```python
from functools import singledispatch

@singledispatch
def process(value):
    raise TypeError(f"Unsupported type: {type(value)}")


@process.register(int)
def _(value):
    return value * 2


@process.register(str)
def _(value):
    return value.upper()


@process.register(list)
def _(value):
    return [process(item) for item in value]


print(process(5))           # 10
print(process("hello"))     # HELLO
print(process([1, "two", 3]))  # [2, 'TWO', 6]
```

---

## 4. Static Methods and Class Methods

### `@staticmethod`

```python
class MathUtils:
    @staticmethod
    def add(a, b):
        return a + b

    @staticmethod
    def multiply(a, b):
        return a * b

    @staticmethod
    def is_even(n):
        return n % 2 == 0


# No instance or class needed
print(MathUtils.add(5, 3))        # 8
print(MathUtils.multiply(4, 2))   # 8
print(MathUtils.is_even(7))       # False
```

### `@classmethod`

```python
class Date:
    def __init__(self, year, month, day):
        self.year = year
        self.month = month
        self.day = day

    def __repr__(self):
        return f"Date({self.year}, {self.month}, {self.day})"

    @classmethod
    def from_string(cls, date_string):
        """Alternative constructor from string"""
        year, month, day = map(int, date_string.split('-'))
        return cls(year, month, day)

    @classmethod
    def from_timestamp(cls, timestamp):
        """Alternative constructor from timestamp"""
        from datetime import datetime
        dt = datetime.fromtimestamp(timestamp)
        return cls(dt.year, dt.month, dt.day)


# Regular constructor
date1 = Date(2024, 1, 15)

# Alternative constructors
date2 = Date.from_string("2024-06-20")
date3 = Date.from_timestamp(1700000000)

print(date1)  # Date(2024, 1, 15)
print(date2)  # Date(2024, 6, 20)
print(date3)  # Date(2023, 11, 14)
```

### Factory Methods

```python
class User:
    def __init__(self, name, email, role):
        self.name = name
        self.email = email
        self.role = role

    def __repr__(self):
        return f"User(name='{self.name}', role='{self.role}')"

    @classmethod
    def create_admin(cls, name, email):
        return cls(name, email, role="admin")

    @classmethod
    def create_user(cls, name, email):
        return cls(name, email, role="user")

    @classmethod
    def create_moderator(cls, name, email):
        return cls(name, email, role="moderator")


admin = User.create_admin("Alice", "alice@example.com")
user = User.create_user("Bob", "bob@example.com")
mod = User.create_moderator("Charlie", "charlie@example.com")

print(admin)  # User(name='Alice', role='admin')
print(user)   # User(name='Bob', role='user')
print(mod)    # User(name='Charlie', role='moderator')
```

---

## 5. Properties and Descriptors

### Computed Properties

```python
class Employee:
    def __init__(self, first_name, last_name, salary):
        self.first_name = first_name
        self.last_name = last_name
        self.salary = salary

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}"

    @property
    def annual_salary(self):
        return self.salary * 12

    @property
    def tax_rate(self):
        if self.salary > 10000:
            return 0.30
        elif self.salary > 5000:
            return 0.20
        return 0.10

    @property
    def net_annual_salary(self):
        return self.annual_salary * (1 - self.tax_rate)

    @full_name.setter
    def full_name(self, name):
        first, last = name.split(' ', 1)
        self.first_name = first
        self.last_name = last


emp = Employee("John", "Doe", 8000)
print(emp.full_name)          # John Doe
print(emp.annual_salary)      # 96000
print(f"Tax rate: {emp.tax_rate:.0%}")  # Tax rate: 20%
print(f"Net: ${emp.net_annual_salary:,.2f}")  # Net: $76,800.00

emp.full_name = "Jane Smith"
print(emp.first_name)  # Jane
print(emp.last_name)   # Smith
```

### Descriptors

```python
class Validated:
    """A descriptor that validates values"""

    def __init__(self, min_value=None, max_value=None):
        self.min_value = min_value
        self.max_value = max_value

    def __set_name__(self, owner, name):
        self.name = name

    def __get__(self, obj, objtype=None):
        if obj is None:
            return self
        return obj.__dict__.get(self.name)

    def __set__(self, obj, value):
        if self.min_value is not None and value < self.min_value:
            raise ValueError(f"{self.name} must be >= {self.min_value}")
        if self.max_value is not None and value > self.max_value:
            raise ValueError(f"{self.name} must be <= {self.max_value}")
        obj.__dict__[self.name] = value


class Student:
    age = Validated(min_value=0, max_value=150)
    grade = Validated(min_value=0, max_value=100)

    def __init__(self, name, age, grade):
        self.name = name
        self.age = age
        self.grade = grade


student = Student("Alice", 20, 95)
print(student.age)     # 20

try:
    student.age = -5    # ValueError: age must be >= 0
except ValueError as e:
    print(e)

try:
    student.grade = 150  # ValueError: grade must be <= 100
except ValueError as e:
    print(e)
```

---

## 6. Special/Magic Methods (Dunder Methods)

### Complete Reference

```python
class Book:
    def __init__(self, title, author, pages, price):
        self.title = title
        self.author = author
        self.pages = pages
        self.price = price

    # String representations
    def __repr__(self):
        return f"Book('{self.title}', '{self.author}', {self.pages}, {self.price})"

    def __str__(self):
        return f"'{self.title}' by {self.author}"

    # Comparison operators
    def __eq__(self, other):
        return self.title == other.title and self.author == other.author

    def __lt__(self, other):
        return self.price < other.price

    def __le__(self, other):
        return self.price <= other.price

    def __gt__(self, other):
        return self.price > other.price

    def __ge__(self, other):
        return self.price >= other.price

    def __ne__(self, other):
        return not self.__eq__(other)

    # Arithmetic operators
    def __add__(self, other):
        return self.price + other.price

    def __sub__(self, other):
        return self.price - other.price

    def __mul__(self, scalar):
        return self.price * scalar

    # Container behavior
    def __len__(self):
        return self.pages

    def __contains__(self, word):
        return word.lower() in self.title.lower()

    # Hashing
    def __hash__(self):
        return hash((self.title, self.author))

    # Callable
    def __call__(self, discount=0):
        return self.price * (1 - discount / 100)


book1 = Book("Python Crash Course", "Eric Matthes", 544, 29.99)
book2 = Book("Automate the Boring Stuff", "Al Sweigart", 592, 24.99)

print(book1)                    # 'Python Crash Course' by Eric Matthes
print(repr(book1))              # Book('Python Crash Course', 'Eric Matthes', 544, 29.99)
print(book1 < book2)            # False
print(book1 + book2)            # 54.98
print(len(book1))               # 544
print("Python" in book1)        # True
print(book1(10))                # 26.991 (10% discount)
```

### Context Manager Protocol

```python
class FileManager:
    def __init__(self, filename, mode):
        self.filename = filename
        self.mode = mode
        self.file = None

    def __enter__(self):
        print(f"Opening {self.filename}")
        self.file = open(self.filename, self.mode)
        return self.file

    def __exit__(self, exc_type, exc_val, exc_tb):
        if self.file:
            self.file.close()
        print(f"Closing {self.filename}")
        if exc_type:
            print(f"Exception occurred: {exc_val}")
        return False  # Don't suppress exceptions


# Usage with 'with' statement
with FileManager("test.txt", "w") as f:
    f.write("Hello, World!")
# Opening test.txt
# Closing test.txt
```

### Iterator Protocol

```python
class Counter:
    def __init__(self, start, end):
        self.current = start
        self.end = end

    def __iter__(self):
        return self

    def __next__(self):
        if self.current > self.end:
            raise StopIteration
        value = self.current
        self.current += 1
        return value


counter = Counter(1, 5)
for num in counter:
    print(num, end=" ")  # 1 2 3 4 5
```

---

## 7. Composition vs Inheritance

### When to Use Composition

```python
# Composition - HAS-A relationship
class Engine:
    def __init__(self, horsepower):
        self.horsepower = horsepower

    def start(self):
        return "Engine started"


class Wheel:
    def __init__(self, size):
        self.size = size


class Car:
    def __init__(self, make, model, engine, wheels):
        self.make = make
        self.model = model
        self.engine = engine  # HAS-A Engine
        self.wheels = wheels  # HAS-A list of Wheels

    def start(self):
        return f"{self.make} {self.model}: {self.engine.start()}"


engine = Engine(200)
wheels = [Wheel(18) for _ in range(4)]
car = Car("Toyota", "Camry", engine, wheels)
print(car.start())  # Toyota Camry: Engine started
```

### When to Use Inheritance

```python
# Inheritance - IS-A relationship
class Vehicle:
    def __init__(self, make, model, year):
        self.make = make
        self.model = model
        self.year = year

    def start(self):
        return f"{self.make} {self.model} started"

    def __str__(self):
        return f"{self.year} {self.make} {self.model}"


class Car(Vehicle):  # Car IS-A Vehicle
    def __init__(self, make, model, year, num_doors):
        super().__init__(make, model, year)
        self.num_doors = num_doors


class Truck(Vehicle):  # Truck IS-A Vehicle
    def __init__(self, make, model, year, payload_capacity):
        super().__init__(make, model, year)
        self.payload_capacity = payload_capacity


car = Car("Toyota", "Camry", 2024, 4)
truck = Truck("Ford", "F-150", 2024, 2000)

print(car)     # 2024 Toyota Camry
print(truck)   # 2024 Ford F-150
```

### SOLID Principles Preview

```python
from abc import ABC, abstractmethod

# Single Responsibility
class User:
    def __init__(self, name, email):
        self.name = name
        self.email = email


class UserRepository:
    def save(self, user):
        print(f"Saving {user.name}")


class EmailService:
    def send(self, user, message):
        print(f"Sending to {user.email}: {message}")


# Open/Closed
class Discount(ABC):
    @abstractmethod
    def calculate(self, price):
        pass


class PercentageDiscount(Discount):
    def __init__(self, percentage):
        self.percentage = percentage

    def calculate(self, price):
        return price * (1 - self.percentage / 100)


class FixedDiscount(Discount):
    def __init__(self, amount):
        self.amount = amount

    def calculate(self, price):
        return max(0, price - self.amount)
```

---

## Exercises

### Exercise 1: Protected ATM
Create a `BankAccount` class with:
- Private `__balance` attribute
- `@property` for balance (read-only externally)
- Deposit/withdraw methods with validation
- Transaction history using a protected `_transactions` list

### Exercise 2: Abstract Notification System
Design an abstract `Notification` class with:
- Abstract methods: `send()`, `format_message()`
- Subclasses: `EmailNotification`, `SMSNotification`, `PushNotification`
- A `NotificationService` that sends via any notification type

### Exercise 3: Descriptor-Based Validation
Create a `ValidatedString` descriptor that:
- Validates minimum/maximum length
- Strips whitespace
- Can be used as a class attribute decorator

### Exercise 4: Context Manager
Build a `Timer` context manager that:
- Prints elapsed time when the block exits
- Uses `__enter__` and `__exit__`
- Works with `with` statement

---

## Interview Questions

1. **What are properties in Python?**
   - A way to implement getters, setters, and deleters using decorators.

2. **What is name mangling?**
   - Python's mechanism to make private attributes harder to access externally by prefixing them with `__`.

3. **What are abstract classes?**
   - Classes that cannot be instantiated and define abstract methods that must be implemented by subclasses.

4. **What is the difference between `@staticmethod` and `@classmethod`?**
   - Static methods don't receive any implicit first argument; class methods receive the class as the first argument.

5. **What are descriptors?**
   - Objects that define `__get__`, `__set__`, or `__delete__` methods to customize attribute access.

6. **What are dunder methods?**
   - Special methods prefixed and suffixed with `__` that define class behavior (e.g., `__init__`, `__str__`, `__add__`).

7. **What is composition?**
   - A design principle where classes contain instances of other classes to achieve code reuse (HAS-A relationship).

---

## Summary

| Concept | Key Points |
|---------|-----------|
| **Public Attributes** | Accessible from anywhere |
| **Protected Attributes** | Convention: prefix with `_` |
| **Private Attributes** | Name mangled: prefix with `__` |
| **`@property`** | Controlled access with getter/setter/deleter |
| **ABC** | Abstract Base Classes, cannot be instantiated |
| **`@abstractmethod`** | Forces subclasses to implement methods |
| **`@staticmethod`** | No implicit first argument |
| **`@classmethod`** | Receives class as first argument (`cls`) |
| **Descriptors** | Customize attribute access with `__get__`/`__set__` |
| **Magic Methods** | Define operator behavior and protocols |
| **Composition** | HAS-A relationship, prefer over deep inheritance |
| **SOLID** | Design principles for maintainable code |

---

**← [Inheritance & Polymorphism](./02-inheritance-polymorphism.md)** | **[Back to Index](../README.md)** | **[ORM Project →](./04-orm-project.md)**
