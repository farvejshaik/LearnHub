# Inheritance and Polymorphism

> Extending classes and enabling flexible, reusable code through OOP hierarchies

**Level:** Intermediate | **Time:** 2.5h | **Prerequisites:** [Classes & Objects](./01-classes-objects.md)

[Back to Index](../README.md) | [Previous: Classes & Objects](./01-classes-objects.md) | [Next: Encapsulation & Abstraction](./03-encapsulation-abstraction.md)

---

## Prerequisites

Before diving into inheritance and polymorphism, you should be comfortable with:
- Defining classes and creating objects
- Instance and class attributes
- Instance methods and `self`
- `__init__` constructors

## Learning Outcomes

By the end of this section, you will be able to:
- Implement single, multiple, multilevel, and hierarchical inheritance
- Use `super()` effectively and understand MRO
- Apply `isinstance()` and `issubclass()` for type checking
- Understand and resolve the diamond problem
- Use duck typing and method overriding
- Implement operator overloading with dunder methods

---

## 1. Inheritance

### Single Inheritance

```python
class Animal:
    def __init__(self, name, species, sound):
        self.name = name
        self.species = species
        self.sound = sound

    def speak(self):
        return f"{self.name} says {self.sound}!"

    def __repr__(self):
        return f"Animal(name='{self.name}', species='{self.species}')"


class Dog(Animal):
    def __init__(self, name, breed, sound="Woof"):
        super().__init__(name, species="Dog", sound=sound)
        self.breed = breed

    def fetch(self, item):
        return f"{self.name} fetches the {item}!"

    def __repr__(self):
        return f"Dog(name='{self.name}', breed='{self.breed}')"


class Cat(Animal):
    def __init__(self, name, indoor=True, sound="Meow"):
        super().__init__(name, species="Cat", sound=sound)
        self.indoor = indoor

    def scratch(self):
        return f"{self.name} scratches the furniture!"


dog = Dog("Buddy", "Golden Retriever")
cat = Cat("Whiskers")

print(dog.speak())       # Buddy says Woof!
print(dog.fetch("ball")) # Buddy fetches the ball!
print(cat.speak())       # Whiskers says Meow!
print(cat.scratch())     # Whiskers scratches the furniture!

# Inheritance check
print(isinstance(dog, Dog))    # True
print(isinstance(dog, Animal)) # True
print(isinstance(cat, Dog))    # False
```

### Multiple Inheritance

```python
class Flyable:
    def fly(self):
        return f"{self.name} is flying!"


class Swimmable:
    def swim(self):
        return f"{self.name} is swimming!"


class Duck(Animal, Flyable, Swimmable):
    def __init__(self, name):
        super().__init__(name, species="Duck", sound="Quack")

    def walk(self):
        return f"{self.name} is waddling!"


duck = Duck("Donald")
print(duck.speak())  # Donald says Quack! (from Animal)
print(duck.fly())    # Donald is flying! (from Flyable)
print(duck.swim())   # Donald is swimming! (from Swimmable)
print(duck.walk())   # Donald is waddling! (from Duck)
```

### Multilevel Inheritance

```python
class LivingThing:
    def __init__(self, name):
        self.name = name
        self.is_alive = True

    def breathe(self):
        return f"{self.name} is breathing"


class Animal(LivingThing):
    def __init__(self, name, species):
        super().__init__(name)
        self.species = species

    def move(self):
        return f"{self.name} is moving"


class Dog(Animal):
    def __init__(self, name, breed):
        super().__init__(name, species="Canine")
        self.breed = breed

    def bark(self):
        return f"{self.name} says Woof!"


dog = Dog("Rex", "German Shepherd")
print(dog.breathe())  # Rex is breathing (from LivingThing)
print(dog.move())     # Rex is moving (from Animal)
print(dog.bark())     # Rex says Woof! (from Dog)
```

### Hierarchical Inheritance

