# Alembic Migrations

> Manage database schema changes with SQLAlchemy's migration tool.

**Level:** Intermediate | **Time:** 2h | **Prerequisites:** SQLAlchemy ORM

[Back to Index](../README.md) | [Previous: SQLAlchemy ORM](./02-sqlalchemy-orm.md) | [Next: MongoDB with Motor](./04-mongodb-motor.md)

---

## Prerequisites

Before diving into Alembic migrations, you should:

- Have a working knowledge of SQLAlchemy models
- Understand database schema concepts
- Be comfortable with command-line tools

## Learning Outcomes

By the end of this module, you will be able to:

- Set up and configure Alembic for database migrations
- Create and apply migrations both automatically and manually
- Roll back migrations safely
- Implement data migrations
- Follow best practices for production environments

---

## What is Alembic?

Alembic is SQLAlchemy's migration tool. It tracks database schema changes over time, allowing you to:

- Version control your database schema
- Apply incremental changes to your database
- Roll back changes if needed
- Generate migrations automatically from model changes

---

## Setup

```bash
pip install alembic

# Initialize Alembic
alembic init alembic
```

This creates:

```
alembic/
├── versions/          # Migration files
├── env.py            # Configuration environment
└── script.py.mako    # Migration template
alembic.ini           # Configuration file
```

---

## Configuration

### alembic.ini

```ini
[alembic]
script_location = alembic
sqlalchemy.url = postgresql://user:password@localhost:5432/myapp
```

### env.py

```python
from logging.config import fileConfig
from sqlalchemy import engine_from_config, pool
from alembic import context

# Import your models
from app.models import Base

config = context.config
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

target_metadata = Base.metadata

def run_migrations_offline():
    url = config.get_main_option("sqlalchemy.url")
    context.configure(url=url, target_metadata=target_metadata, literal_binds=True)
    with context.begin_transaction():
        context.run_migrations()

def run_migrations_online():
    connectable = engine_from_config(
        config.get_section(config.config_ini_section),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )
    with connectable.connect() as connection:
        context.configure(connection=connection, target_metadata=target_metadata)
        with context.begin_transaction():
            context.run_migrations()

if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
```

### Using Environment Variables

For production, use environment variables instead of hardcoding URLs:

```python
# env.py
import os
from alembic import context

def run_migrations_online():
    database_url = os.getenv("DATABASE_URL")
    connectable = create_engine(database_url)
    # ... rest of the configuration
```

---

## Creating Migrations

### Auto-generate from Model Changes

```bash
# Auto-generate migration from model changes
alembic revision --autogenerate -m "add users table"
```

Alembic compares your models to the current database state and generates a migration automatically.

### Create Empty Migration (Manual)

```bash
# Create empty migration (manual)
alembic revision -m "add custom index"
```

---

## Writing Migrations

```python
"""add users table

Revision ID: abc123
"""
from alembic import op
import sqlalchemy as sa

# revision identifiers
revision = 'abc123'
down_revision = 'def456'
branch_labels = None
depends_on = None

def upgrade():
    # Create table
    op.create_table(
        'users',
        sa.Column('id', sa.Integer, primary_key=True),
        sa.Column('username', sa.String(50), unique=True, nullable=False),
        sa.Column('email', sa.String(255), unique=True, nullable=False),
        sa.Column('is_active', sa.Boolean, default=True),
        sa.Column('created_at', sa.DateTime, server_default=sa.func.now()),
    )

    # Create index
    op.create_index('ix_users_email', 'users', ['email'])

def downgrade():
    # Undo in reverse order
    op.drop_index('ix_users_email')
    op.drop_table('users')
```

---

## Common Migration Operations

### Table Operations

```python
def upgrade():
    # Create table
    op.create_table(
        'posts',
        sa.Column('id', sa.Integer, primary_key=True),
        sa.Column('title', sa.String(255), nullable=False),
        sa.Column('user_id', sa.Integer, sa.ForeignKey('users.id')),
    )

    # Rename table
    op.rename_table('posts', 'articles')

    # Drop table
    op.drop_table('articles')

def downgrade():
    op.drop_table('posts')
```

### Column Operations

```python
def upgrade():
    # Add column
    op.add_column('users', sa.Column('phone', sa.String(20)))

    # Rename column
    op.alter_column('users', 'phone', new_column_name='phone_number')

    # Change column type
    op.alter_column('users', 'phone_number', type_=sa.String(50))

    # Drop column
    op.drop_column('users', 'phone_number')

    # Add NOT NULL constraint
    op.alter_column('users', 'email', nullable=False)

    # Add default value
    op.alter_column('users', 'is_active', server_default='true')

def downgrade():
    op.drop_column('users', 'phone')
```

### Index Operations

