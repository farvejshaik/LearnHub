# Production Projects

> Build real-world backend applications

**Level:** Expert | **Time:** 40h

[Back to Index](../README.md) | [Previous: System Design](../11-system-design/README.md)

---

## Table of Contents

- [Project 1: Task Management API](#project-1-task-management-api)
- [Project 2: E-Commerce Backend](#project-2-e-commerce-backend)
- [Project 3: Chat Application](#project-3-chat-application)
- [Project 4: AI SaaS Backend](#project-4-ai-saas-backend)
- [Project 5: GitHub Repository Analyzer](#project-5-github-repository-analyzer)
- [Project 6: LMS Backend](#project-6-lms-backend)
- [Project 7: Microservices E-Commerce](#project-7-microservices-e-commerce)
- [Project 8: Video Meeting Backend](#project-8-video-meeting-backend)

---

## Project 1: Task Management API

**Time:** 8h | **Difficulty:** Intermediate

### Features

- User authentication (JWT)
- CRUD operations for tasks
- Task categories and tags
- Due dates and priority levels
- Task assignment
- Comments and attachments
- Activity logging
- Dashboard statistics

### Database Design

```sql
-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100),
    avatar_url TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Projects table
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    description TEXT,
    owner_id UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Tasks table
CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(200) NOT NULL,
    description TEXT,
    status VARCHAR(20) DEFAULT 'todo',
    priority VARCHAR(10) DEFAULT 'medium',
    due_date TIMESTAMP,
    project_id UUID REFERENCES projects(id),
    assignee_id UUID REFERENCES users(id),
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Tags table
CREATE TABLE tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) NOT NULL,
    color VARCHAR(7)
);

-- Task-Tags junction
CREATE TABLE task_tags (
    task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
    tag_id UUID REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (task_id, tag_id)
);

-- Comments table
CREATE TABLE comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id),
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);
```

### API Endpoints

```
Authentication:
POST   /api/auth/register        - Register new user
POST   /api/auth/login           - Login
POST   /api/auth/refresh         - Refresh token
GET    /api/auth/me              - Get current user

Projects:
GET    /api/projects             - List projects
POST   /api/projects             - Create project
GET    /api/projects/{id}        - Get project
PUT    /api/projects/{id}        - Update project
DELETE /api/projects/{id}        - Delete project

Tasks:
GET    /api/projects/{id}/tasks  - List project tasks
POST   /api/projects/{id}/tasks  - Create task
GET    /api/tasks/{id}           - Get task
PUT    /api/tasks/{id}           - Update task
DELETE /api/tasks/{id}           - Delete task
PATCH  /api/tasks/{id}/status    - Update status

Comments:
GET    /api/tasks/{id}/comments  - List comments
POST   /api/tasks/{id}/comments  - Add comment
DELETE /api/comments/{id}        - Delete comment

Tags:
GET    /api/tags                 - List tags
POST   /api/tags                 - Create tag
POST   /api/tasks/{id}/tags      - Add tag to task
DELETE /api/tasks/{id}/tags/{tag_id} - Remove tag

Dashboard:
GET    /api/dashboard/stats      - Get statistics
GET    /api/dashboard/activity   - Get activity feed
```

### Folder Structure

```
task-manager/
├── app/
│   ├── __init__.py
│   ├── main.py
│   ├── config.py
│   ├── database.py
│   ├── models/
│   │   ├── __init__.py
│   │   ├── user.py
│   │   ├── project.py
│   │   ├── task.py
│   │   └── tag.py
│   ├── schemas/
│   │   ├── __init__.py
│   │   ├── user.py
│   │   ├── project.py
│   │   ├── task.py
│   │   └── auth.py
│   ├── api/
│   │   ├── __init__.py
│   │   ├── deps.py
│   │   ├── auth.py
│   │   ├── projects.py
│   │   ├── tasks.py
│   │   ├── comments.py
│   │   ├── tags.py
│   │   └── dashboard.py
│   ├── services/
│   │   ├── __init__.py
│   │   ├── auth_service.py
│   │   ├── project_service.py
│   │   ├── task_service.py
│   │   └── notification_service.py
│   └── utils/
│       ├── __init__.py
│       ├── security.py
│       └── email.py
├── tests/
├── alembic/
├── docker-compose.yml
├── Dockerfile
├── pyproject.toml
└── README.md
```

---

## Project 2: E-Commerce Backend

**Time:** 10h | **Difficulty:** Advanced

### Features

- Multi-vendor support
- Product catalog with categories
- Shopping cart
- Order processing
- Payment integration (Stripe)
- Inventory management
- Search and filtering
- Reviews and ratings
- Discount codes
- Order tracking

### Database Design

```sql
-- Users
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100),
    role VARCHAR(20) DEFAULT 'customer',
    created_at TIMESTAMP DEFAULT NOW()
);

-- Vendors
CREATE TABLE vendors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    name VARCHAR(100) NOT NULL,
    description TEXT,
    is_verified BOOLEAN DEFAULT false,
    rating DECIMAL(3,2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Products
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vendor_id UUID REFERENCES vendors(id),
    name VARCHAR(200) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    compare_at_price DECIMAL(10,2),
    sku VARCHAR(50) UNIQUE,
    stock_quantity INT DEFAULT 0,
    category_id UUID REFERENCES categories(id),
    images TEXT[],
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Categories
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE,
    parent_id UUID REFERENCES categories(id)
);

-- Orders
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    status VARCHAR(20) DEFAULT 'pending',
    subtotal DECIMAL(10,2),
    shipping_cost DECIMAL(10,2),
    tax DECIMAL(10,2),
    total DECIMAL(10,2),
    shipping_address JSONB,
    payment_intent_id VARCHAR(255),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Order Items
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES orders(id),
    product_id UUID REFERENCES products(id),
    quantity INT NOT NULL,
    price DECIMAL(10,2) NOT NULL
);

-- Cart
CREATE TABLE cart_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    product_id UUID REFERENCES products(id),
    quantity INT DEFAULT 1,
    UNIQUE(user_id, product_id)
);

-- Reviews
CREATE TABLE reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES products(id),
    user_id UUID REFERENCES users(id),
    rating INT CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);
```

### API Endpoints

```
Products:
GET    /api/products              - List products (search, filter)
POST   /api/products              - Create product (vendor)
GET    /api/products/{id}         - Get product
PUT    /api/products/{id}         - Update product
DELETE /api/products/{id}         - Delete product

Categories:
GET    /api/categories            - List categories
GET    /api/categories/{slug}     - Get category with products

Cart:
GET    /api/cart                  - Get cart
POST   /api/cart                  - Add to cart
PUT    /api/cart/{item_id}        - Update quantity
DELETE /api/cart/{item_id}        - Remove from cart

Orders:
POST   /api/orders               - Create order
GET    /api/orders               - List user orders
GET    /api/orders/{id}          - Get order
PATCH  /api/orders/{id}/status   - Update status (vendor)

Payments:
POST   /api/payments/intent      - Create payment intent
POST   /api/payments/confirm     - Confirm payment

Reviews:
GET    /api/products/{id}/reviews - List reviews
POST   /api/products/{id}/reviews - Create review

Vendors:
GET    /api/vendors               - List vendors
GET    /api/vendors/{id}          - Get vendor profile
GET    /api/vendors/{id}/products - Get vendor products
```

---

## Project 3: Chat Application

**Time:** 10h | **Difficulty:** Advanced

### Features

- Real-time messaging with WebSocket
- Direct messages
- Group chats
- Online presence
- Read receipts
- Typing indicators
- Message history
- File sharing
- Message search

### Database Design

```sql
-- Users
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    avatar_url TEXT,
    status VARCHAR(20) DEFAULT 'offline',
    last_seen TIMESTAMP DEFAULT NOW()
);

-- Conversations
CREATE TABLE conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type VARCHAR(20) DEFAULT 'direct',
    name VARCHAR(100),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Conversation Members
CREATE TABLE conversation_members (
    conversation_id UUID REFERENCES conversations(id),
    user_id UUID REFERENCES users(id),
    role VARCHAR(20) DEFAULT 'member',
    joined_at TIMESTAMP DEFAULT NOW(),
    PRIMARY KEY (conversation_id, user_id)
);

-- Messages
CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID REFERENCES conversations(id),
    user_id UUID REFERENCES users(id),
    content TEXT,
    type VARCHAR(20) DEFAULT 'text',
    file_url TEXT,
    reply_to UUID REFERENCES messages(id),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Message Read Status
CREATE TABLE message_reads (
    message_id UUID REFERENCES messages(id),
    user_id UUID REFERENCES users(id),
    read_at TIMESTAMP DEFAULT NOW(),
    PRIMARY KEY (message_id, user_id)
);
```

### WebSocket Events

```python
# Client -> Server
{
    "event": "message.send",
    "data": {
        "conversation_id": "uuid",
        "content": "Hello!",
        "type": "text"
    }
}

# Server -> Client
{
    "event": "message.new",
    "data": {
        "id": "uuid",
        "conversation_id": "uuid",
        "user_id": "uuid",
        "content": "Hello!",
        "created_at": "2024-01-01T00:00:00Z"
    }
}
```

### API Endpoints

```
Conversations:
GET    /api/conversations         - List conversations
POST   /api/conversations         - Create conversation
GET    /api/conversations/{id}    - Get conversation

Messages:
GET    /api/conversations/{id}/messages - Get messages
POST   /api/conversations/{id}/messages - Send message

WebSocket:
WS     /ws                        - WebSocket connection
```

---

## Project 4: AI SaaS Backend

**Time:** 12h | **Difficulty:** Expert

### Features

- Multi-tenant architecture
- AI model integration (OpenAI)
- Usage tracking and billing
- API key management
- Rate limiting per tier
- Webhook support
- Analytics dashboard
- Team management

### Database Design

```sql
-- Organizations (Tenants)
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    plan VARCHAR(20) DEFAULT 'free',
    stripe_customer_id VARCHAR(255),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Organization Members
CREATE TABLE org_members (
    org_id UUID REFERENCES organizations(id),
    user_id UUID REFERENCES users(id),
    role VARCHAR(20) DEFAULT 'member',
    PRIMARY KEY (org_id, user_id)
);

-- API Keys
CREATE TABLE api_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID REFERENCES organizations(id),
    key_hash VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(100),
    last_used TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Usage Tracking
CREATE TABLE usage_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID REFERENCES organizations(id),
    model VARCHAR(50),
    tokens_used INT,
    cost_cents INT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Subscriptions
CREATE TABLE subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID REFERENCES organizations(id),
    stripe_subscription_id VARCHAR(255),
    plan VARCHAR(20),
    status VARCHAR(20),
    current_period_end TIMESTAMP
);
```

### API Endpoints

```
Auth:
POST   /api/auth/register         - Register
POST   /api/auth/login            - Login

Organization:
GET    /api/org                   - Get organization
PUT    /api/org                   - Update organization
GET    /api/org/members           - List members
POST   /api/org/members           - Invite member

API Keys:
GET    /api/keys                  - List API keys
POST   /api/keys                  - Create API key
DELETE /api/keys/{id}             - Revoke API key

AI:
POST   /api/ai/chat              - Chat completion
POST   /api/ai/embeddings        - Generate embeddings
POST   /api/ai/completions       - Text completion

Usage:
GET    /api/usage                 - Get usage stats
GET    /api/usage/daily           - Daily breakdown

Billing:
GET    /api/billing               - Get billing info
POST   /api/billing/portal        - Create portal session

Webhooks:
POST   /api/webhooks              - Handle Stripe webhooks
```

---

## Project 5: GitHub Repository Analyzer

**Time:** 8h | **Difficulty:** Advanced

### Features

- GitHub OAuth integration
- Repository analysis
- Code metrics (lines, languages, complexity)
- Contributor statistics
- Commit history analysis
- Issue and PR tracking
- Scheduled analysis
- Export reports

### Database Design

```sql
-- Users
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    github_id VARCHAR(255) UNIQUE,
    username VARCHAR(100),
    access_token TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Repositories
CREATE TABLE repositories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    github_repo_id VARCHAR(255),
    name VARCHAR(200),
    full_name VARCHAR(500),
    description TEXT,
    language VARCHAR(50),
    stars INT DEFAULT 0,
    forks INT DEFAULT 0,
    last_analyzed TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Analysis Results
CREATE TABLE analyses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    repo_id UUID REFERENCES repositories(id),
    total_files INT,
    total_lines INT,
    languages JSONB,
    metrics JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Contributors
CREATE TABLE contributors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    repo_id UUID REFERENCES repositories(id),
    github_username VARCHAR(100),
    contributions INT,
    additions INT,
    deletions INT
);
```

### API Endpoints

```
Auth:
GET    /api/auth/github            - GitHub OAuth
GET    /api/auth/github/callback   - OAuth callback

Repositories:
GET    /api/repos                  - List analyzed repos
POST   /api/repos/analyze          - Start analysis
GET    /api/repos/{id}             - Get repo details
GET    /api/repos/{id}/analysis    - Get analysis results

Stats:
GET    /api/repos/{id}/contributors - Get contributors
GET    /api/repos/{id}/commits     - Get commit history
GET    /api/repos/{id}/issues      - Get issue stats

Reports:
GET    /api/repos/{id}/report      - Export report (PDF/JSON)
```

---

## Project 6: LMS Backend

**Time:** 12h | **Difficulty:** Expert

### Features

- Course creation and management
- Video streaming integration
- Quizzes and assessments
- Progress tracking
- Certificates
- Discussion forums
- Notifications
- Certificates generation

### Database Design

```sql
-- Instructors
CREATE TABLE instructors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    bio TEXT,
    expertise TEXT[],
    created_at TIMESTAMP DEFAULT NOW()
);

-- Courses
CREATE TABLE courses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    instructor_id UUID REFERENCES instructors(id),
    title VARCHAR(200) NOT NULL,
    description TEXT,
    price DECIMAL(10,2),
    thumbnail_url TEXT,
    status VARCHAR(20) DEFAULT 'draft',
    created_at TIMESTAMP DEFAULT NOW()
);

-- Sections
CREATE TABLE sections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id UUID REFERENCES courses(id),
    title VARCHAR(200),
    position INT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Lessons
CREATE TABLE lessons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    section_id UUID REFERENCES sections(id),
    title VARCHAR(200),
    type VARCHAR(20),
    content TEXT,
    video_url TEXT,
    duration INT,
    position INT
);

-- Enrollments
CREATE TABLE enrollments (
    user_id UUID REFERENCES users(id),
    course_id UUID REFERENCES courses(id),
    enrolled_at TIMESTAMP DEFAULT NOW(),
    completed_at TIMESTAMP,
    PRIMARY KEY (user_id, course_id)
);

-- Lesson Progress
CREATE TABLE lesson_progress (
    user_id UUID REFERENCES users(id),
    lesson_id UUID REFERENCES lessons(id),
    completed BOOLEAN DEFAULT false,
    completed_at TIMESTAMP,
    PRIMARY KEY (user_id, lesson_id)
);

-- Quizzes
CREATE TABLE quizzes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lesson_id UUID REFERENCES lessons(id),
    title VARCHAR(200),
    passing_score INT DEFAULT 70
);

-- Quiz Questions
CREATE TABLE quiz_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    quiz_id UUID REFERENCES quizzes(id),
    question TEXT,
    options JSONB,
    correct_answer VARCHAR(255)
);
```

---

## Project 7: Microservices E-Commerce

**Time:** 15h | **Difficulty:** Expert

### Features

- Service decomposition
- Inter-service communication (gRPC/REST)
- API Gateway
- Service discovery
- Circuit breaker
- Event-driven architecture
- Distributed tracing

### Service Breakdown

```
┌─────────────────────────────────────────────────────────┐
│                    API Gateway                          │
└──────────────────────┬──────────────────────────────────┘
                       │
    ┌──────────────────┼──────────────────┐
    │                  │                  │
┌───┴────┐      ┌──────┴──────┐    ┌─────┴─────┐
│ User   │      │  Product    │    │  Order    │
│ Service│      │  Service    │    │  Service  │
└───┬────┘      └──────┬──────┘    └─────┬─────┘
    │                  │                  │
    └──────────────────┼──────────────────┘
                       │
              ┌────────┴────────┐
              │  Message Queue  │
              │    (RabbitMQ)   │
              └─────────────────┘
```

### Services

1. **User Service:** Authentication, profiles
2. **Product Service:** Catalog, search
3. **Order Service:** Cart, checkout, orders
4. **Payment Service:** Payment processing
5. **Notification Service:** Email, push notifications

---

## Project 8: Video Meeting Backend

**Time:** 12h | **Difficulty:** Expert

### Features

- WebRTC signaling
- Room management
- Screen sharing
- Recording
- Chat during meeting
- Participant management
- Waiting room
- Meeting scheduling

### Architecture

```
┌─────────────────────────────────────────────────┐
│                Signaling Server                 │
│                 (WebSocket)                     │
└──────────────────────┬──────────────────────────┘
                       │
    ┌──────────────────┼──────────────────┐
    │                  │                  │
┌───┴────┐      ┌──────┴──────┐    ┌─────┴─────┐
│ Room   │      │  WebRTC     │    │ Recording │
│ Manager│      │  Peer       │    │ Service   │
└────────┘      │  Connection │    └───────────┘
                └─────────────┘
```

### API Endpoints

```
Rooms:
POST   /api/rooms                - Create room
GET    /api/rooms/{id}           - Get room info
DELETE /api/rooms/{id}           - End room

Participants:
POST   /api/rooms/{id}/join     - Join room
POST   /api/rooms/{id}/leave    - Leave room
GET    /api/rooms/{id}/participants - List participants

WebSocket:
WS     /ws/room/{id}            - Signaling server

Recording:
POST   /api/rooms/{id}/record   - Start recording
DELETE /api/rooms/{id}/record   - Stop recording
GET    /api/rooms/{id}/recordings - List recordings
```

---

## General Project Guidelines

### Folder Structure

```
project/
├── app/
│   ├── __init__.py
│   ├── main.py
│   ├── config.py
│   ├── models/
│   ├── schemas/
│   ├── api/
│   ├── services/
│   └── utils/
├── tests/
├── alembic/
├── docker-compose.yml
├── Dockerfile
├── pyproject.toml
├── .env.example
└── README.md
```

### Technology Stack

- **Framework:** FastAPI
- **Database:** PostgreSQL + SQLAlchemy
- **Cache:** Redis
- **Task Queue:** Celery
- **Auth:** JWT + OAuth
- **Testing:** Pytest
- **Deployment:** Docker + Nginx

---

[Next → Interview Preparation](../interview-preparation/README.md)