```python
class Shape:
    def __init__(self, color="black"):
        self.color = color

    def area(self):
        raise NotImplementedError("Subclasses must implement area()")

    def __repr__(self):
        return f"{self.__class__.__name__}(color='{self.color}')"


class Circle(Shape):
    def __init__(self, radius, color="black"):
        super().__init__(color)
        self.radius = radius

    def area(self):
        import math
        return math.pi * self.radius ** 2


class Rectangle(Shape):
    def __init__(self, width, height, color="black"):
        super().__init__(color)
        self.width = width
        self.height = height

    def area(self):
        return self.width * self.height


class Triangle(Shape):
    def __init__(self, base, height, color="black"):
        super().__init__(color)
        self.base = base
        self.height = height

    def area(self):
        return 0.5 * self.base * self.height


circle = Circle(5, "red")
rectangle = Rectangle(4, 6, "blue")
triangle = Triangle(3, 8, "green")

print(circle.area())     # 78.53981633974483
print(rectangle.area())  # 24
print(triangle.area())   # 12.0
```

### The `super()` Function

```python
class Person:
    def __init__(self, name, age):
        self.name = name
        self.age = age

    def introduce(self):
        return f"I'm {self.name}, {self.age} years old"


class Student(Person):
    def __init__(self, name, age, school, gpa):
        super().__init__(name, age)  # Call parent __init__
        self.school = school
        self.gpa = gpa

    def introduce(self):
        # Extend parent method
        base = super().introduce()
        return f"{base} and I study at {self.school}"


class GraduateStudent(Student):
    def __init__(self, name, age, school, gpa, thesis_topic):
        super().__init__(name, age, school, gpa)
        self.thesis_topic = thesis_topic

    def introduce(self):
        base = super().introduce()
        return f"{base}. My thesis is on {self.thesis_topic}"


grad = GraduateStudent("Alice", 28, "MIT", 3.9, "Machine Learning")
print(grad.introduce())
# I'm Alice, 28 years old and I study at MIT. My thesis is on Machine Learning
```

### Method Resolution Order (MRO)

```python
class A:
    def greet(self):
        return "Hello from A"


class B(A):
    def greet(self):
        return "Hello from B"


class C(A):
    def greet(self):
        return "Hello from C"


class D(B, C):
    pass


d = D()
print(d.greet())  # Hello from B
print(D.__mro__)
# (<class 'D'>, <class 'B'>, <class 'C'>, <class 'A'>, <class 'object'>)
print(D.mro())    # Same as above
```

### `isinstance()` and `issubclass()`

```python
class Animal:
    pass

class Dog(Animal):
    pass

class Cat(Animal):
    pass

dog = Dog()

print(isinstance(dog, Dog))     # True
print(isinstance(dog, Animal))  # True
print(isinstance(dog, Cat))     # False
print(isinstance(dog, (Dog, Cat)))  # True (tuple check)

print(issubclass(Dog, Animal))  # True
print(issubclass(Cat, Animal))  # True
print(issubclass(Dog, Cat))     # False
print(issubclass(Dog, (Dog, Cat)))  # True
```

### The Diamond Problem

```python
class A:
    def greet(self):
        return "Hello from A"


class B(A):
    def greet(self):
        return "Hello from B"


class C(A):
    def greet(self):
        return "Hello from C"


class D(B, C):
    def greet(self):
        # Explicitly choose which parent to call
        return f"Hello from D. B says: {B.greet(self)}. C says: {C.greet(self)}"


d = D()
print(d.greet())
# Hello from D. B says: Hello from B. C says: Hello from C

# Python uses C3 linearization (MRO) to resolve the diamond
print(D.__mro__)
# (D, B, C, A, object)
```

---

## 2. Polymorphism

### Duck Typing

