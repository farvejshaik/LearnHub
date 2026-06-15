# Testing with Pytest

> Comprehensive testing for Python backends

**Level:** Advanced | **Time:** 4h

[Back to Index](../README.md) | [Previous: Microservices](../08-advanced-patterns/03-microservices-redis.md)

---

## Table of Contents

- [Why Testing Matters](#why-testing-matters)
- [Pytest Setup and Configuration](#pytest-setup-and-configuration)
- [Test Discovery](#test-discovery)
- [Fixtures](#fixtures)
- [Parametrize](#parametrize)
- [Markers](#markers)
- [Unit Testing](#unit-testing)
- [API Testing with TestClient](#api-testing-with-testclient)
- [Async Testing](#async-testing)
- [Mocking](#mocking)
- [Database Testing with Fixtures](#database-testing-with-fixtures)
- [Coverage Reports](#coverage-reports)
- [conftest.py](#conftestpy)
- [Test Organization](#test-organization)
- [Mini-Project: Test Suite for FastAPI App](#mini-project-test-suite-for-fastapi-app)
- [Exercises](#exercises)

---

## Why Testing Matters

Testing ensures your code works as expected, catches bugs early, and enables confident refactoring. A well-tested backend is reliable, maintainable, and production-ready.

**Types of tests:**

- **Unit tests:** Test individual functions and methods in isolation
- **Integration tests:** Test how components work together
- **End-to-end tests:** Test the entire application flow
- **Performance tests:** Test speed, scalability, and resource usage

---

## Pytest Setup and Configuration

### Installation

```bash
pip install pytest pytest-asyncio pytest-cov pytest-mock httpx
```

### Basic Configuration: `pyproject.toml`

```toml
[tool.pytest.ini_options]
testpaths = ["tests"]
python_files = ["test_*.py"]
python_classes = ["Test*"]
python_functions = ["test_*"]
addopts = "-v --tb=short --strict-markers"
markers = [
    "slow: marks tests as slow (deselect with '-m \"not slow\"')",
    "integration: marks tests as integration tests",
    "unit: marks tests as unit tests",
]
```

### Alternative: `pytest.ini`

```ini
[pytest]
testpaths = tests
python_files = test_*.py
python_functions = test_*
addopts = -v --tb=short
```

---

## Test Discovery

Pytest automatically discovers tests based on naming conventions:

- Files named `test_*.py` or `*_test.py`
- Functions prefixed with `test_`
- Classes prefixed with `Test`
- Methods prefixed with `test_`

### Directory Structure

```
tests/
├── __init__.py
├── conftest.py
├── test_users.py
├── test_auth.py
├── test_orders.py
└── integration/
    ├── __init__.py
    ├── test_database.py
    └── test_api.py
```

### Running Tests

```bash
# Run all tests
pytest

# Run specific file
pytest tests/test_users.py

# Run specific function
pytest tests/test_users.py::test_create_user

# Run with verbose output
pytest -v

# Run tests matching a keyword
pytest -k "user"

# Run tests and stop after first failure
pytest -x

# Show print output
pytest -s
```

---

## Fixtures

Fixtures provide test setup and teardown. They are defined with `@pytest.fixture`.

### Function Scope (default)

```python
import pytest

@pytest.fixture
def sample_user():
    return {"name": "John", "email": "john@example.com"}

def test_user_name(sample_user):
    assert sample_user["name"] == "John"

def test_user_email(sample_user):
    assert sample_user["email"] == "john@example.com"
```

### Class Scope

```python
@pytest.fixture(scope="class")
def db_connection():
    conn = create_connection()
    yield conn
    conn.close()

class TestUserRepository:
    def test_create(self, db_connection):
        repo = UserRepository(db_connection)
        user = repo.create({"name": "John"})
        assert user.id is not None

    def test_find(self, db_connection):
        repo = UserRepository(db_connection)
        user = repo.find_by_name("John")
        assert user is not None
```

### Module Scope

```python
@pytest.fixture(scope="module")
def expensive_resource():
    resource = load_heavy_model()
    yield resource
    resource.unload()

def test_model_prediction(expensive_resource):
    result = expensive_resource.predict([1, 2, 3])
    assert result is not None
```

### Session Scope

```python
@pytest.fixture(scope="session")
def test_database():
    db = create_test_database()
    yield db
    db.drop_all()

@pytest.fixture(scope="session")
def api_client():
    with TestClient(app) as client:
        yield client
```

### Fixture with `yield` (Teardown)

```python
@pytest.fixture
def temp_file():
    path = "/tmp/test_file.txt"
    with open(path, "w") as f:
        f.write("test data")
    yield path
    os.remove(path)  # Teardown
```

### Request Fixture

```python
@pytest.fixture
def user(request):
    name = getattr(request, "param", "default_user")
    return {"name": name}

def test_user(user):
    assert "name" in user

# Parametrize a fixture
@pytest.fixture(params=["admin", "user", "guest"])
def role_user(request):
    return {"role": request.param}

def test_role(role_user):
    assert role_user["role"] in ["admin", "user", "guest"]
```

---

## Parametrize

The `@pytest.mark.parametrize` decorator allows running the same test with different inputs.

### Single Parameter

```python
@pytest.mark.parametrize("input,expected", [
    (1, 2),
    (2, 4),
    (3, 6),
    (4, 8),
])
def test_double(input, expected):
    assert input * 2 == expected
```

### Multiple Parameters

```python
@pytest.mark.parametrize("a,b,expected", [
    (1, 2, 3),
    (5, 5, 10),
    (-1, 1, 0),
    (0, 0, 0),
])
def test_addition(a, b, expected):
    assert add(a, b) == expected
```

### Parametrize with IDs

```python
@pytest.mark.parametrize("status_code,expected_error", [
    (200, None),
    (404, "Not Found"),
    (500, "Internal Server Error"),
], ids=["success", "not-found", "server-error"])
def test_api_responses(status_code, expected_error):
    response = make_request(status_code)
    if expected_error:
        assert response.error == expected_error
    else:
        assert response.error is None
```

### Nested Parametrize

```python
@pytest.mark.parametrize("x", [1, 2])
@pytest.mark.parametrize("y", [10, 20])
def test_multiply(x, y):
    assert x * y > 0
# Runs 4 tests: (1,10), (1,20), (2,10), (2,20)
```

---

## Markers

### Built-in Markers

```python
import pytest

@pytest.mark.skip(reason="Not implemented yet")
def test_future_feature():
    pass

@pytest.mark.skipif(
    sys.platform == "win32",
    reason="Does not run on Windows"
)
def test_unix_only():
    pass

@pytest.mark.xfail(reason="Known bug #123")
def test_known_bug():
    assert 1 + 1 == 3  # Expected to fail
```

### Custom Markers

```python
# Define in pyproject.toml
# [tool.pytest.ini_options]
# markers = ["slow: slow tests", "integration: integration tests"]

@pytest.mark.slow
def test_large_dataset():
    process_million_records()

@pytest.mark.integration
def test_full_workflow():
    user = create_user()
    order = create_order(user)
    ship_order(order)

# Run specific markers
# pytest -m slow
# pytest -m "not slow"
# pytest -m "integration and not slow"
```

### Marker with Fixtures

```python
def pytest_configure(config):
    config.addinivalue_line(
        "markers", "env(name): mark test to run only on named environment"
    )

@pytest.fixture
def setup_env(request):
    env = getattr(request, "param", "development")
    os.environ["APP_ENV"] = env
    yield
    os.environ["APP_ENV"] = "development"

@pytest.mark.parametrize("setup_env", ["production"], indirect=True)
def test_production_behavior(setup_env):
    assert os.environ["APP_ENV"] == "production"
```

---

## Unit Testing

### Testing Pure Functions

```python
# utils.py
def calculate_discount(price: float, discount_percent: float) -> float:
    if discount_percent < 0 or discount_percent > 100:
        raise ValueError("Discount must be between 0 and 100")
    return price * (1 - discount_percent / 100)

def format_currency(amount: float) -> str:
    return f"${amount:,.2f}"
```

```python
# test_utils.py
import pytest
from utils import calculate_discount, format_currency

class TestCalculateDiscount:
    def test_no_discount(self):
        assert calculate_discount(100, 0) == 100

    def test_full_discount(self):
        assert calculate_discount(100, 100) == 0

    def test_half_discount(self):
        assert calculate_discount(100, 50) == 50

    def test_invalid_negative(self):
        with pytest.raises(ValueError):
            calculate_discount(100, -10)

    def test_invalid_over_100(self):
        with pytest.raises(ValueError):
            calculate_discount(100, 110)

    def test_decimal_values(self):
        result = calculate_discount(99.99, 10)
        assert result == pytest.approx(88.991)

class TestFormatCurrency:
    def test_whole_number(self):
        assert format_currency(100) == "$100.00"

    def test_decimal(self):
        assert format_currency(99.99) == "$99.99"

    def test_thousands(self):
        assert format_currency(1234567) == "$1,234,567.00"
```

### Testing Classes

```python
# shopping_cart.py
class ShoppingCart:
    def __init__(self):
        self.items = []

    def add_item(self, name: str, price: float, quantity: int = 1):
        self.items.append({
            "name": name,
            "price": price,
            "quantity": quantity
        })

    def remove_item(self, name: str):
        self.items = [i for i in self.items if i["name"] != name]

    def get_total(self) -> float:
        return sum(i["price"] * i["quantity"] for i in self.items)

    def clear(self):
        self.items.clear()
```

```python
# test_shopping_cart.py
from shopping_cart import ShoppingCart

class TestShoppingCart:
    def setup_method(self):
        self.cart = ShoppingCart()

    def test_empty_cart_total(self):
        assert self.cart.get_total() == 0

    def test_add_single_item(self):
        self.cart.add_item("Apple", 1.50)
        assert self.cart.get_total() == 1.50

    def test_add_multiple_items(self):
        self.cart.add_item("Apple", 1.50, 3)
        self.cart.add_item("Banana", 0.75, 2)
        assert self.cart.get_total() == 6.00

    def test_remove_item(self):
        self.cart.add_item("Apple", 1.50)
        self.cart.remove_item("Apple")
        assert self.cart.get_total() == 0

    def test_clear_cart(self):
        self.cart.add_item("Apple", 1.50)
        self.cart.clear()
        assert self.cart.get_total() == 0
```

---

## API Testing with TestClient

### FastAPI Setup

```python
# app.py
from fastapi import FastAPI, HTTPException

app = FastAPI()

@app.get("/users/{user_id}")
async def get_user(user_id: int):
    if user_id < 1:
        raise HTTPException(status_code=400, detail="Invalid user ID")
    return {"id": user_id, "name": f"User {user_id}"}

@app.post("/users")
async def create_user(name: str, email: str):
    return {"id": 1, "name": name, "email": email}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}
```

### Writing API Tests

```python
# test_api.py
from fastapi.testclient import TestClient
from app import app

client = TestClient(app)

class TestHealthEndpoint:
    def test_health_check(self):
        response = client.get("/health")
        assert response.status_code == 200
        assert response.json()["status"] == "healthy"

class TestUserEndpoints:
    def test_get_user_success(self):
        response = client.get("/users/1")
        assert response.status_code == 200
        data = response.json()
        assert data["id"] == 1
        assert "name" in data

    def test_get_user_invalid_id(self):
        response = client.get("/users/0")
        assert response.status_code == 400

    def test_create_user(self):
        response = client.post(
            "/users",
            params={"name": "John", "email": "john@example.com"}
        )
        assert response.status_code == 200
        data = response.json()
        assert data["name"] == "John"
        assert data["email"] == "john@example.com"
```

### Testing with Headers and Auth

```python
def test_protected_endpoint():
    headers = {"Authorization": "Bearer test-token-123"}
    response = client.get("/protected", headers=headers)
    assert response.status_code == 200

def test_request_body():
    payload = {
        "name": "John",
        "email": "john@example.com",
        "age": 30
    }
    response = client.post("/users", json=payload)
    assert response.status_code == 201
```

### Testing File Uploads

```python
def test_upload_file():
    file_content = b"file content here"
    response = client.post(
        "/upload",
        files={"file": ("test.txt", file_content, "text/plain")}
    )
    assert response.status_code == 200
```

---

## Async Testing

### Using pytest-asyncio

```python
import pytest
import asyncio
from httpx import AsyncClient, ASGITransport
from app import app

@pytest.mark.asyncio
async def test_async_endpoint():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        response = await ac.get("/health")
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_async_create_user():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        response = await ac.post(
            "/users",
            params={"name": "John", "email": "john@example.com"}
        )
    assert response.status_code == 200
```

### Async Fixtures

```python
@pytest.fixture
async def async_client():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac

@pytest.mark.asyncio
async def test_with_fixture(async_client):
    response = await async_client.get("/health")
    assert response.status_code == 200
```

### Testing Async Services

```python
@pytest.mark.asyncio
async def test_async_database_operation():
    db = await create_async_connection()
    try:
        result = await db.fetch_one("SELECT 1")
        assert result is not None
    finally:
        await db.disconnect()
```

---

## Mocking

### unittest.mock

```python
from unittest.mock import Mock, patch, MagicMock

# Mock a function
@patch("services.email.send_email")
def test_send_welcome_email(mock_send):
    register_user("john@example.com")
    mock_send.assert_called_once_with(
        to="john@example.com",
        subject="Welcome!",
        body="Welcome to our platform"
    )

# Mock a class
@patch("services.payment.PaymentProcessor")
def test_process_payment(MockProcessor):
    mock_instance = MockProcessor.return_value
    mock_instance.charge.return_value = {"status": "success"}

    result = process_payment(100)

    mock_instance.charge.assert_called_once_with(amount=100)
    assert result["status"] == "success"
```

### monkeypatch

```python
def test_with_env_variable(monkeypatch):
    monkeypatch.setenv("APP_ENV", "production")
    assert os.environ["APP_ENV"] == "production"

def test_with_file_system(monkeypatch, tmp_path):
    config_file = tmp_path / "config.json"
    config_file.write_text('{"debug": true}')
    monkeypatch.setattr("config.CONFIG_PATH", str(config_file))

    config = load_config()
    assert config["debug"] is True

def test_with_class_method(monkeypatch):
    monkeypatch.setattr(
        ExternalAPI, "fetch_data",
        lambda self: {"mocked": True}
    )
    api = ExternalAPI()
    assert api.fetch_data() == {"mocked": True}
```

### Mock Async Functions

```python
from unittest.mock import AsyncMock, patch

@pytest.mark.asyncio
async def test_async_mock():
    with patch("services.api.fetch_data", new_callable=AsyncMock) as mock_fetch:
        mock_fetch.return_value = {"result": "success"}
        result = await fetch_user_data(user_id=1)
        mock_fetch.assert_called_once_with(user_id=1)
        assert result["result"] == "success"
```

### Side Effects

```python
def test_api_retry_on_failure():
    mock_api = Mock()
    mock_api.call.side_effect = [
        ConnectionError("Timeout"),
        ConnectionError("Timeout"),
        {"status": "success"}
    ]

    result = call_with_retry(mock_api, retries=3)

    assert mock_api.call.call_count == 3
    assert result["status"] == "success"
```

---

## Database Testing with Fixtures

### SQLAlchemy Test Fixtures

```python
import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from database import Base, get_db
from app import app

TEST_DATABASE_URL = "sqlite:///./test.db"

engine = create_engine(
    TEST_DATABASE_URL, connect_args={"check_same_thread": False}
)
TestingSessionLocal = sessionmaker(bind=engine)

@pytest.fixture(scope="function")
def db_session():
    Base.metadata.create_all(bind=engine)
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()
        Base.metadata.drop_all(bind=engine)

@pytest.fixture(scope="function")
def client(db_session):
    def override_get_db():
        try:
            yield db_session
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()
```

### Using Database Fixtures

```python
def test_create_user_in_db(client, db_session):
    response = client.post(
        "/users",
        json={"name": "John", "email": "john@example.com"}
    )
    assert response.status_code == 201

    user = db_session.query(User).filter_by(email="john@example.com").first()
    assert user is not None
    assert user.name == "John"

def test_get_users(client, db_session):
    db_session.add(User(name="John", email="john@example.com"))
    db_session.add(User(name="Jane", email="jane@example.com"))
    db_session.commit()

    response = client.get("/users")
    assert response.status_code == 200
    assert len(response.json()) == 2
```

---

## Coverage Reports

### Installation and Usage

```bash
# Install
pip install pytest-cov

# Run with coverage
pytest --cov=.

# Detailed report
pytest --cov=. --cov-report=term-missing

# HTML report
pytest --cov=. --cov-report=html

# XML report (for CI)
pytest --cov=. --cov-report=xml

# Fail if coverage below threshold
pytest --cov=. --cov-fail-under=80
```

### Configuration in `pyproject.toml`

```toml
[tool.coverage.run]
source = ["src"]
omit = [
    "tests/*",
    "*/__pycache__/*",
    "*/migrations/*",
]

[tool.coverage.report]
exclude_lines = [
    "pragma: no cover",
    "def __repr__",
    "raise NotImplementedError",
    "if __name__ == .__main__.",
]
fail_under = 80

[tool.coverage.html]
directory = "htmlcov"
```

---

## conftest.py

`conftest.py` is a special file that Pytest uses to share fixtures and hooks.

### Project-Level conftest.py

```python
# tests/conftest.py
import pytest
from fastapi.testclient import TestClient
from app import app
from database import Base, engine, SessionLocal

@pytest.fixture(scope="session")
def client():
    with TestClient(app) as c:
        yield c

@pytest.fixture(autouse=True)
def setup_database():
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)

@pytest.fixture
def db():
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()

@pytest.fixture
def sample_user(db):
    user = User(name="Test User", email="test@example.com")
    db.add(user)
    db.commit()
    db.refresh(user)
    return user
```

### Nested conftest.py

```python
# tests/integration/conftest.py
import pytest
from database import create_test_database

@pytest.fixture(scope="module")
def integration_db():
    db = create_test_database()
    yield db
    db.drop_all()
```

### Shared Fixtures

```python
# conftest.py
def pytest_collection_modifyitems(config, items):
    """Auto-mark slow tests based on directory."""
    for item in items:
        if "slow" in str(item.fspath):
            item.add_marker(pytest.mark.slow)
```

---

## Test Organization

### Recommended Structure

```
project/
├── src/
│   ├── __init__.py
│   ├── app.py
│   ├── models.py
│   ├── schemas.py
│   ├── services/
│   │   ├── __init__.py
│   │   ├── user_service.py
│   │   └── order_service.py
│   └── repositories/
│       ├── __init__.py
│       └── user_repository.py
├── tests/
│   ├── __init__.py
│   ├── conftest.py
│   ├── unit/
│   │   ├── __init__.py
│   │   ├── conftest.py
│   │   ├── test_user_service.py
│   │   └── test_order_service.py
│   ├── integration/
│   │   ├── __init__.py
│   │   ├── conftest.py
│   │   ├── test_user_api.py
│   │   └── test_database.py
│   └── e2e/
│       ├── __init__.py
│       └── test_full_flow.py
├── pyproject.toml
└── pytest.ini
```

### Test Naming Conventions

```python
# Function/Method naming: test_<what>_<condition>_<expected>
def test_user_with_invalid_email_returns_400():
    pass

def test_empty_cart_returns_zero_total():
    pass

def test_admin_can_delete_any_user():
    pass

# Class naming: Test<What>
class TestUserRegistration:
    pass

class TestPaymentProcessing:
    pass
```

### AAA Pattern (Arrange, Act, Assert)

```python
def test_user_registration():
    # Arrange
    user_data = {"name": "John", "email": "john@example.com"}

    # Act
    user = register_user(user_data)

    # Assert
    assert user.name == "John"
    assert user.email == "john@example.com"
    assert user.id is not None
```

---

## Mini-Project: Test Suite for FastAPI App

### Application Code

```python
# app.py
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, EmailStr
from typing import Optional

app = FastAPI()

users_db = {}

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    age: Optional[int] = None

class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    age: Optional[int]

@app.post("/users", response_model=UserResponse, status_code=201)
async def create_user(user: UserCreate):
    user_id = len(users_db) + 1
    user_data = {"id": user_id, **user.dict()}
    users_db[user_id] = user_data
    return user_data

@app.get("/users/{user_id}", response_model=UserResponse)
async def get_user(user_id: int):
    if user_id not in users_db:
        raise HTTPException(status_code=404, detail="User not found")
    return users_db[user_id]

@app.get("/users", response_model=list[UserResponse])
async def list_users(skip: int = 0, limit: int = 10):
    users = list(users_db.values())
    return users[skip:skip + limit]

@app.put("/users/{user_id}", response_model=UserResponse)
async def update_user(user_id: int, user: UserCreate):
    if user_id not in users_db:
        raise HTTPException(status_code=404, detail="User not found")
    users_db[user_id].update(user.dict())
    return users_db[user_id]

@app.delete("/users/{user_id}", status_code=204)
async def delete_user(user_id: int):
    if user_id not in users_db:
        raise HTTPException(status_code=404, detail="User not found")
    del users_db[user_id]
```

### Test Suite

```python
# tests/test_users.py
import pytest
from fastapi.testclient import TestClient
from app import app, users_db

client = TestClient(app)

@pytest.fixture(autouse=True)
def clear_db():
    users_db.clear()
    yield
    users_db.clear()

class TestCreateUser:
    def test_create_user_success(self):
        response = client.post(
            "/users",
            json={"name": "John", "email": "john@example.com"}
        )
        assert response.status_code == 201
        data = response.json()
        assert data["name"] == "John"
        assert data["email"] == "john@example.com"
        assert "id" in data

    def test_create_user_with_age(self):
        response = client.post(
            "/users",
            json={"name": "John", "email": "john@example.com", "age": 30}
        )
        assert response.status_code == 201
        assert response.json()["age"] == 30

    def test_create_user_invalid_email(self):
        response = client.post(
            "/users",
            json={"name": "John", "email": "invalid"}
        )
        assert response.status_code == 422

    def test_create_user_missing_fields(self):
        response = client.post("/users", json={"name": "John"})
        assert response.status_code == 422

class TestGetUser:
    def test_get_existing_user(self):
        create_resp = client.post(
            "/users",
            json={"name": "John", "email": "john@example.com"}
        )
        user_id = create_resp.json()["id"]

        response = client.get(f"/users/{user_id}")
        assert response.status_code == 200
        assert response.json()["name"] == "John"

    def test_get_nonexistent_user(self):
        response = client.get("/users/999")
        assert response.status_code == 404

    def test_get_user_invalid_id(self):
        response = client.get("/users/abc")
        assert response.status_code == 422

class TestListUsers:
    def test_list_users_empty(self):
        response = client.get("/users")
        assert response.status_code == 200
        assert response.json() == []

    def test_list_users_with_data(self):
        client.post("/users", json={"name": "John", "email": "john@example.com"})
        client.post("/users", json={"name": "Jane", "email": "jane@example.com"})

        response = client.get("/users")
        assert response.status_code == 200
        assert len(response.json()) == 2

    def test_list_users_pagination(self):
        for i in range(5):
            client.post(
                "/users",
                json={"name": f"User{i}", "email": f"user{i}@example.com"}
            )

        response = client.get("/users?skip=0&limit=2")
        assert len(response.json()) == 2

        response = client.get("/users?skip=2&limit=2")
        assert len(response.json()) == 2

class TestUpdateUser:
    def test_update_existing_user(self):
        create_resp = client.post(
            "/users",
            json={"name": "John", "email": "john@example.com"}
        )
        user_id = create_resp.json()["id"]

        response = client.put(
            f"/users/{user_id}",
            json={"name": "Jane", "email": "jane@example.com"}
        )
        assert response.status_code == 200
        assert response.json()["name"] == "Jane"

    def test_update_nonexistent_user(self):
        response = client.put(
            "/users/999",
            json={"name": "Jane", "email": "jane@example.com"}
        )
        assert response.status_code == 404

class TestDeleteUser:
    def test_delete_existing_user(self):
        create_resp = client.post(
            "/users",
            json={"name": "John", "email": "john@example.com"}
        )
        user_id = create_resp.json()["id"]

        response = client.delete(f"/users/{user_id}")
        assert response.status_code == 204

        get_resp = client.get(f"/users/{user_id}")
        assert get_resp.status_code == 404

    def test_delete_nonexistent_user(self):
        response = client.delete("/users/999")
        assert response.status_code == 404
```

---

## Exercises

### Exercise 1: Test Calculator

Write tests for a calculator class that supports add, subtract, multiply, and divide. Include edge cases for division by zero.

### Exercise 2: Test API Endpoints

Create a FastAPI app with CRUD operations for a "Product" resource. Write comprehensive tests for all endpoints including error cases.

### Exercise 3: Mock External Service

Write tests that mock an external email service. Verify emails are sent with correct parameters on user registration.

### Exercise 4: Database Integration Tests

Using SQLite, write integration tests that verify database operations work correctly through the API layer.

### Exercise 5: Async API Tests

Convert existing synchronous API tests to use `httpx.AsyncClient` and `pytest.mark.asyncio`.

### Exercise 6: Coverage Report

Achieve 90%+ code coverage on a module of your choice. Generate an HTML coverage report and identify uncovered lines.

---

[Next → Deployment](../10-deployment/01-docker-containers.md)
