# Decorators

> Extend function behavior without modifying source code — one of Python's most powerful features for backend development.

**Level:** Intermediate | **Time:** 2h | **Prerequisites:** Functions, Scope, First-Class Functions

[Back to Index](./00-index.md) | [Next: Generators & Iterators](./02-generators-iterators.md)

---

## Prerequisites

- Understanding of functions as first-class objects
- Knowledge of nested functions and scope
- Basic understanding of `*args` and `**kwargs`
- Familiarity with Python's function metadata attributes

## Learning Outcomes

By the end of this section, you will be able to:

- Create and apply function decorators using `@` syntax
- Build decorator factories that accept arguments
- Use `functools.wraps` to preserve function metadata
- Stack multiple decorators on a single function
- Implement class-based decorators with `__call__`
- Build real-world backend decorators (auth, rate limiting, caching, logging, retry)
- Create async decorators for asynchronous functions

---

# Decorators (Detailed)

Decorators are one of Python's most powerful features. They allow you to modify the behavior of functions or classes without changing their source code. Think of them as **wrapper functions** that extend the functionality of the decorated function.

## 1.1 Basic Function Decorators

A decorator is essentially a function that takes another function as an argument and returns a new function that usually extends the behavior of the original function.

```python
# Simple decorator definition
def my_decorator(func):
    def wrapper():
        print("Something before the function is called.")
        func()
        print("Something after the function is called.")
    return wrapper

# Using the decorator with @ syntax
@my_decorator
def say_hello():
    print("Hello!")

# Calling the decorated function
say_hello()
# Output:
# Something before the function is called.
# Hello!
# Something after the function is called.
```

**How it works internally:**
```python
# The @ syntax is equivalent to:
say_hello = my_decorator(say_hello)
```

## 1.2 Decorators with Arguments

When your decorated function accepts arguments, the wrapper function must accept them too using `*args` and `**kwargs`:

```python
def decorator_with_args(func):
    def wrapper(*args, **kwargs):
        print(f"Arguments: {args}, {kwargs}")
        result = func(*args, **kwargs)
        print(f"Result: {result}")
        return result
    return wrapper

@decorator_with_args
def add(a, b):
    return a + b

add(3, 5)
# Output:
# Arguments: (3, 5), {}
# Result: 8
```

## 1.3 Decorator Factories (Decorators with Arguments)

Sometimes you need to pass arguments to the decorator itself. This requires an extra level of nesting:

```python
def repeat(times):
    """Decorator factory that repeats a function call n times."""
    def decorator(func):
        def wrapper(*args, **kwargs):
            result = None
            for _ in range(times):
                result = func(*args, **kwargs)
            return result
        return wrapper
    return decorator

@repeat(times=3)
def greet(name):
    print(f"Hello, {name}!")

greet("Alice")
# Output:
# Hello, Alice!
# Hello, Alice!
# Hello, Alice!
```

**More complex decorator factory example:**
```python
import time

def timeout(seconds):
    """Decorator that times out a function after n seconds."""
    def decorator(func):
        def wrapper(*args, **kwargs):
            start_time = time.time()
            result = func(*args, **kwargs)
            elapsed = time.time() - start_time
            if elapsed > seconds:
                print(f"Warning: {func.__name__} took {elapsed:.2f}s (limit: {seconds}s)")
            return result
        return wrapper
    return decorator

@timeout(seconds=2)
def slow_function():
    time.sleep(1)
    return "Done"

slow_function()
# Output: Warning: slow_function took 1.00s (limit: 2s)
```

## 1.4 functools.wraps

When you use a decorator, the decorated function loses its original metadata (name, docstring, etc.). The `functools.wraps` decorator preserves this metadata:

```python
from functools import wraps

def my_decorator(func):
    @wraps(func)  # Preserves func's metadata
    def wrapper(*args, **kwargs):
        """Wrapper function documentation."""
        return func(*args, **kwargs)
    return wrapper

@my_decorator
def say_hello():
    """Say hello to the world."""
    print("Hello!")

print(say_hello.__name__)  # Output: say_hello (without wraps: wrapper)
print(say_hello.__doc__)   # Output: Say hello to the world.
```

**Always use `@wraps(func)` when writing decorators!**

## 1.5 Stacking Decorators

You can stack multiple decorators on a single function:

```python
from functools import wraps

def bold(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        return f"<b>{func(*args, **kwargs)}</b>"
    return wrapper

def italic(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        return f"<i>{func(*args, **kwargs)}</i>"
    return wrapper

@bold
@italic
def greet(name):
    return f"Hello, {name}"

print(greet("World"))
# Output: <b><i>Hello, World</i></b>

# Execution order (bottom to top):
# 1. italic decorates greet
# 2. bold decorates the result of italic(greet)
```

## 1.6 Class-Based Decorators

Classes can also be used as decorators by implementing the `__call__` method:

```python
class CountCalls:
    """Decorator that counts how many times a function is called."""
    
    def __init__(self, func):
        self.func = func
        self.num_calls = 0
    
    def __call__(self, *args, **kwargs):
        self.num_calls += 1
        print(f"Call {self.num_calls} to {self.func.__name__}")
        return self.func(*args, **kwargs)

@CountCalls
def say_hello():
    print("Hello!")

say_hello()  # Call 1 to say_hello | Hello!
say_hello()  # Call 2 to say_hello | Hello!
print(say_hello.num_calls)  # Output: 2
```

## 1.7 Real Backend Use Cases

### Authentication Decorator