```python
class Duck:
    def speak(self):
        return "Quack!"

    def walk(self):
        return "Waddle waddle"


class Dog:
    def speak(self):
        return "Woof!"

    def walk(self):
        return "Trot trot"


class Cat:
    def speak(self):
        return "Meow!"

    def walk(self):
        return "Sneak sneak"


def animal_show(animal):
    """Works with ANY object that has speak() and walk() methods"""
    print(f"Sound: {animal.speak()}")
    print(f"Movement: {animal.walk()}")


# Duck typing - no inheritance needed!
for animal in [Duck(), Dog(), Cat()]:
    animal_show(animal)
    print()


# Even non-animal classes work!
class Robot:
    def speak(self):
        return "Beep boop!"

    def walk(self):
        return "Rolling on wheels"


animal_show(Robot())  # Works perfectly!
```

### Method Overriding

```python
class Employee:
    def __init__(self, name, salary):
        self.name = name
        self.salary = salary

    def calculate_bonus(self):
        return self.salary * 0.10

    def __repr__(self):
        return f"Employee(name='{self.name}', salary={self.salary})"


class Manager(Employee):
    def __init__(self, name, salary, department):
        super().__init__(name, salary)
        self.department = department

    def calculate_bonus(self):
        return self.salary * 0.20  # Override: managers get 20%

    def __repr__(self):
        return f"Manager(name='{self.name}', salary={self.salary}, dept='{self.department}')"


class Developer(Employee):
    def __init__(self, name, salary, languages):
        super().__init__(name, salary)
        self.languages = languages

    def calculate_bonus(self):
        return self.salary * 0.15  # Override: developers get 15%


employees = [
    Employee("Alice", 50000),
    Manager("Bob", 80000, "Engineering"),
    Developer("Charlie", 60000, ["Python", "JavaScript"]),
]

for emp in employees:
    print(f"{emp.name}: Bonus = ${emp.calculate_bonus():,.2f}")
# Alice: Bonus = $5,000.00
# Bob: Bonus = $16,000.00
# Charlie: Bonus = $9,000.00
```

### Operator Overloading

```python
class Vector:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    # Addition
    def __add__(self, other):
        return Vector(self.x + other.x, self.y + other.y)

    # Subtraction
    def __sub__(self, other):
        return Vector(self.x - other.x, self.y - other.y)

    # Multiplication (scalar)
    def __mul__(self, scalar):
        return Vector(self.x * scalar, self.y * scalar)

    # Division (scalar)
    def __truediv__(self, scalar):
        return Vector(self.x / scalar, self.y / scalar)

    # Negation
    def __neg__(self):
        return Vector(-self.x, -self.y)

    # Absolute value (magnitude)
    def __abs__(self):
        return (self.x ** 2 + self.y ** 2) ** 0.5

    # String representation
    def __repr__(self):
        return f"Vector({self.x}, {self.y})"

    # Equality
    def __eq__(self, other):
        return self.x == other.x and self.y == other.y


v1 = Vector(2, 3)
v2 = Vector(1, 1)

print(v1 + v2)       # Vector(3, 4)
print(v1 - v2)       # Vector(1, 2)
print(v1 * 3)        # Vector(6, 9)
print(v1 / 2)        # Vector(1.0, 1.5)
print(-v1)           # Vector(-2, -3)
print(abs(v1))       # 3.605551275463989
print(v1 == v2)      # False
print(v1 == Vector(2, 3))  # True
```

### Comparison Operators

```python
class Student:
    def __init__(self, name, gpa):
        self.name = name
        self.gpa = gpa

    def __eq__(self, other):
        return self.gpa == other.gpa

    def __lt__(self, other):
        return self.gpa < other.gpa

    def __le__(self, other):
        return self.gpa <= other.gpa

    def __gt__(self, other):
        return self.gpa > other.gpa

    def __ge__(self, other):
        return self.gpa >= other.gpa

    def __ne__(self, other):
        return self.gpa != other.gpa

    def __repr__(self):
        return f"Student(name='{self.name}', gpa={self.gpa})"


students = [
    Student("Alice", 3.8),
    Student("Bob", 3.5),
    Student("Charlie", 3.9),
    Student("Diana", 3.8),
]

# Python automatically uses comparison operators
print(sorted(students))
# [Student(name='Bob', gpa=3.5), Student(name='Alice', gpa=3.8),
#  Student(name='Diana', gpa=3.8), Student(name='Charlie', gpa=3.9)]

print(Student("Alice", 3.8) > Student("Bob", 3.5))   # True
print(Student("Alice", 3.8) == Student("Diana", 3.8)) # True
```