```python
def upgrade():
    # Create index
    op.create_index('ix_users_email', 'users', ['email'])

    # Create composite index
    op.create_index('ix_posts_author_status', 'posts', ['author_id', 'status'])

    # Create unique index
    op.create_index('ix_users_username', 'users', ['username'], unique=True)

    # Drop index
    op.drop_index('ix_users_email')

def downgrade():
    op.drop_index('ix_posts_author_status')
    op.drop_index('ix_users_username')
```

### Foreign Key Operations

```python
def upgrade():
    # Add foreign key
    op.create_foreign_key(
        'fk_posts_user',
        'posts', 'users',
        ['user_id'], ['id'],
        ondelete='CASCADE'
    )

    # Drop foreign key
    op.drop_constraint('fk_posts_user', 'posts')

def downgrade():
    op.drop_constraint('fk_posts_user', 'posts')
```

---

## Applying and Rolling Back

```bash
# Apply all pending migrations
alembic upgrade head

# Apply one migration
alembic upgrade +1

# Rollback one migration
alembic downgrade -1

# Rollback to specific version
alembic downgrade abc123

# Rollback everything
alembic downgrade base

# Check current version
alembic current

# View migration history
alembic history

# Check what will be migrated
alembic check
```

---

## Data Migrations

Data migrations allow you to transform data along with schema changes.

```python
"""seed default roles

Revision ID: data001
"""
from alembic import op
import sqlalchemy as sa

def upgrade():
    roles_table = sa.table('roles',
        sa.column('id', sa.Integer),
        sa.column('name', sa.String),
    )
    op.bulk_insert(roles_table, [
        {'id': 1, 'name': 'admin'},
        {'id': 2, 'name': 'moderator'},
        {'id': 3, 'name': 'user'},
    ])

def downgrade():
    op.execute("DELETE FROM roles WHERE id IN (1, 2, 3)")
```

### Complex Data Migration Example

```python
"""migrate user emails to lowercase

Revision ID: data002
"""
from alembic import op
import sqlalchemy as sa

def upgrade():
    # Transform existing data
    op.execute(
        "UPDATE users SET email = LOWER(email)"
    )

    # Add constraint after cleaning data
    op.alter_column('users', 'email', nullable=False)

def downgrade():
    pass  # No reverse for this transformation
```

---

## Branching and Merging

Alembic supports branching for team workflows:

```bash
# Create branch
alembic revision -m "feature A" --branch-label feature-a

# Merge branches
alembic merge --branch-label feature-a feature-b -m "merge features"
```

---

## Alembic Best Practices

```
1. ALWAYS review auto-generated migrations before applying
2. Test migrations on a copy of production data
3. Write reversible migrations (both upgrade and downgrade)
4. Use descriptive commit messages
5. Don't mix schema changes and data migrations in one file
6. Version control your alembic/ directory
7. Use environment variables for database URLs
8. Run `alembic check` before `alembic upgrade`
```

### Production Checklist

- [ ] Back up database before applying migrations
- [ ] Test migrations on staging environment
- [ ] Review auto-generated SQL for destructive operations
- [ ] Plan rollback strategy
- [ ] Schedule migrations during low-traffic periods
- [ ] Monitor application after migration

---

## Exercises

### Exercise 1: Create Migrations

```bash
# 1. Create a new migration to add a "phone" column to users
# 2. Create a migration to add a composite index on posts
# 3. Create a data migration to populate a new "slug" column from titles
```

### Exercise 2: Production Migration

```python
# Design a migration strategy for:
# 1. Renaming a column without downtime
# 2. Adding a NOT NULL column to a large table
# 3. Splitting a table into two related tables
```

---

## Interview Questions

1. **What is the difference between `alembic revision` and `alembic revision --autogenerate`?**
   - `revision`: creates an empty migration file
   - `autogenerate`: compares models to database and generates changes

2. **How do you handle destructive migrations in production?**
   - Back up data first
   - Test on staging
   - Use additive migrations when possible
   - Plan rollback strategy

3. **What is a data migration?**
   - Migrations that transform existing data
   - Used when schema changes require data updates
   - Should be tested thoroughly

4. **How do you migrate a large table without downtime?**
   - Use additive migrations (add new column, backfill, switch reads)
   - Avoid dropping columns until backfill is complete
   - Consider using temporary tables

---

## Quick Reference Commands

```bash
# Setup
alembic init alembic

# Create migrations
alembic revision --autogenerate -m "description"
alembic revision -m "description"

# Apply/rollback
alembic upgrade head
alembic upgrade +1
alembic downgrade -1
alembic downgrade base

# Info
alembic current
alembic history
alembic check

# Merge
alembic merge branch1 branch2 -m "merge"
```

---

[Back to Index](../README.md) | [Previous: SQLAlchemy ORM](./02-sqlalchemy-orm.md) | [Next: MongoDB with Motor](./04-mongodb-motor.md)