```python
from functools import wraps
from flask import request, jsonify
import jwt

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        
        if not token:
            return jsonify({'error': 'Token is missing'}), 401
        
        try:
            token = token.split(' ')[1]  # Remove 'Bearer ' prefix
            data = jwt.decode(token, 'secret_key', algorithms=['HS256'])
            current_user = data['user_id']
        except jwt.ExpiredSignatureError:
            return jsonify({'error': 'Token has expired'}), 401
        except jwt.InvalidTokenError:
            return jsonify({'error': 'Invalid token'}), 401
        
        return f(current_user, *args, **kwargs)
    return decorated

# Usage
@app.route('/profile')
@token_required
def get_profile(current_user):
    return jsonify({'user_id': current_user})
```

### Rate Limiting Decorator

```python
import time
from functools import wraps
from collections import defaultdict

def rate_limit(max_requests, window_seconds):
    """Rate limiting decorator."""
    requests = defaultdict(list)
    
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            now = time.time()
            # Remove old requests outside the window
            requests[func.__name__] = [
                req_time for req_time in requests[func.__name__]
                if now - req_time < window_seconds
            ]
            
            if len(requests[func.__name__]) >= max_requests:
                raise Exception("Rate limit exceeded")
            
            requests[func.__name__].append(now)
            return func(*args, **kwargs)
        return wrapper
    return decorator

@app.route('/api/data')
@rate_limit(max_requests=100, window_seconds=60)
def get_data():
    return jsonify({'data': 'value'})
```

### Caching Decorator

```python
from functools import wraps
import pickle
import os

def cache_result(expiry_seconds=300):
    """Cache function results to file."""
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            cache_key = f"{func.__name__}_{args}_{kwargs}"
            cache_file = f"/tmp/cache_{hash(cache_key)}.pkl"
            
            # Check if cache exists and is valid
            if os.path.exists(cache_file):
                cache_age = time.time() - os.path.getmtime(cache_file)
                if cache_age < expiry_seconds:
                    with open(cache_file, 'rb') as f:
                        return pickle.load(f)
            
            # Execute function and cache result
            result = func(*args, **kwargs)
            with open(cache_file, 'wb') as f:
                pickle.dump(result, f)
            
            return result
        return wrapper
    return decorator

@cache_result(expiry_seconds=60)
def get_user_data(user_id):
    # Expensive database query
    return db.query(User).filter_by(id=user_id).first()
```

### Logging Decorator

```python
import logging
import time
from functools import wraps

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def log_execution(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        logger.info(f"Starting {func.__name__}")
        start_time = time.time()
        
        try:
            result = func(*args, **kwargs)
            elapsed = time.time() - start_time
            logger.info(f"Completed {func.__name__} in {elapsed:.4f}s")
            return result
        except Exception as e:
            logger.error(f"Error in {func.__name__}: {str(e)}")
            raise
    return wrapper
```

### Retry Logic Decorator

```python
import time
import logging
from functools import wraps

def retry(max_attempts=3, delay=1, backoff=2):
    """Retry decorator with exponential backoff."""
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            attempts = 0
            current_delay = delay
            
            while attempts < max_attempts:
                try:
                    return func(*args, **kwargs)
                except Exception as e:
                    attempts += 1
                    if attempts == max_attempts:
                        raise
                    logging.warning(
                        f"Attempt {attempts} failed for {func.__name__}: {e}. "
                        f"Retrying in {current_delay}s..."
                    )
                    time.sleep(current_delay)
                    current_delay *= backoff
        return wrapper
    return decorator

@retry(max_attempts=3, delay=1)
def call_external_api():
    response = requests.get('https://api.example.com/data')
    response.raise_for_status()
    return response.json()
```

### Timing Decorator

```python
import time
from functools import wraps

def timing(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = func(*args, **kwargs)
        end = time.perf_counter()
        print(f"{func.__name__} executed in {end - start:.6f} seconds")
        return result
    return wrapper

@timing
def process_data(data):
    return [x ** 2 for x in data]
```

## 1.8 Async Decorators

Decorators can also be used with async functions:

```python
import asyncio
import time
from functools import wraps

def async_retry(max_attempts=3, delay=1):
    """Async retry decorator."""
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            attempts = 0
            while attempts < max_attempts:
                try:
                    return await func(*args, **kwargs)
                except Exception as e:
                    attempts += 1
                    if attempts == max_attempts:
                        raise
                    print(f"Attempt {attempts} failed: {e}")
                    await asyncio.sleep(delay)
        return wrapper
    return decorator

@async_retry(max_attempts=3, delay=1)
async def fetch_data(url):
    import aiohttp
    async with aiohttp.ClientSession() as session:
        async with session.get(url) as response:
            return await response.json()

# Usage
async def main():
    data = await fetch_data('https://api.example.com/data')
    print(data)

asyncio.run(main())
```

---

## Exercises

1. **Execution Timer** — Create a decorator that logs the execution time of a function and stores the last execution time as a function attribute.
2. **Caching Decorator** — Build a caching decorator that stores results in memory with a configurable TTL (time-to-live).
3. **Argument Validator** — Write a decorator that validates function arguments against a schema before execution.
4. **Rate Limiter** — Create a rate limiter that allows N requests per minute per user (identified by a function argument).
5. **Circuit Breaker** — Build a circuit breaker decorator that stops calling a function after N consecutive failures and resets after a cooldown period.
6. **Retry with Jitter** — Extend the retry decorator to add random jitter to the delay to prevent thundering herd problems.

---

## Interview Questions

1. What is the output of the following code?
```python
@decorator
def func():
    pass
```

2. Explain the difference between `@wraps(func)` and not using it.

3. How would you create a decorator that can be used with or without arguments?

4. What are the use cases for class-based decorators vs function-based decorators?

5. How do you preserve the signature of a decorated function?

6. Write a decorator that retries a function on specific exceptions with exponential backoff.

---

[Back to Index](./00-index.md) | [Next: Generators & Iterators](./02-generators-iterators.md)
