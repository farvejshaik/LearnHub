# Password Security

> Hashing, salting, and validation

**Level:** Advanced | **Time:** 2h

[Back to Index](../README.md) | [Previous: Advanced Features](../06-fastapi/08-advanced-features.md)

---

## Table of Contents

1. [Authentication vs Authorization](#authentication-vs-authorization)
2. [Password Hashing](#password-hashing)
3. [Understanding Salt](#understanding-salt)
4. [passlib Usage](#passlib-usage)
5. [Password Strength Validation](#password-strength-validation)
6. [Common Password Attacks](#common-password-attacks)
7. [Exercises](#exercises)
8. [Summary](#summary)
9. [Navigation](#navigation)

---

## Authentication vs Authorization

### Definitions

**Authentication** is the process of verifying who a user is. It answers the question: "Are you who you claim to be?"

**Authorization** is the process of determining what an authenticated user can access. It answers the question: "What are you allowed to do?"

### Key Differences

| Aspect | Authentication | Authorization |
|--------|---------------|---------------|
| Purpose | Verify identity | Grant permissions |
| Question | "Who are you?" | "What can you do?" |
| Timing | Happens first | Happens after authentication |
| Data | Credentials (password, token) | Roles, permissions |
| Failure | Login fails | Access denied (403) |
| Protocols | JWT, OAuth2, Session | RBAC, ABAC, ACL |

### Common Authentication Patterns

1. **Username/Password**: Traditional login
2. **Token-Based**: JWT, API keys
3. **OAuth2**: Third-party login (Google, GitHub)
4. **Multi-Factor (MFA)**: Password + SMS/authenticator
5. **Biometric**: Fingerprint, face recognition
6. **Passwordless**: Magic links, WebAuthn

### Authorization Models

1. **RBAC (Role-Based)**: Access based on roles (admin, user)
2. **ABAC (Attribute-Based)**: Access based on attributes
3. **ACL (Access Control Lists)**: Per-resource permissions
4. **ReBAC (Relationship-Based)**: Access based on relationships

---

## Password Hashing

### Why Passwords Need Protection

Passwords stored in plain text are a massive security risk. If your database is compromised, all user accounts are immediately vulnerable. Hashing transforms a password into a fixed-length string that cannot be reversed to obtain the original password.

### How Hashing Works

A hash function takes an input and produces a deterministic, fixed-size output. The same input always produces the same output, but you cannot reverse the process to get the input from the output.

```
"mypassword" → bcrypt → "$2b$12$LJ3m4ys3Pz2vS5r1O2Y5Ze..."
"mypassword" → bcrypt → "$2b$12$LJ3m4ys3Pz2vS5r1O2Y5Ze..."
"wrongpassword" → bcrypt → completely different hash
```

### bcrypt

bcrypt is a widely-used hashing algorithm designed specifically for passwords. It includes a built-in salt to protect against rainbow table attacks and is deliberately slow to resist brute force.

```python
# pip install passlib[bcrypt]

from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Hashing a password
password = "mysecretpassword"
hashed = pwd_context.hash(password)
print(hashed)  # $2b$12$LJ3m4ys3Pz2vS5r1O2Y5Ze...

# Verifying a password
is_valid = pwd_context.verify("mysecretpassword", hashed)
print(is_valid)  # True

is_wrong = pwd_context.verify("wrongpassword", hashed)
print(is_wrong)  # False
```

### argon2

argon2 won the Password Hashing Competition (PHC) in 2015 and is considered the most secure password hashing algorithm available. It is designed to resist GPU-based attacks by requiring significant memory.

```python
# pip install passlib[argon2]

from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["argon2"], deprecated="auto")

# Hashing
password = "mysecretpassword"
hashed = pwd_context.hash(password)

# Verifying
is_valid = pwd_context.verify("mysecretpassword", hashed)
```

### Algorithm Comparison

| Algorithm | Speed | Memory | Security | Recommended |
|-----------|-------|--------|----------|-------------|
| MD5 | Very fast | Low | Very weak | Never |
| SHA-256 | Fast | Low | Weak for passwords | No |
| bcrypt | Slow | Moderate | Strong | Yes |
| argon2 | Slow | High | Very strong | Best |
| scrypt | Slow | High | Strong | Yes |

### Choosing the Right Algorithm

- **bcrypt**: Good default choice, widely supported, battle-tested
- **argon2**: Best security, recommended for new projects
- **scrypt**: Good alternative, used in some cryptocurrency systems
- **MD5/SHA-256**: Never use for password hashing — too fast, vulnerable to rainbow tables and brute force

---

## Understanding Salt

### What is a Salt

A salt is a random value added to a password before hashing. It ensures that identical passwords produce different hashes, defeating rainbow table attacks.

### Why Salt Matters

Without salt, two users with the same password would have the same hash. An attacker could precompute hashes for common passwords (rainbow table) and look them up.

```python
import bcrypt

password = "mypassword"

# bcrypt automatically generates a unique salt for each hash
hashed1 = bcrypt.hashpw(password.encode(), bcrypt.gensalt(rounds=12))
hashed2 = bcrypt.hashpw(password.encode(), bcrypt.gensalt(rounds=12))

# Each hash contains its own salt embedded in the string
print(hashed1)  # $2b$12$randomsalt1...hash1
print(hashed2)  # $2b$12$randomsalt2...hash2

# Verification works because salt is extracted from the hash
print(bcrypt.checkpw(password.encode(), hashed1))  # True
```

### How bcrypt Stores Salt

bcrypt embeds the salt directly in the hash string:

```
$2b$12$LJ3m4ys3Pz2vS5r1O2Y5Ze...
│  │  │ │
│  │  │ └── Hash output
│  │  └──── Cost factor (2^12 = 4096 iterations)
│  └─────── Algorithm identifier
└────────── Version
```

### Salt Best Practices

1. **Never reuse salts**: Each password should have a unique salt
2. **Use cryptographically secure random**: `secrets` module or built-in salt generation
3. **Store salt with hash**: The salt is embedded in the bcrypt hash string
4. **Never log or expose salts**: Treat them as sensitive data

---

## passlib Usage

### Installation

```bash
pip install passlib[bcrypt]
# or
pip install passlib[argon2]
# or both
pip install passlib[bcrypt,argon2]
```

### Creating a CryptContext

```python
from passlib.context import CryptContext
from passlib.hash import argon2, bcrypt, pbkdf2_sha256

# Create a context with multiple schemes
pwd_context = CryptContext(
    schemes=["argon2", "bcrypt"],
    default="argon2",
    deprecated="auto",
    argon2__rounds=3,
    argon2__memory_cost=65536,
    argon2__parallelism=4,
    bcrypt__rounds=12,
)

# Hash with default scheme
password = "securepassword123"
hashed = pwd_context.hash(password)

# Verify
is_valid = pwd_context.verify(password, hashed)

# Check if hash needs rehashing (e.g., after algorithm upgrade)
needs_rehash = pwd_context.needs_update(hashed)
if needs_rehash:
    new_hash = pwd_context.hash(password)
    # Update in database
```

### Using Specific Hash Directly

```python
from passlib.hash import argon2, bcrypt

# Using specific hash directly
argon2_hash = argon2.hash(password)
bcrypt_hash = bcrypt.hash(password)

# Verify with specific hash
argon2.verify(password, argon2_hash)
bcrypt.verify(password, bcrypt_hash)
```

### Configuration Options

```python
pwd_context = CryptContext(
    schemes=["argon2"],
    deprecated="auto",
    # argon2 options
    argon2__rounds=3,            # Number of iterations
    argon2__memory_cost=65536,   # Memory usage in KB
    argon2__parallelism=4,       # Number of parallel threads
    argon2__hash_len=32,         # Length of hash output
    argon2__salt_len=16,         # Length of salt
)
```

---

## Password Strength Validation

### Building a Password Validator

```python
import re
from typing import Optional

class PasswordValidator:
    def __init__(
        self,
        min_length: int = 8,
        max_length: int = 128,
        require_uppercase: bool = True,
        require_lowercase: bool = True,
        require_digit: bool = True,
        require_special: bool = True,
    ):
        self.min_length = min_length
        self.max_length = max_length
        self.require_uppercase = require_uppercase
        self.require_lowercase = require_lowercase
        self.require_digit = require_digit
        self.require_special = require_special

    def validate(self, password: str) -> tuple[bool, Optional[str]]:
        if len(password) < self.min_length:
            return False, f"Password must be at least {self.min_length} characters"
        if len(password) > self.max_length:
            return False, f"Password must be at most {self.max_length} characters"
        if self.require_uppercase and not re.search(r"[A-Z]", password):
            return False, "Password must contain an uppercase letter"
        if self.require_lowercase and not re.search(r"[a-z]", password):
            return False, "Password must contain a lowercase letter"
        if self.require_digit and not re.search(r"\d", password):
            return False, "Password must contain a digit"
        if self.require_special and not re.search(r"[!@#$%^&*(),.?\":{}|<>]", password):
            return False, "Password must contain a special character"
        return True, None

    def check_common_patterns(self, password: str) -> list[str]:
        warnings = []
        common_passwords = ["password", "123456", "qwerty", "admin", "letmein"]
        if password.lower() in common_passwords:
            warnings.append("This is a commonly used password")
        if re.search(r"(.)\1{2,}", password):
            warnings.append("Password contains repeated characters")
        if re.search(r"^[a-zA-Z]+$", password):
            warnings.append("Password contains only letters")
        return warnings
```

### Using the Validator

```python
validator = PasswordValidator()

# Validate a password
is_valid, error = validator.validate("MyP@ssw0rd")
if not is_valid:
    print(f"Validation failed: {error}")

# Check for common patterns
warnings = validator.check_common_patterns("MyP@ssw0rd")
for warning in warnings:
    print(f"Warning: {warning}")
```

### Password Strength Scoring

```python
def calculate_password_strength(password: str) -> dict:
    score = 0
    feedback = []

    # Length scoring
    if len(password) >= 8:
        score += 1
    if len(password) >= 12:
        score += 1
    if len(password) >= 16:
        score += 1

    # Character variety
    if re.search(r"[a-z]", password):
        score += 1
    if re.search(r"[A-Z]", password):
        score += 1
    if re.search(r"\d", password):
        score += 1
    if re.search(r"[!@#$%^&*(),.?\":{}|<>]", password):
        score += 1

    # Complexity patterns
    if re.search(r"(?=.*[a-z])(?=.*[A-Z])(?=.*\d)", password):
        score += 1
    if re.search(r"(?=.*[!@#$%^&*])", password):
        score += 1

    # Determine strength level
    if score <= 3:
        strength = "weak"
        feedback.append("Add more character types")
    elif score <= 5:
        strength = "fair"
        feedback.append("Consider making it longer")
    elif score <= 7:
        strength = "good"
    else:
        strength = "strong"

    return {
        "score": score,
        "max_score": 9,
        "strength": strength,
        "feedback": feedback
    }

# Usage
result = calculate_password_strength("MyP@ssw0rd")
print(f"Strength: {result['strength']} ({result['score']}/{result['max_score']})")
```

---

## Common Password Attacks

### Brute Force Attack

Trying every possible combination of characters until the correct password is found.

**Mitigation:**
- Rate limiting (limit login attempts)
- Account lockout after failed attempts
- Strong password requirements
- CAPTCHA after multiple failures

```python
class AccountLockout:
    def __init__(self):
        self.failed_attempts = {}
        self.locked_accounts = {}

    def record_failed_attempt(self, identifier: str):
        now = datetime.now(timezone.utc)
        if identifier not in self.failed_attempts:
            self.failed_attempts[identifier] = []

        # Clean old attempts (last 15 minutes)
        self.failed_attempts[identifier] = [
            attempt for attempt in self.failed_attempts[identifier]
            if (now - attempt).total_seconds() < 900
        ]
        self.failed_attempts[identifier].append(now)

    def is_locked(self, identifier: str, max_attempts: int = 5, lockout_minutes: int = 30) -> bool:
        if identifier in self.locked_accounts:
            lockout_time = self.locked_accounts[identifier]
            if (datetime.now(timezone.utc) - lockout_time).total_seconds() < lockout_minutes * 60:
                return True
            else:
                del self.locked_accounts[identifier]
                self.failed_attempts.pop(identifier, None)
                return False

        failed_count = len(self.failed_attempts.get(identifier, []))
        if failed_count >= max_attempts:
            self.locked_accounts[identifier] = datetime.now(timezone.utc)
            return True

        return False

    def reset_attempts(self, identifier: str):
        self.failed_attempts.pop(identifier, None)
        self.locked_accounts.pop(identifier, None)
```

### Rainbow Table Attack

Precomputed hash lookups using tables of common passwords and their hashes.

**Mitigation:**
- Salt (makes rainbow tables useless)
- Slow hashing algorithms (bcrypt, argon2)

### Credential Stuffing

Using leaked username/password pairs from other breaches to access accounts.

**Mitigation:**
- Multi-factor authentication (MFA)
- Breach detection (check against HaveIBeenPwned)
- Password complexity requirements

### Dictionary Attack

Using common words, patterns, and previously leaked passwords.

**Mitigation:**
- Password complexity rules
- Breach database checks
- Account lockout policies

---

## Exercises

### Exercise 1: Password Hashing

Create a script that:
1. Hashes a password using bcrypt
2. Verifies the password against the hash
3. Compares the output of bcrypt and argon2 for the same password
4. Measures the time difference between hashing with different cost factors

### Exercise 2: Password Validator

Extend the `PasswordValidator` class:
1. Add support for checking against the HaveIBeenPwned API
2. Implement a password strength meter (weak/fair/good/strong)
3. Add support for custom regex patterns
4. Create a password generator that meets the validation rules

### Exercise 3: Account Lockout System

Build a complete account lockout system:
1. Track failed login attempts per user
2. Lock accounts after 5 failed attempts
3. Automatically unlock after 30 minutes
4. Send email notifications on lockout
5. Log all failed attempts for security auditing

### Exercise 4: Migration Script

Write a script that:
1. Reads users from a database with MD5 hashed passwords
2. Rehashes all passwords using bcrypt
3. Updates the database with new hashes
4. Verifies the migration was successful

---

## Summary

- **Never store passwords in plain text** — always hash them
- **Use bcrypt or argon2** — never MD5 or SHA-256 for passwords
- **Salt is automatic** with bcrypt/argon2 — don't implement your own
- **Validate password strength** at registration
- **Implement rate limiting** and account lockout
- **Use passlib** for a clean, tested API

---

## Navigation

**Next:** [JWT Tokens](./02-jwt-tokens.md)

---

*Part of the [Backend with Python](../README.md) series*