### Container Behavior

```python
class Playlist:
    def __init__(self, name):
        self.name = name
        self._songs = []

    def __len__(self):
        return len(self._songs)

    def __getitem__(self, index):
        return self._songs[index]

    def __setitem__(self, index, value):
        self._songs[index] = value

    def __delitem__(self, index):
        del self._songs[index]

    def __contains__(self, song):
        return song in self._songs

    def __iter__(self):
        return iter(self._songs)

    def add(self, song):
        self._songs.append(song)
        return self


playlist = Playlist("My Favorites")
playlist.add("Bohemian Rhapsody")
playlist.add("Stairway to Heaven")
playlist.add("Hotel California")

print(len(playlist))          # 3
print(playlist[0])            # Bohemian Rhapsody
print("Hotel California" in playlist)  # True

for song in playlist:
    print(song)

del playlist[1]
print(playlist._songs)  # ['Bohemian Rhapsody', 'Hotel California']
```

---

## Exercises

### Exercise 1: Animal Hierarchy
Create a base `Animal` class and subclass it into `Dog`, `Cat`, and `Bird`. Each should override a `speak()` method and add a unique method. Use `super()` in constructors.

### Exercise 2: Shape Calculator
Implement a `Shape` base class with abstract `area()` and `perimeter()` methods. Create `Circle`, `Rectangle`, and `Triangle` subclasses. Demonstrate polymorphism by storing all shapes in a list and calling `area()` on each.

### Exercise 3: Vector Math
Extend the `Vector` class to support:
- Dot product (`__matmul__` or custom method)
- `__len__` returning the magnitude as an integer
- Comparison by magnitude

### Exercise 4: Employee System
Build an employee system with `Employee`, `Manager`, and `Developer` classes. Use inheritance and method overriding to calculate bonuses differently for each role.

---

## Interview Questions

1. **What is the difference between single and multiple inheritance?**
   - Single inheritance: a class inherits from one parent. Multiple inheritance: a class inherits from two or more parents.

2. **What is method resolution order (MRO)?**
   - The order Python searches for methods in a class hierarchy, especially with multiple inheritance. Uses C3 linearization.

3. **What is the diamond problem?**
   - A situation in multiple inheritance where a class inherits from two classes that share a common parent. Python resolves it via MRO.

4. **What is duck typing?**
   - An object's suitability is determined by the presence of certain methods and properties, rather than its type. "If it quacks like a duck..."

---

## Summary

| Concept | Key Points |
|---------|-----------|
| **Single Inheritance** | Child inherits from one parent |
| **Multiple Inheritance** | Child inherits from multiple parents |
| **Multilevel Inheritance** | Chain: A → B → C |
| **Hierarchical Inheritance** | Multiple children from one parent |
| **`super()`** | Calls parent class methods |
| **MRO** | Determines method lookup order (C3 linearization) |
| **`isinstance()`** | Checks if object is instance of a class |
| **`issubclass()`** | Checks if class is subclass of another |
| **Duck Typing** | Object behavior determined by methods, not type |
| **Method Overriding** | Child redefines parent methods |
| **Operator Overloading** | Define behavior for `+`, `-`, `==`, etc. |

---

**← [Classes & Objects](./01-classes-objects.md)** | **[Back to Index](../README.md)** | **[Encapsulation & Abstraction →](./03-encapsulation-abstraction.md)**
