# Authentication & Authorization

> JWT, OAuth, bcrypt, RBAC — Build production auth systems.

**Phase:** 4 - Security | **Time:** 2 weeks

[Back to Index](../../README.md) | [Previous: Prisma ORM](../07-prisma-orm/README.md) | [Next: Supabase](../09-supabase/README.md)

---

## Table of Contents

- [Auth vs Authorization](#authentication-vs-authorization)
- [Sessions vs JWT](#sessions-vs-jwt)
- [JWT Structure](#jwt-structure)
- [Password Hashing](#password-hashing-with-bcrypt)
- [JWT Implementation](#jwt-implementation)
- [Refresh Token Flow](#refresh-token-flow)
- [RBAC](#rbac-role-based-access-control)
- [OAuth](#oauth-google-github)
- [Security Best Practices](#security-best-practices)
- [Exercises](#exercises)
- [Interview Questions](#interview-questions)

---

## Authentication vs Authorization

```
Authentication                    Authorization
(Who are you?)                   (What can you do?)
┌──────────────────────┐         ┌──────────────────────┐
│  Login → Verify ID   │   ──→   │  Check permissions   │
│  "I am Alice"        │         │  "Alice can edit     │
│                      │         │   her own posts"     │
└──────────────────────┘         └──────────────────────┘
```

## Sessions vs JWT

```
Sessions (Server-Side)              JWT (Client-Side)
┌──────────────────────┐           ┌──────────────────────┐
│ Store session in DB  │           │ Stateless tokens     │
│ ✓ Server controls    │           │ ✓ Scales easily      │
│ ✗ Doesn't scale      │           │ ✗ Can't revoke       │
│ ✗ Memory usage       │           │ ✓ No server storage  │
└──────────────────────┘           └──────────────────────┘
```

## JWT Structure

```
JWT: header.payload.signature

Header: {"alg": "HS256", "typ": "JWT"}
Payload: {"userId": 1, "role": "USER", "exp": 1700000000}
Signature: HMACSHA256(base64(header) + "." + base64(payload), secret)
```

## Password Hashing with bcrypt

```typescript
import bcrypt from 'bcrypt';
const SALT_ROUNDS = 12;

async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
```

## JWT Implementation

```typescript
import jwt from 'jsonwebtoken';

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;

function generateAccessToken(payload: { userId: number; role: string }) {
  return jwt.sign(payload, ACCESS_SECRET, { expiresIn: '15m' });
}

function generateRefreshToken(payload: { userId: number; role: string }) {
  return jwt.sign(payload, REFRESH_SECRET, { expiresIn: '7d' });
}

// Auth middleware
function authenticate(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    req.user = jwt.verify(token, ACCESS_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

// Role authorization
function authorize(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
}

app.get('/api/admin/users', authenticate, authorize('ADMIN'), getUsers);
```

## Refresh Token Flow

```
Client → Login → Server returns access + refresh tokens
Client → API call with access token
Client → Access token expired → Send refresh token → Get new access token
```

## RBAC (Role-Based Access Control)

```typescript
const permissions = {
  USER: ['read:own_profile', 'update:own_profile', 'create:post'],
  MODERATOR: ['read:own_profile', 'update:own_profile', 'create:post', 'delete:any_post'],
  ADMIN: ['read:all_users', 'update:any_user', 'delete:any_user'],
};

function requirePermission(...requiredPermissions) {
  return (req, res, next) => {
    const userPermissions = permissions[req.user.role] || [];
    if (!requiredPermissions.every(p => userPermissions.includes(p))) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
}
```

## OAuth (Google, GitHub)

```typescript
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';

passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: '/auth/google/callback',
}, async (accessToken, refreshToken, profile, done) => {
  let user = await prisma.user.findUnique({ where: { googleId: profile.id } });
  if (!user) {
    user = await prisma.user.create({
      data: {
        googleId: profile.id,
        email: profile.emails[0].value,
        name: profile.displayName,
      },
    });
  }
  done(null, user);
}));
```

## Security Best Practices

```
✓ Use bcrypt with salt rounds >= 12
✓ Use HTTPS everywhere
✓ Implement rate limiting
✓ Use short-lived access tokens (15min)
✓ Use httpOnly cookies for refresh tokens
✓ Validate input on server side
✓ Use helmet middleware
✗ Never store JWTs in localStorage
✗ Never use weak secrets
```

## Exercises

1. Build complete register/login flow.
2. Implement refresh token rotation.
3. Add Google OAuth.
4. Build RBAC middleware.
5. Add rate limiting to auth endpoints.

## Interview Questions

1. **What is the difference between authentication and authorization?**
2. **Why use bcrypt over md5?**
3. **How do refresh tokens improve security?**
4. **What is CSRF and how do you prevent it?**
5. **Explain the OAuth 2.0 flow.**

---

> **Next:** [Supabase Complete](../09-supabase/README.md) — Backend-as-a-Service
