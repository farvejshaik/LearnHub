# Mini-Project: Simple ORM

> Build a lightweight ORM from scratch

**Level:** Intermediate | **Time:** 4h

[Back to Index](../README.md) | [Previous: Encapsulation](./03-encapsulation-abstraction.md)

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Requirements](#requirements)
3. [Field Base Class](#field-base-class)
4. [Model Base Class with Metaclass](#model-base-class-with-metaclass)
5. [Database Wrapper](#database-wrapper)
6. [CRUD Methods](#crud-methods)
7. [Query Builder](#query-builder)
8. [Validators](#validators)
9. [Relationships](#relationships)
10. [Usage Examples](#usage-examples)
11. [Full Working Code](#full-working-code)
12. [Exercises](#exercises)
13. [Next Steps](#next-steps)

---

## Project Overview

We'll build a simplified ORM (Object-Relational Mapper) similar to Django ORM or SQLAlchemy. This project demonstrates all OOP concepts: **inheritance**, **polymorphism**, **encapsulation**, **abstraction**, **metaclasses**, and **properties**.

### What You'll Learn

- How metaclasses intercept class creation
- How `__set_name__` enables field introspection
- How to translate Python objects to SQL queries and back
- How to build chainable query APIs
- How to validate data at field and model level

---

## Requirements

- Python 3.10+
- SQLite3 (built-in)
- No external dependencies

| Feature | Description |
|---------|-------------|
| Field types | `CharField`, `IntegerField`, `FloatField`, `BooleanField`, `DateTimeField` |
| CRUD | `save`, `delete`, `get`, `filter`, `all` |
| Query builder | Chainable `.filter().order_by().limit()` API |
| Validation | Field-level and custom validators |
| Relationships | `has_one`, `has_many` declarations |

### Project Structure

```
simple_orm/
├── __init__.py
├── fields.py
├── models.py
├── database.py
├── queries.py
└── validators.py
```

---

## Field Base Class

Fields define how data maps between Python types and database columns.

```python
# fields.py

class Field:
    def __init__(self, primary_key=False, null=False, default=None):
        self.primary_key = primary_key
        self.null = null
        self.default = default
        self.name = None

    def __set_name__(self, owner, name):
        self.name = name

    def validate(self, value):
        if value is None and not self.null:
            raise ValueError(f"{self.name} cannot be null")
        return value

    def to_python(self, value):
        return value

    def to_db(self, value):
        return value


class CharField(Field):
    def __init__(self, max_length=255, **kwargs):
        super().__init__(**kwargs)
        self.max_length = max_length

    def validate(self, value):
        value = super().validate(value)
        if value is not None and len(value) > self.max_length:
            raise ValueError(f"{self.name} exceeds max length of {self.max_length}")
        return value

    def to_python(self, value):
        return str(value) if value is not None else None


class IntegerField(Field):
    def __init__(self, min_value=None, max_value=None, **kwargs):
        super().__init__(**kwargs)
        self.min_value = min_value
        self.max_value = max_value

    def validate(self, value):
        value = super().validate(value)
        if value is not None:
            if not isinstance(value, int):
                raise TypeError(f"{self.name} must be an integer")
            if self.min_value is not None and value < self.min_value:
                raise ValueError(f"{self.name} must be >= {self.min_value}")
            if self.max_value is not None and value > self.max_value:
                raise ValueError(f"{self.name} must be <= {self.max_value}")
        return value

    def to_python(self, value):
        return int(value) if value is not None else None


class FloatField(Field):
    def __init__(self, min_value=None, max_value=None, **kwargs):
        super().__init__(**kwargs)
        self.min_value = min_value
        self.max_value = max_value

    def validate(self, value):
        value = super().validate(value)
        if value is not None:
            if not isinstance(value, (int, float)):
                raise TypeError(f"{self.name} must be a number")
            if self.min_value is not None and value < self.min_value:
                raise ValueError(f"{self.name} must be >= {self.min_value}")
            if self.max_value is not None and value > self.max_value:
                raise ValueError(f"{self.name} must be <= {self.max_value}")
        return value

    def to_python(self, value):
        return float(value) if value is not None else None


class BooleanField(Field):
    def validate(self, value):
        value = super().validate(value)
        if value is not None and not isinstance(value, bool):
            raise TypeError(f"{self.name} must be a boolean")
        return value

    def to_python(self, value):
        return bool(value) if value is not None else None


class DateTimeField(Field):
    def __init__(self, auto_now=False, auto_now_add=False, **kwargs):
        super().__init__(**kwargs)
        self.auto_now = auto_now
        self.auto_now_add = auto_now_add

    def to_python(self, value):
        from datetime import datetime
        if value is None:
            return None
        if isinstance(value, datetime):
            return value
        return datetime.fromisoformat(value)

    def to_db(self, value):
        return value.isoformat() if value is not None else None


class ForeignKey(Field):
    def __init__(self, to_model, **kwargs):
        super().__init__(**kwargs)
        self.to_model = to_model

    def validate(self, value):
        value = super().validate(value)
        if value is not None and not isinstance(value, self.to_model):
            raise TypeError(f"{self.name} must be a {self.to_model.__name__} instance")
        return value
```

---

## Model Base Class with Metaclass

The metaclass intercepts class creation, collects all `Field` instances, and stores them in `_fields`.

```python
# models.py

from fields import Field, ForeignKey
from database import db


class ModelMeta(type):
    def __new__(mcs, name, bases, namespace):
        fields = {}
        meta = namespace.get('Meta', None)
        table_name = getattr(meta, 'db_table', name.lower() + 's')

        for key, value in namespace.items():
            if isinstance(value, Field):
                fields[key] = value

        namespace['_fields'] = fields
        namespace['_table_name'] = table_name
        return super().__new__(mcs, name, bases, namespace)


class Model(metaclass=ModelMeta):
    def __init__(self, **kwargs):
        self._data = {}
        self._is_new = True
        self._id = None

        for name, field in self._fields.items():
            if name in kwargs:
                setattr(self, name, kwargs[name])
            elif field.default is not None:
                setattr(self, name, field.default)
            elif field.primary_key:
                setattr(self, name, None)

    def __getattr__(self, name):
        if name.startswith('_'):
            raise AttributeError(name)
        return self._data.get(name)

    def __setattr__(self, name, value):
        if name.startswith('_'):
            super().__setattr__(name, value)
        elif name in self._fields:
            self._data[name] = self._fields[name].validate(value)
        else:
            super().__setattr__(name, value)

    def __repr__(self):
        fields = ', '.join(f"{k}={v!r}" for k, v in self._data.items())
        return f"{self.__class__.__name__}({fields})"

    def __eq__(self, other):
        return isinstance(other, self.__class__) and self._id == other._id

    def __hash__(self):
        return hash((self.__class__, self._id))
```

---

## Database Wrapper

```python
# database.py

import sqlite3
from contextlib import contextmanager


class Database:
    def __init__(self, db_path=":memory:"):
        self.db_path = db_path
        self.connection = None

    def connect(self):
        self.connection = sqlite3.connect(self.db_path)
        self.connection.row_factory = sqlite3.Row
        return self

    def disconnect(self):
        if self.connection:
            self.connection.close()
            self.connection = None

    @contextmanager
    def cursor(self):
        if not self.connection:
            self.connect()
        cur = self.connection.cursor()
        try:
            yield cur
            self.connection.commit()
        except Exception:
            self.connection.rollback()
            raise
        finally:
            cur.close()

    def execute(self, query, params=None):
        with self.cursor() as cur:
            cur.execute(query, params or ())
            return cur


db = Database()
```

---

## CRUD Methods

```python
class Model(metaclass=ModelMeta):
    # ... (from above)

    def save(self):
        if self._is_new:
            self._insert()
        else:
            self._update()

    def _insert(self):
        fields = {k: v for k, v in self._data.items() if v is not None}
        if not fields:
            return
        columns = ', '.join(fields.keys())
        placeholders = ', '.join(['?' for _ in fields])
        query = f"INSERT INTO {self._table_name} ({columns}) VALUES ({placeholders})"
        cur = db.execute(query, list(fields.values()))
        self._id = cur.lastrowid
        self._is_new = False

    def _update(self):
        if self._id is None:
            raise ValueError("Cannot update model without ID")
        fields = {k: v for k, v in self._data.items() if k != 'id'}
        set_clause = ', '.join(f"{k} = ?" for k in fields.keys())
        values = list(fields.values()) + [self._id]
        db.execute(f"UPDATE {self._table_name} SET {set_clause} WHERE id = ?", values)

    def delete(self):
        if self._id is None:
            raise ValueError("Cannot delete model without ID")
        db.execute(f"DELETE FROM {self._table_name} WHERE id = ?", (self._id,))
        self._id = None
        self._is_new = True

    @classmethod
    def create_table(cls):
        field_defs = []
        for name, field in cls._fields.items():
            sql_type = cls._get_sql_type(field)
            constraints = []
            if field.primary_key:
                constraints.append("PRIMARY KEY AUTOINCREMENT")
            if not field.null:
                constraints.append("NOT NULL")
            field_defs.append(f"{name} {sql_type} {' '.join(constraints)}")
        db.execute(f"CREATE TABLE IF NOT EXISTS {cls._table_name} ({', '.join(field_defs)})")

    @classmethod
    def _get_sql_type(cls, field):
        from fields import CharField, IntegerField, FloatField, BooleanField, DateTimeField
        type_map = {
            CharField: "TEXT", IntegerField: "INTEGER", FloatField: "REAL",
            BooleanField: "BOOLEAN", DateTimeField: "TEXT",
        }
        return type_map.get(field.__class__, "TEXT")

    @classmethod
    def get(cls, id):
        cur = db.execute(f"SELECT * FROM {cls._table_name} WHERE id = ?", (id,))
        row = cur.fetchone()
        return cls._from_row(row) if row else None

    @classmethod
    def get_all(cls):
        cur = db.execute(f"SELECT * FROM {cls._table_name}")
        return [cls._from_row(row) for row in cur.fetchall()]

    @classmethod
    def filter(cls, **kwargs):
        conditions = [f"{k} = ?" for k in kwargs]
        where = " AND ".join(conditions)
        cur = db.execute(f"SELECT * FROM {cls._table_name} WHERE {where}", list(kwargs.values()))
        return [cls._from_row(row) for row in cur.fetchall()]

    @classmethod
    def _from_row(cls, row):
        data = dict(row)
        instance = cls(**data)
        instance._id = data.get('id')
        instance._is_new = False
        return instance

    @classmethod
    def count(cls):
        cur = db.execute(f"SELECT COUNT(*) FROM {cls._table_name}")
        return cur.fetchone()[0]

    @classmethod
    def first(cls):
        cur = db.execute(f"SELECT * FROM {cls._table_name} LIMIT 1")
        row = cur.fetchone()
        return cls._from_row(row) if row else None

    @classmethod
    def last(cls):
        cur = db.execute(f"SELECT * FROM {cls._table_name} ORDER BY id DESC LIMIT 1")
        row = cur.fetchone()
        return cls._from_row(row) if row else None
```

---

## Query Builder

```python
# queries.py

class QuerySet:
    def __init__(self, model):
        self.model = model
        self._filters = []
        self._order_by = []
        self._limit = None
        self._offset = None

    def filter(self, **kwargs):
        for key, value in kwargs.items():
            self._filters.append((key, value))
        return self

    def exclude(self, **kwargs):
        for key, value in kwargs.items():
            self._filters.append((key, value, True))
        return self

    def order_by(self, *fields):
        self._order_by.extend(fields)
        return self

    def limit(self, n):
        self._limit = n
        return self

    def offset(self, n):
        self._offset = n
        return self

    def _build_query(self):
        query = f"SELECT * FROM {self.model._table_name}"
        params = []
        if self._filters:
            conditions = []
            for item in self._filters:
                if len(item) == 3:
                    key, value, negate = item
                    op = "!=" if negate else "="
                else:
                    key, value = item
                    op = "="
                conditions.append(f"{key} {op} ?")
                params.append(value)
            query += " WHERE " + " AND ".join(conditions)
        if self._order_by:
            query += f" ORDER BY {', '.join(self._order_by)}"
        if self._limit:
            query += f" LIMIT {self._limit}"
        if self._offset:
            query += f" OFFSET {self._offset}"
        return query, params

    def execute(self):
        from database import db
        query, params = self._build_query()
        cur = db.execute(query, params)
        return [self.model._from_row(row) for row in cur.fetchall()]

    def count(self):
        from database import db
        query = f"SELECT COUNT(*) FROM {self.model._table_name}"
        params = []
        if self._filters:
            conditions = []
            for item in self._filters:
                if len(item) == 3:
                    key, value, negate = item
                    op = "!=" if negate else "="
                else:
                    key, value = item
                    op = "="
                conditions.append(f"{key} {op} ?")
                params.append(value)
            query += " WHERE " + " AND ".join(conditions)
        return db.execute(query, params).fetchone()[0]

    def exists(self):
        return self.count() > 0

    def first(self):
        self._limit = 1
        results = self.execute()
        return results[0] if results else None

    def __iter__(self):
        return iter(self.execute())

    def __len__(self):
        return self.count()

    def __getitem__(self, index):
        if isinstance(index, slice):
            self._offset = index.start or 0
            self._limit = (index.stop or 0) - (index.start or 0)
            return self.execute()
        elif isinstance(index, int):
            self._limit = 1
            self._offset = index
            results = self.execute()
            return results[0] if results else None
        raise TypeError(f"Index must be int or slice, not {type(index)}")
```

---

## Validators

```python
# validators.py

from abc import ABC, abstractmethod


class Validator(ABC):
    @abstractmethod
    def validate(self, value):
        pass

    def __call__(self, value):
        return self.validate(value)


class Required(Validator):
    def validate(self, value):
        if value is None or value == "":
            raise ValueError("This field is required")
        return value


class Email(Validator):
    def validate(self, value):
        import re
        pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
        if not re.match(pattern, str(value)):
            raise ValueError("Invalid email address")
        return value


class MinLength(Validator):
    def __init__(self, min_length):
        self.min_length = min_length

    def validate(self, value):
        if len(str(value)) < self.min_length:
            raise ValueError(f"Must be at least {self.min_length} characters")
        return value


class Range(Validator):
    def __init__(self, min_value=None, max_value=None):
        self.min_value = min_value
        self.max_value = max_value

    def validate(self, value):
        if self.min_value is not None and value < self.min_value:
            raise ValueError(f"Must be >= {self.min_value}")
        if self.max_value is not None and value > self.max_value:
            raise ValueError(f"Must be <= {self.max_value}")
        return value
```

---

## Relationships

```python
# Add to models.py

def has_one(related_model, related_field=None):
    if related_field is None:
        related_field = 'id'

    class HasOneDescriptor:
        def __set_name__(self, owner, name):
            self.name = name
            owner._relationships = getattr(owner, '_relationships', {})
            owner._relationships[name] = (related_model, related_field, 'one')

        def __get__(self, obj, objtype=None):
            if obj is None:
                return self
            rel_model, rel_field, _ = objtype._relationships[self.name]
            return rel_model.filter(**{rel_field: obj._id}).first()

    return HasOneDescriptor()


def has_many(related_model, related_field=None):
    if related_field is None:
        related_field = 'id'

    class HasManyDescriptor:
        def __set_name__(self, owner, name):
            self.name = name
            owner._relationships = getattr(owner, '_relationships', {})
            owner._relationships[name] = (related_model, related_field, 'many')

        def __get__(self, obj, objtype=None):
            if obj is None:
                return self
            rel_model, rel_field, _ = objtype._relationships[self.name]
            return rel_model.filter(**{rel_field: obj._id})

    return HasManyDescriptor()
```

---

## Usage Examples

```python
from simple_orm import Model, CharField, IntegerField, FloatField, BooleanField, db


class User(Model):
    name = CharField(max_length=100)
    email = CharField(max_length=255)
    age = IntegerField(min_value=0, max_value=150)
    is_active = BooleanField(default=True)
    class Meta:
        db_table = 'users'


class Product(Model):
    name = CharField(max_length=200)
    price = FloatField(min_value=0)
    stock = IntegerField(min_value=0, default=0)
    class Meta:
        db_table = 'products'


# Initialize
db.connect()
User.create_table()
Product.create_table()

# CREATE
user = User(name="Alice", email="alice@example.com", age=25)
user.save()

# READ
all_users = User.get_all()
alice = User.filter(name="Alice").first()

# UPDATE
user.age = 26
user.save()

# DELETE
user.delete()

# QuerySet chaining
active = User.objects(User).filter(is_active=True).order_by('name').limit(10).execute()
```

---

## Full Working Code

```python
# __init__.py
from .models import Model
from .fields import (
    Field, CharField, IntegerField, FloatField,
    BooleanField, DateTimeField, ForeignKey
)
from .database import db
from .queries import QuerySet
from .validators import Validator, Required, Email, MinLength, Range

__all__ = [
    'Model', 'Field', 'CharField', 'IntegerField', 'FloatField',
    'BooleanField', 'DateTimeField', 'ForeignKey',
    'db', 'QuerySet', 'Validator', 'Required', 'Email', 'MinLength', 'Range'
]
```

---

## Exercises

### Exercise 1: Extended Lookups

Extend `filter` to support `__contains`, `__startswith`, and `__endswith`.

```python
users = User.filter(email__contains="@example.com")
users = User.filter(name__startswith="A")
```

### Exercise 2: update_or_create

Implement a class method that updates or creates based on a lookup field.

```python
user, created = User.update_or_create(
    email="alice@example.com",
    defaults={"name": "Alice Updated", "age": 26}
)
```

### Exercise 3: Bulk Operations

Add `bulk_create` and `bulk_update` for batch inserts/updates.

```python
users = [User(name=f"User{i}", email=f"user{i}@test.com") for i in range(100)]
User.bulk_create(users)
```

### Exercise 4: Aggregation

Implement `aggregate()` supporting `count`, `sum`, `avg`, `min`, `max`.

```python
stats = Order.aggregate(total=Count('id'), revenue=Sum('total_price'))
```

### Exercise 5: Many-to-Many

Implement `ManyToManyField` with an automatic join table.

---

## Next Steps

You've built a functional ORM from scratch using pure OOP principles:

- **Phase 3**: Advanced Python — Decorators, Generators, Context Managers
- **Phase 4**: Database Integration — SQLAlchemy, PostgreSQL
- **Phase 5**: REST APIs with FastAPI
- **Phase 6**: Authentication & Security
- **Phase 7**: Testing & Deployment

### Production-Ready Alternatives

| Library | Description |
|---------|-------------|
| [SQLAlchemy](https://www.sqlalchemy.org/) | Full-featured ORM with expression language |
| [Django ORM](https://docs.djangoproject.com/en/stable/topics/db/models/) | Tightly coupled with Django framework |
| [Tortoise ORM](https://tortoise-orm.readthedocs.io/) | Async ORM inspired by Django |
| [Peewee](http://docs.peewee-orm.com/) | Lightweight, expressive ORM |

---

[Back to Index](../README.md) | [Previous: Encapsulation](./03-encapsulation-abstraction.md)
