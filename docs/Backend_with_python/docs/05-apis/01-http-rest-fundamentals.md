# HTTP and REST Fundamentals

> Understanding the backbone of web APIs

**Level:** Intermediate | **Time:** 3h

[Back to Index](../README.md) | [Previous: MongoDB](../04-databases/04-mongodb-motor.md)

---

## Table of Contents

1. [What is HTTP?](#1-what-is-http)
2. [HTTP Methods](#2-http-methods)
3. [HTTP Status Codes](#3-http-status-codes)
4. [HTTP Headers](#4-http-headers)
5. [Request and Response Format](#5-request-and-response-format)
6. [Content Types](#6-content-types)
7. [HTTP Versions Comparison](#7-http-versions-comparison)
8. [REST Principles](#8-rest-principles)
9. [Resource Naming Conventions](#9-resource-naming-conventions)
10. [URL Design Patterns](#10-url-design-patterns)
11. [Nested Resources](#11-nested-resources)
12. [Query Parameters](#12-query-parameters)
13. [HATEOAS](#13-hateoas)
14. [Richardson Maturity Model](#14-richardson-maturity-model)
15. [Exercises](#15-exercises)

---

## 1. What is HTTP?

HTTP (HyperText Transfer Protocol) is an application-layer protocol used for transmitting hypermedia documents. It follows a client-server model where the client (browser, mobile app, API client) sends a request and the server returns a response.

**Key characteristics:**
- **Stateless**: Each request is independent; the server does not retain state between requests
- **Text-based**: Requests and responses are human-readable text (HTTP/1.1)
- **Connectionless**: After a request/response pair, the connection can be closed (HTTP/1.0) or kept alive (HTTP/1.1+)

**How it works:**

```
Client                          Server
  |                               |
  |  ---- HTTP Request -------->  |
  |                               |
  |  <--- HTTP Response --------- |
  |                               |
```

Every HTTP interaction consists of:
1. A **request** from the client (method, URL, headers, optional body)
2. A **response** from the server (status code, headers, optional body)

---

## 2. HTTP Methods

HTTP defines several request methods (also called verbs) that indicate the desired action to be performed on a resource.

### Method Overview

| Method | Idempotent | Safe | Has Body | Description |
|--------|-----------|------|----------|-------------|
| GET | Yes | Yes | No | Retrieve a resource |
| POST | No | No | Yes | Create a new resource |
| PUT | Yes | No | Yes | Replace an entire resource |
| PATCH | No | No | Yes | Partially update a resource |
| DELETE | Yes | No | Optional | Delete a resource |
| HEAD | Yes | Yes | No | Same as GET but no body returned |
| OPTIONS | Yes | Yes | Yes | Describe communication options |
| TRACE | Yes | Yes | No | Loop-back test |

**Idempotent**: Making the same request multiple times produces the same result as making it once. GET, PUT, DELETE, and HEAD are idempotent. POST and PATCH are not.

**Safe**: Does not modify the resource on the server. GET, HEAD, and OPTIONS are safe. POST, PUT, PATCH, and DELETE are not safe.

### GET Request

Retrieves a resource. Should never modify server state.

```http
GET /api/v1/users/123 HTTP/1.1
Host: api.example.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Accept: application/json
```

**Response:**

```http
HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 256
Cache-Control: max-age=3600

{
  "id": 123,
  "name": "John Doe",
  "email": "john@example.com",
  "createdAt": "2024-01-15T10:30:00Z"
}
```

### POST Request

Creates a new resource. The server assigns an ID and returns the created resource.

```http
POST /api/v1/users HTTP/1.1
Host: api.example.com
Content-Type: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Length: 89

{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "password": "securePassword123"
}
```

**Response:**

```http
HTTP/1.1 201 Created
Location: /api/v1/users/124
Content-Type: application/json

{
  "id": 124,
  "name": "Jane Smith",
  "email": "jane@example.com",
  "createdAt": "2024-01-16T14:20:00Z"
}
```

### PUT Request (Full Replacement)

Replaces the entire resource with the provided data. Missing fields are set to defaults or null.

```http
PUT /api/v1/users/123 HTTP/1.1
Host: api.example.com
Content-Type: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...

{
  "name": "John Updated",
  "email": "john.new@example.com"
}
```

### PATCH Request (Partial Update)

Updates only the specified fields. Existing fields not included remain unchanged.

```http
PATCH /api/v1/users/123 HTTP/1.1
Host: api.example.com
Content-Type: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...

{
  "email": "john.updated@example.com"
}
```

### DELETE Request

Removes the specified resource.

```http
DELETE /api/v1/users/123 HTTP/1.1
Host: api.example.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

**Response:**

```http
HTTP/1.1 204 No Content
```

---

## 3. HTTP Status Codes

Status codes indicate the result of the server's attempt to process a request.

### 2xx Success

| Code | Name | Description | When to Use |
|------|------|-------------|-------------|
| 200 | OK | Request succeeded | GET, PUT, PATCH, DELETE |
| 201 | Created | Resource created successfully | POST creating a new resource |
| 202 | Accepted | Request accepted for processing | Long-running operations |
| 204 | No Content | Success, no body returned | DELETE operations |
| 206 | Partial Content | Partial resource returned | Range requests |

### 3xx Redirection

| Code | Name | Description | When to Use |
|------|------|-------------|-------------|
| 301 | Moved Permanently | Resource moved permanently | URL changes |
| 302 | Found | Temporary redirect | Temporary URL change |
| 304 | Not Modified | Cached version is valid | Conditional GET with ETag |
| 307 | Temporary Redirect | Temporary redirect (method preserved) | Temporary URL change |
| 308 | Permanent Redirect | Permanent redirect (method preserved) | Permanent URL change |

### 4xx Client Errors

| Code | Name | Description | When to Use |
|------|------|-------------|-------------|
| 400 | Bad Request | Invalid request syntax | Malformed JSON, missing fields |
| 401 | Unauthorized | Authentication required | Missing or invalid token |
| 403 | Forbidden | Authenticated but not authorized | Insufficient permissions |
| 404 | Not Found | Resource does not exist | Invalid resource ID |
| 405 | Method Not Allowed | HTTP method not supported | POST to read-only endpoint |
| 408 | Request Timeout | Client took too long | Slow clients |
| 409 | Conflict | Resource state conflict | Duplicate creation |
| 413 | Payload Too Large | Request body too large | File upload limits |
| 415 | Unsupported Media Type | Content-Type not supported | Wrong Content-Type header |
| 422 | Unprocessable Entity | Validation failed | Business logic validation |
| 429 | Too Many Requests | Rate limit exceeded | Too many requests |

### 5xx Server Errors

| Code | Name | Description | When to Use |
|------|------|-------------|-------------|
| 500 | Internal Server Error | Generic server error | Unexpected errors |
| 501 | Not Implemented | Server does not support feature | Feature not built |
| 502 | Bad Gateway | Invalid upstream response | Microservice failure |
| 503 | Service Unavailable | Server temporarily unavailable | Maintenance, overload |
| 504 | Gateway Timeout | Upstream server timeout | Slow upstream service |

### When to Use Each Status Code

```
GET /api/users/123          -> 200 OK
POST /api/users             -> 201 Created
PUT /api/users/123          -> 200 OK (or 204 No Content)
PATCH /api/users/123        -> 200 OK (or 204 No Content)
DELETE /api/users/123       -> 204 No Content
GET /api/users/999          -> 404 Not Found
POST /api/users (invalid)   -> 422 Unprocessable Entity
POST /api/users (no auth)   -> 401 Unauthorized
GET /api/users (admin only) -> 403 Forbidden
GET /api/users (rate limit) -> 429 Too Many Requests
```

---

## 4. HTTP Headers

Headers provide metadata about the request or response.

### Request Headers

```http
Host: api.example.com
User-Agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)
Accept: application/json
Accept-Language: en-US,en;q=0.9
Accept-Encoding: gzip, deflate, br
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Type: application/json
Cache-Control: no-cache
Connection: keep-alive
Cookie: session=abc123; theme=dark
X-Request-ID: 550e8400-e29b-41d4-a716-446655440000
```

### Response Headers

```http
Content-Type: application/json; charset=utf-8
Content-Length: 256
Cache-Control: private, max-age=3600
ETag: "33a64df551425fcc55e4d42a148795d9f25f89d4"
Last-Modified: Wed, 15 Jan 2024 10:30:00 GMT
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 97
X-RateLimit-Reset: 1705334400
Set-Cookie: session=abc123; Path=/; HttpOnly; Secure
Access-Control-Allow-Origin: https://frontend.example.com
```

### Common Headers Reference

| Header | Direction | Description |
|--------|-----------|-------------|
| `Content-Type` | Both | Media type of the body |
| `Authorization` | Request | Authentication credentials |
| `Accept` | Request | Accepted response content types |
| `Cache-Control` | Both | Caching directives |
| `X-Request-ID` | Both | Unique request identifier |
| `X-RateLimit-Limit` | Response | Max requests per window |
| `X-RateLimit-Remaining` | Response | Requests left in window |
| `X-RateLimit-Reset` | Response | Unix timestamp when window resets |
| `ETag` | Response | Resource version identifier |
| `Last-Modified` | Response | When the resource was last modified |
| `WWW-Authenticate` | Response | Authentication scheme required |

---

## 5. Request and Response Format

### HTTP Request Structure

```http
METHOD /path HTTP/version
Header1: value1
Header2: value2

Body (optional)
```

### HTTP Response Structure

```http
HTTP/version status-code reason-phrase
Header1: value1
Header2: value2

Body (optional)
```

### Complete Request Example

```http
POST /api/v1/users HTTP/1.1
Host: api.example.com
User-Agent: MyApp/1.0
Accept: application/json
Content-Type: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Length: 112
X-Request-ID: 550e8400-e29b-41d4-a716-446655440000

{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "password": "securePassword123"
}
```

### Complete Response Example

```http
HTTP/1.1 201 Created
Content-Type: application/json; charset=utf-8
Content-Length: 198
Location: /api/v1/users/124
X-Request-ID: 550e8400-e29b-41d4-a716-446655440000
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 96

{
  "id": 124,
  "name": "Jane Smith",
  "email": "jane@example.com",
  "createdAt": "2024-01-16T14:20:00Z",
  "_links": {
    "self": "/api/v1/users/124"
  }
}
```

---

## 6. Content Types

Content-Type headers tell the client and server how to interpret the body of the message.

| Content-Type | Description | Use Case |
|-------------|-------------|----------|
| `application/json` | JSON data | Most REST APIs |
| `application/xml` | XML data | Legacy systems, SOAP |
| `text/plain` | Plain text | Simple text responses |
| `text/html` | HTML | Web pages |
| `multipart/form-data` | Multipart data | File uploads |
| `application/x-www-form-urlencoded` | URL-encoded form | HTML forms |
| `application/octet-stream` | Binary data | File downloads |

### JSON (Most Common)

```http
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com"
}
```

### Form Data

```http
Content-Type: application/x-www-form-urlencoded

name=John+Doe&email=john%40example.com
```

### Multipart Form Data (File Upload)

```http
Content-Type: multipart/form-data; boundary=----WebKitFormBoundary

------WebKitFormBoundary
Content-Disposition: form-data; name="file"; filename="document.pdf"
Content-Type: application/pdf

[binary data]
------WebKitFormBoundary
Content-Disposition: form-data; name="description"

My document
------WebKitFormBoundary--
```

---

## 7. HTTP Versions Comparison

| Feature | HTTP/1.1 | HTTP/2 | HTTP/3 |
|---------|----------|--------|--------|
| Protocol | Text-based | Binary | Binary |
| Multiplexing | No (pipelining limited) | Yes (streams) | Yes (streams) |
| Header Compression | No | HPACK | QPACK |
| Server Push | No | Yes | Yes (abandoned) |
| Transport | TCP | TCP + TLS | QUIC (UDP-based) |
| Head-of-Line Blocking | Yes | TCP-level only | None |
| Connection Establishment | TCP + TLS (2 round trips) | TCP + TLS | 0-RTT or 1-RTT |

**Why it matters for APIs:**
- HTTP/2 multiplexing allows multiple API calls over one connection
- Header compression reduces overhead for APIs with many headers (auth tokens)
- HTTP/3 eliminates head-of-line blocking, improving performance on unreliable networks

---

## 8. REST Principles

REST (Representational State Transfer) is an architectural style defined by Roy Fielding in 2000. Six constraints define REST:

1. **Client-Server**: Separation of concerns between UI and data storage
2. **Stateless**: Each request contains all information needed to process it
3. **Cacheable**: Responses must define themselves as cacheable or not
4. **Uniform Interface**: Consistent way to interact with resources
5. **Layered System**: Client cannot tell if it is connected directly to the server
6. **Code on Demand (optional)**: Server can extend client functionality

### Stateless

Each request must contain all information needed to process it. The server does not store session state between requests.

```
# Bad: Server stores session
Session: user=123, cart=[items...]

# Good: Each request is self-contained
Authorization: Bearer <token>
Content-Type: application/json
```

### Uniform Interface

The interface between client and server is standardized:
- Resource identification (URIs)
- Resource manipulation through representations
- Self-descriptive messages
- HATEOAS (Hypermedia as the Engine of Application State)

### Resource-Based

Everything is a resource identified by a unique URI. Resources are manipulated through standard HTTP methods.

---

## 9. Resource Naming Conventions

### Use Nouns, Not Verbs

```
✅ GOOD                          ❌ BAD
GET /api/users                   GET /api/getUsers
POST /api/users                  POST /api/createUser
PUT /api/users/123               PUT /api/updateUser/123
DELETE /api/users/123            DELETE /api/deleteUser/123
```

### Use Plural Nouns

```
✅ GOOD                          ❌ BAD
GET /api/users                   GET /api/user
GET /api/users/123               GET /api/user/123
POST /api/products               POST /api/product
```

### Use Lowercase Letters and Hyphens

```
✅ GOOD                          ❌ BAD
GET /api/user-profiles           GET /api/UserProfiles
GET /api/order-items             GET /api/orderItems
```

### Consistent Naming

```
/api/users              - Collection of users
/api/users/123          - Specific user
/api/users/123/posts    - Posts by user 123
/api/posts              - Collection of posts
/api/posts/456          - Specific post
```

---

## 10. URL Design Patterns

### Flat Resources

```
GET    /api/users           - List all users
POST   /api/users           - Create a user
GET    /api/users/{id}      - Get a specific user
PUT    /api/users/{id}      - Update a user (full)
PATCH  /api/users/{id}      - Update a user (partial)
DELETE /api/users/{id}      - Delete a user
```

### Filtering with Query Parameters

```
GET /api/products?category=electronics&brand=samsung
GET /api/users?status=active&role=admin
GET /api/orders?created_after=2024-01-01&created_before=2024-12-31
```

### Sorting

```
GET /api/products?sort=price           - Ascending
GET /api/products?sort=-price          - Descending (prefix with -)
GET /api/products?sort=price,-rating   - Multiple fields
```

### Field Selection

```
GET /api/users?fields=id,name,email    - Select specific fields
GET /api/users?fields=-password        - Exclude fields
```

### Search

```
GET /api/products?q=laptop             - Full-text search
GET /api/users?search=john             - Search by name
```

### Actions That Do Not Fit CRUD

When an operation does not map to standard CRUD, use POST with a descriptive action:

```
POST /api/users/{id}/activate     - Activate user
POST /api/users/{id}/deactivate   - Deactivate user
POST /api/orders/{id}/cancel      - Cancel order
POST /api/reports/generate        - Generate report
```

---

## 11. Nested Resources

Nested resources represent relationships between resources.

### Two Levels Deep

```
GET    /api/users/{userId}/posts           - List posts by user
POST   /api/users/{userId}/posts           - Create a post for user
GET    /api/users/{userId}/posts/{postId}  - Get specific post
DELETE /api/users/{userId}/posts/{postId}  - Delete specific post
```

### Sub-Resources

```
GET    /api/users/{id}/avatar      - Get user's avatar
PUT    /api/users/{id}/avatar      - Upload user's avatar
DELETE /api/users/{id}/avatar      - Delete user's avatar
```

### Three Levels Deep

```
GET    /api/users/{userId}/posts/{postId}/comments
POST   /api/users/{userId}/posts/{postId}/comments
GET    /api/users/{userId}/posts/{postId}/comments/{commentId}
```

### Best Practices for Nesting

- Do not nest more than 2-3 levels deep
- Use flat resources when possible: `GET /api/posts/{id}` instead of `GET /api/users/{userId}/posts/{id}`
- The top-level resource should be independent: `GET /api/comments` alongside `GET /api/posts/{id}/comments`

---

## 12. Query Parameters

### Filtering

```http
GET /api/products?category=electronics
GET /api/products?status=active
GET /api/products?category=electronics&status=active
```

### Operators

```http
GET /api/products?price[gte]=100&price[lte]=500
GET /api/products?created_at[gte]=2024-01-01
GET /api/products?name[contains]=laptop
GET /api/products?name[startswith]=Mac
```

### Array Filtering

```http
GET /api/products?category=electronics&category=books
GET /api/products?category[]=electronics&category[]=books
```

### Pagination

```http
GET /api/products?page=2&perPage=20
GET /api/products?offset=20&limit=20
GET /api/products?cursor=eyJpZCI6MTIzfQ&limit=20
```

### Sorting

```http
GET /api/products?sort=price
GET /api/products?sort=-price
GET /api/products?sort=category,-price
```

### Field Selection

```http
GET /api/products?fields=id,name,price
GET /api/products?fields=-password,-__v
```

### Search

```http
GET /api/products?q=laptop
GET /api/users?search=john
```

---

## 13. HATEOAS

HATEOAS (Hypermedia as the Engine of Application State) is the highest level of REST maturity. It means the API response includes links that tell the client what actions are available.

### Example with HATEOAS

```json
{
  "id": 123,
  "status": "pending",
  "total": 99.99,
  "_links": {
    "self": {
      "method": "GET",
      "href": "/api/orders/123"
    },
    "pay": {
      "method": "POST",
      "href": "/api/orders/123/pay"
    },
    "cancel": {
      "method": "DELETE",
      "href": "/api/orders/123"
    },
    "customer": {
      "method": "GET",
      "href": "/api/customers/456"
    }
  }
}
```

### After Payment

```json
{
  "id": 123,
  "status": "paid",
  "total": 99.99,
  "_links": {
    "self": {
      "method": "GET",
      "href": "/api/orders/123"
    },
    "ship": {
      "method": "POST",
      "href": "/api/orders/123/ship"
    },
    "cancel": {
      "method": "DELETE",
      "href": "/api/orders/123"
    },
    "invoice": {
      "method": "GET",
      "href": "/api/orders/123/invoice"
    }
  }
}
```

The links change based on the resource state, guiding the client on what actions are valid next.

---

## 14. Richardson Maturity Model

The Richardson Maturity Model measures how RESTful an API is.

| Level | Name | Description | Example |
|-------|------|-------------|---------|
| 0 | Swamp of POX | Single endpoint, uses HTTP as transport | `POST /api` with action in body |
| 1 | Resources | Multiple resources, single HTTP method | `GET /users`, `GET /orders` |
| 2 | HTTP Verbs | Proper use of HTTP methods | `GET`, `POST`, `PUT`, `DELETE` |
| 3 | Hypermedia Controls | HATEOAS - links in responses | Includes `_links` in response |

### Level 0: Swamp of POX

Everything goes through a single endpoint using POST:

```http
POST /api HTTP/1.1
Content-Type: application/json

{
  "action": "getUser",
  "id": 123
}
```

### Level 1: Resources

Multiple resources but only one HTTP method:

```http
GET /api/users/123 HTTP/1.1
GET /api/orders/456 HTTP/1.1
```

### Level 2: HTTP Verbs

Proper use of HTTP methods:

```http
GET /api/users/123 HTTP/1.1
PUT /api/users/123 HTTP/1.1
DELETE /api/users/123 HTTP/1.1
```

### Level 3: Hypermedia Controls

Responses include links telling the client what actions are available:

```json
{
  "id": 123,
  "name": "John",
  "_links": {
    "self": "/api/users/123",
    "orders": "/api/users/123/orders"
  }
}
```

Most production APIs aim for Level 2. Level 3 (HATEOAS) is ideal but rarely fully implemented due to added complexity.

---

## 15. Exercises

### Exercise 1: Status Code Quiz

Match each scenario to the correct HTTP status code:

1. User tries to access a profile without logging in
2. User successfully creates a new blog post
3. Client sends malformed JSON in the request body
4. User tries to delete a resource they do not own
5. Server is undergoing scheduled maintenance
6. Request is valid but the resource does not exist
7. Rate limit has been exceeded
8. Client sends a PUT request with valid data

### Exercise 2: API Design

Design the URL structure for a bookstore API with the following resources:
- Authors (name, bio, birthdate)
- Books (title, description, price, published_date)
- Reviews (rating, comment, user)
- Categories (name, description)

Requirements:
- Authors can write many books; books can have many authors
- Books can have many reviews
- Books belong to many categories
- Provide URLs for all CRUD operations
- Include filtering and sorting parameters

### Exercise 3: REST Compliance

Review the following API design and identify what is wrong:

```
GET /api/getAllUsers
POST /api/createNewUser
PUT /api/updateUserInfo/123
DELETE /api/removeUser/123
GET /api/user/123
GET /api/Users/123
```

Rewrite the URLs to follow REST conventions.

### Exercise 4: Richardson Maturity

Given these three API designs, identify which level of the Richardson Maturity Model each represents:

**API A:**
```
POST /api
Body: { "action": "listProducts" }
```

**API B:**
```
GET /api/products
GET /api/products/123
```

**API C:**
```
GET /api/products
Response: {
  "products": [...],
  "_links": {
    "self": "/api/products",
    "create": "/api/products"
  }
}
```

### Exercise 5: Header Analysis

Given this HTTP response, identify what each header does:

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
Cache-Control: private, max-age=3600
ETag: "abc123"
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 42
X-RateLimit-Reset: 1705334400
Set-Cookie: session=xyz; Path=/; HttpOnly; Secure
Access-Control-Allow-Origin: https://app.example.com
```

---

## Summary

In this lesson you learned:

- HTTP is a stateless, text-based protocol using a client-server model
- HTTP methods (GET, POST, PUT, PATCH, DELETE) map to CRUD operations
- Status codes indicate success (2xx), redirection (3xx), client errors (4xx), or server errors (5xx)
- Headers provide metadata for requests and responses
- Content-Type determines how bodies are interpreted (JSON, XML, form data)
- REST is an architectural style with six constraints: client-server, stateless, cacheable, uniform interface, layered system, and code on demand
- Resource naming uses plural nouns, lowercase letters, and hyphens
- URL design patterns include flat resources, nested resources, and sub-resources
- Query parameters handle filtering, sorting, pagination, and search
- HATEOAS adds hypermedia links to responses for full REST maturity
- The Richardson Maturity Model measures REST compliance from Level 0 to Level 3

**Next:** [API Design Patterns](./02-api-design-patterns.md) - Pagination, versioning, error handling, and documentation

---

*Last updated: January 2024*
