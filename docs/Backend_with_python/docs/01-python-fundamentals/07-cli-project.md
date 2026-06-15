# Mini-Project: CLI Task Manager

> Apply your Python fundamentals to build a real application

**Level:** Beginner | **Time:** 3h

[Back to Index](../README.md) | [Previous: File Handling](./06-file-handling-errors.md)

---

## 1. Project Overview

### What We're Building

A command-line task manager that lets you add, view, complete, delete, and search tasks from your terminal. Tasks persist to a JSON file so they survive between sessions.

### Features

- Add tasks with title, description, and priority
- List all tasks or filter by status/priority
- Complete and delete tasks
- Search tasks by keyword
- View task statistics
- Color-coded terminal output
- JSON file persistence

### Prerequisites

- Python 3.6+
- Understanding of: classes, file I/O, error handling, modules

---

## 2. Task Model

```python
import json
from datetime import datetime
from typing import Optional


class Task:
    def __init__(
        self,
        title: str,
        description: str = "",
        priority: str = "medium",
        due_date: Optional[str] = None,
        completed: bool = False,
        created_at: Optional[str] = None,
        id: Optional[int] = None,
    ):
        self.id = id
        self.title = title
        self.description = description
        self.priority = priority.lower()
        self.completed = completed
        self.created_at = created_at or datetime.now().isoformat()
        self.due_date = due_date

        if self.priority not in ("low", "medium", "high"):
            raise ValueError("Priority must be low, medium, or high")

    def complete(self) -> None:
        self.completed = True

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "priority": self.priority,
            "completed": self.completed,
            "created_at": self.created_at,
            "due_date": self.due_date,
        }

    @classmethod
    def from_dict(cls, data: dict) -> "Task":
        return cls(
            id=data["id"],
            title=data["title"],
            description=data.get("description", ""),
            priority=data.get("priority", "medium"),
            completed=data.get("completed", False),
            created_at=data.get("created_at"),
            due_date=data.get("due_date"),
        )

    def __repr__(self) -> str:
        status = "✓" if self.completed else "○"
        return f"[{status}] #{self.id} {self.title} ({self.priority})"
```

---

## 3. TaskManager Class

```python
import os


class TaskManager:
    def __init__(self, filepath: str = "tasks.json"):
        self.filepath = filepath
        self.tasks: list[Task] = []
        self._next_id: int = 1
        self.load_from_file()

    def _generate_id(self) -> int:
        current_id = self._next_id
        self._next_id += 1
        return current_id

    def add_task(self, title: str, description: str = "", priority: str = "medium", due_date: Optional[str] = None) -> Task:
        if not title.strip():
            raise ValueError("Title cannot be empty")

        task = Task(
            id=self._generate_id(),
            title=title.strip(),
            description=description.strip(),
            priority=priority,
            due_date=due_date,
        )
        self.tasks.append(task)
        self.save_to_file()
        return task

    def list_tasks(self, show_completed: bool = True) -> list[Task]:
        if show_completed:
            return self.tasks
        return [t for t in self.tasks if not t.completed]

    def get_task(self, task_id: int) -> Task:
        for task in self.tasks:
            if task.id == task_id:
                return task
        raise ValueError(f"Task #{task_id} not found")

    def complete_task(self, task_id: int) -> Task:
        task = self.get_task(task_id)
        task.complete()
        self.save_to_file()
        return task

    def delete_task(self, task_id: int) -> Task:
        task = self.get_task(task_id)
        self.tasks.remove(task)
        self.save_to_file()
        return task

    def search_tasks(self, query: str) -> list[Task]:
        query_lower = query.lower()
        return [
            t for t in self.tasks
            if query_lower in t.title.lower()
            or query_lower in t.description.lower()
        ]

    def filter_by_priority(self, priority: str) -> list[Task]:
        return [t for t in self.tasks if t.priority == priority.lower()]

    def get_stats(self) -> dict:
        total = len(self.tasks)
        completed = sum(1 for t in self.tasks if t.completed)
        pending = total - completed
        by_priority = {
            "high": sum(1 for t in self.tasks if t.priority == "high"),
            "medium": sum(1 for t in self.tasks if t.priority == "medium"),
            "low": sum(1 for t in self.tasks if t.priority == "low"),
        }
        return {
            "total": total,
            "completed": completed,
            "pending": pending,
            "by_priority": by_priority,
        }

    def save_to_file(self) -> None:
        data = [task.to_dict() for task in self.tasks]
        with open(self.filepath, "w") as f:
            json.dump(data, f, indent=2)

    def load_from_file(self) -> None:
        if not os.path.exists(self.filepath):
            self.tasks = []
            return

        try:
            with open(self.filepath, "r") as f:
                data = json.load(f)
            self.tasks = [Task.from_dict(item) for item in data]
            if self.tasks:
                self._next_id = max(t.id for t in self.tasks) + 1
        except (json.JSONDecodeError, KeyError, TypeError):
            self.tasks = []
```

---

## 4. CLI Interface

```python
import sys


class Colors:
    HEADER = "\033[95m"
    BLUE = "\033[94m"
    CYAN = "\033[96m"
    GREEN = "\033[92m"
    YELLOW = "\033[93m"
    RED = "\033[91m"
    BOLD = "\033[1m"
    END = "\033[0m"


def colorize(text: str, color: str) -> str:
    return f"{color}{text}{Colors.END}"


def print_task(task: Task) -> None:
    status = colorize("✓", Colors.GREEN) if task.completed else colorize("○", Colors.YELLOW)
    priority_colors = {"high": Colors.RED, "medium": Colors.YELLOW, "low": Colors.CYAN}
    priority_color = priority_colors.get(task.priority, Colors.END)

    print(f"  {status} {colorize(f'#{task.id}', Colors.BLUE)} {task.title}")
    print(f"      Priority: {priority_color}{task.priority.upper()}{Colors.END}", end="")
    if task.due_date:
        print(f" | Due: {task.due_date}", end="")
    print()
    if task.description:
        print(f"      {colorize(task.description, Colors.CYAN)}")


def print_header(title: str) -> None:
    print(f"\n{colorize('=' * 50, Colors.BLUE)}")
    print(f"{colorize(title, Colors.BOLD)}")
    print(f"{colorize('=' * 50, Colors.BLUE)}\n")


def print_error(message: str) -> None:
    print(f"{colorize(f'Error: {message}', Colors.RED)}")


def print_success(message: str) -> None:
    print(f"{colorize(f'✓ {message}', Colors.GREEN)}")
```

---

## 5. Complete Working Code

Save this as `task_manager.py` and run it directly.

```python
#!/usr/bin/env python3
"""
CLI Task Manager - A complete command-line task management application.
"""

import argparse
import json
import os
import sys
from datetime import datetime
from typing import Optional


# =============================================================================
# ANSI Colors
# =============================================================================

class Colors:
    HEADER = "\033[95m"
    BLUE = "\033[94m"
    CYAN = "\033[96m"
    GREEN = "\033[92m"
    YELLOW = "\033[93m"
    RED = "\033[91m"
    BOLD = "\033[1m"
    END = "\033[0m"


def colorize(text: str, color: str) -> str:
    """Wrap text in ANSI color codes."""
    return f"{color}{text}{Colors.END}"


# =============================================================================
# Task Model
# =============================================================================

class Task:
    """Represents a single task."""

    def __init__(
        self,
        title: str,
        description: str = "",
        priority: str = "medium",
        due_date: Optional[str] = None,
        completed: bool = False,
        created_at: Optional[str] = None,
        id: Optional[int] = None,
    ):
        self.id = id
        self.title = title
        self.description = description
        self.priority = priority.lower()
        self.completed = completed
        self.created_at = created_at or datetime.now().isoformat()
        self.due_date = due_date

        if self.priority not in ("low", "medium", "high"):
            raise ValueError("Priority must be low, medium, or high")

    def complete(self) -> None:
        """Mark the task as completed."""
        self.completed = True

    def to_dict(self) -> dict:
        """Convert task to dictionary for serialization."""
        return {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "priority": self.priority,
            "completed": self.completed,
            "created_at": self.created_at,
            "due_date": self.due_date,
        }

    @classmethod
    def from_dict(cls, data: dict) -> "Task":
        """Create a Task from a dictionary."""
        return cls(
            id=data["id"],
            title=data["title"],
            description=data.get("description", ""),
            priority=data.get("priority", "medium"),
            completed=data.get("completed", False),
            created_at=data.get("created_at"),
            due_date=data.get("due_date"),
        )

    def __repr__(self) -> str:
        status = "✓" if self.completed else "○"
        return f"[{status}] #{self.id} {self.title} ({self.priority})"


# =============================================================================
# Task Manager
# =============================================================================

class TaskManager:
    """Manages a collection of tasks with file persistence."""

    def __init__(self, filepath: str = "tasks.json"):
        self.filepath = filepath
        self.tasks: list[Task] = []
        self._next_id: int = 1
        self.load_from_file()

    def _generate_id(self) -> int:
        """Generate the next available task ID."""
        current_id = self._next_id
        self._next_id += 1
        return current_id

    def add_task(self, title: str, description: str = "", priority: str = "medium", due_date: Optional[str] = None) -> Task:
        """Add a new task and save to file."""
        if not title.strip():
            raise ValueError("Title cannot be empty")

        task = Task(
            id=self._generate_id(),
            title=title.strip(),
            description=description.strip(),
            priority=priority,
            due_date=due_date,
        )
        self.tasks.append(task)
        self.save_to_file()
        return task

    def list_tasks(self, show_completed: bool = True) -> list[Task]:
        """Return tasks, optionally filtering out completed ones."""
        if show_completed:
            return self.tasks
        return [t for t in self.tasks if not t.completed]

    def get_task(self, task_id: int) -> Task:
        """Get a task by ID or raise an error."""
        for task in self.tasks:
            if task.id == task_id:
                return task
        raise ValueError(f"Task #{task_id} not found")

    def complete_task(self, task_id: int) -> Task:
        """Mark a task as completed and save."""
        task = self.get_task(task_id)
        task.complete()
        self.save_to_file()
        return task

    def delete_task(self, task_id: int) -> Task:
        """Delete a task by ID and save."""
        task = self.get_task(task_id)
        self.tasks.remove(task)
        self.save_to_file()
        return task

    def search_tasks(self, query: str) -> list[Task]:
        """Search tasks by title or description."""
        query_lower = query.lower()
        return [
            t for t in self.tasks
            if query_lower in t.title.lower()
            or query_lower in t.description.lower()
        ]

    def filter_by_priority(self, priority: str) -> list[Task]:
        """Filter tasks by priority level."""
        return [t for t in self.tasks if t.priority == priority.lower()]

    def get_stats(self) -> dict:
        """Get summary statistics of all tasks."""
        total = len(self.tasks)
        completed = sum(1 for t in self.tasks if t.completed)
        pending = total - completed
        by_priority = {
            "high": sum(1 for t in self.tasks if t.priority == "high"),
            "medium": sum(1 for t in self.tasks if t.priority == "medium"),
            "low": sum(1 for t in self.tasks if t.priority == "low"),
        }
        return {
            "total": total,
            "completed": completed,
            "pending": pending,
            "by_priority": by_priority,
        }

    def save_to_file(self) -> None:
        """Save all tasks to JSON file."""
        data = [task.to_dict() for task in self.tasks]
        with open(self.filepath, "w") as f:
            json.dump(data, f, indent=2)

    def load_from_file(self) -> None:
        """Load tasks from JSON file if it exists."""
        if not os.path.exists(self.filepath):
            self.tasks = []
            return

        try:
            with open(self.filepath, "r") as f:
                data = json.load(f)
            self.tasks = [Task.from_dict(item) for item in data]
            if self.tasks:
                self._next_id = max(t.id for t in self.tasks) + 1
        except (json.JSONDecodeError, KeyError, TypeError):
            self.tasks = []


# =============================================================================
# Display Helpers
# =============================================================================

def print_task(task: Task) -> None:
    """Print a formatted task to the terminal."""
    status = colorize("✓", Colors.GREEN) if task.completed else colorize("○", Colors.YELLOW)
    priority_colors = {"high": Colors.RED, "medium": Colors.YELLOW, "low": Colors.CYAN}
    priority_color = priority_colors.get(task.priority, Colors.END)

    print(f"  {status} {colorize(f'#{task.id}', Colors.BLUE)} {task.title}")
    print(f"      Priority: {priority_color}{task.priority.upper()}{Colors.END}", end="")
    if task.due_date:
        print(f" | Due: {task.due_date}", end="")
    print()
    if task.description:
        print(f"      {colorize(task.description, Colors.CYAN)}")


def print_header(title: str) -> None:
    """Print a section header."""
    print(f"\n{colorize('=' * 50, Colors.BLUE)}")
    print(f"{colorize(title, Colors.BOLD)}")
    print(f"{colorize('=' * 50, Colors.BLUE)}\n")


def print_error(message: str) -> None:
    """Print an error message in red."""
    print(f"{colorize(f'Error: {message}', Colors.RED)}")


def print_success(message: str) -> None:
    """Print a success message in green."""
    print(f"{colorize(f'✓ {message}', Colors.GREEN)}")


# =============================================================================
# CLI Commands
# =============================================================================

def cmd_add(manager: TaskManager, args: argparse.Namespace) -> None:
    """Handle the 'add' command."""
    try:
        task = manager.add_task(
            title=args.title,
            description=args.description or "",
            priority=args.priority or "medium",
            due_date=args.due_date,
        )
        print_success(f"Task #{task.id} created: {task.title}")
    except ValueError as e:
        print_error(str(e))


def cmd_list(manager: TaskManager, args: argparse.Namespace) -> None:
    """Handle the 'list' command."""
    tasks = manager.list_tasks(show_completed=args.all)
    if args.priority:
        tasks = [t for t in tasks if t.priority == args.priority.lower()]

    print_header("All Tasks" if args.all else "Pending Tasks")

    if not tasks:
        print(f"  {colorize('No tasks found.', Colors.CYAN)}")
        return

    for task in tasks:
        print_task(task)
    print()


def cmd_complete(manager: TaskManager, args: argparse.Namespace) -> None:
    """Handle the 'complete' command."""
    try:
        task = manager.complete_task(args.id)
        print_success(f"Task #{task.id} completed: {task.title}")
    except ValueError as e:
        print_error(str(e))


def cmd_delete(manager: TaskManager, args: argparse.Namespace) -> None:
    """Handle the 'delete' command."""
    try:
        task = manager.delete_task(args.id)
        print_success(f"Task #{task.id} deleted: {task.title}")
    except ValueError as e:
        print_error(str(e))


def cmd_search(manager: TaskManager, args: argparse.Namespace) -> None:
    """Handle the 'search' command."""
    tasks = manager.search_tasks(args.query)

    print_header(f"Search Results for '{args.query}'")

    if not tasks:
        print(f"  {colorize('No matching tasks found.', Colors.CYAN)}")
        return

    for task in tasks:
        print_task(task)
    print()


def cmd_stats(manager: TaskManager, args: argparse.Namespace) -> None:
    """Handle the 'stats' command."""
    stats = manager.get_stats()

    print_header("Task Statistics")
    print(f"  Total tasks:    {colorize(str(stats['total']), Colors.BOLD)}")
    print(f"  Completed:      {colorize(str(stats['completed']), Colors.GREEN)}")
    print(f"  Pending:        {colorize(str(stats['pending']), Colors.YELLOW)}")
    print()
    print(f"  {colorize('By Priority:', Colors.BOLD)}")
    print(f"    High:         {colorize(str(stats['by_priority']['high']), Colors.RED)}")
    print(f"    Medium:       {colorize(str(stats['by_priority']['medium']), Colors.YELLOW)}")
    print(f"    Low:          {colorize(str(stats['by_priority']['low']), Colors.CYAN)}")
    print()


# =============================================================================
# Argument Parser
# =============================================================================

def build_parser() -> argparse.ArgumentParser:
    """Build the argument parser with all subcommands."""
    parser = argparse.ArgumentParser(
        prog="taskmanager",
        description=colorize("CLI Task Manager", Colors.BOLD),
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    subparsers = parser.add_subparsers(dest="command", help="Available commands")

    # add
    add_parser = subparsers.add_parser("add", help="Add a new task")
    add_parser.add_argument("title", help="Task title")
    add_parser.add_argument("-d", "--description", help="Task description")
    add_parser.add_argument("-p", "--priority", choices=["low", "medium", "high"], default="medium", help="Priority level")
    add_parser.add_argument("--due-date", help="Due date (YYYY-MM-DD)")

    # list
    list_parser = subparsers.add_parser("list", help="List tasks")
    list_parser.add_argument("-a", "--all", action="store_true", help="Show completed tasks too")
    list_parser.add_argument("-p", "--priority", choices=["low", "medium", "high"], help="Filter by priority")

    # complete
    complete_parser = subparsers.add_parser("complete", help="Complete a task")
    complete_parser.add_argument("id", type=int, help="Task ID")

    # delete
    delete_parser = subparsers.add_parser("delete", help="Delete a task")
    delete_parser.add_argument("id", type=int, help="Task ID")

    # search
    search_parser = subparsers.add_parser("search", help="Search tasks")
    search_parser.add_argument("query", help="Search query")

    # stats
    subparsers.add_parser("stats", help="Show task statistics")

    return parser


# =============================================================================
# Main Entry Point
# =============================================================================

def main() -> None:
    """Run the CLI task manager."""
    parser = build_parser()
    args = parser.parse_args()

    manager = TaskManager()

    if args.command is None:
        parser.print_help()
        sys.exit(0)

    commands = {
        "add": cmd_add,
        "list": cmd_list,
        "complete": cmd_complete,
        "delete": cmd_delete,
        "search": cmd_search,
        "stats": cmd_stats,
    }

    cmd_func = commands.get(args.command)
    if cmd_func:
        cmd_func(manager, args)
    else:
        parser.print_help()


if __name__ == "__main__":
    main()
```

---

## 6. Running Instructions

### Setup

```bash
# Save the code above as task_manager.py, then:
chmod +x task_manager.py

# Or run directly:
python task_manager.py
```

### Example Commands

```bash
# Add tasks
python task_manager.py add "Buy groceries" -d "Milk, eggs, bread" -p high
python task_manager.py add "Read Python book" -d "Chapter 5-7" -p medium
python task_manager.py add "Clean garage" -p low

# List pending tasks
python task_manager.py list

# List all tasks including completed
python task_manager.py list --all

# Complete a task
python task_manager.py complete 1

# Search tasks
python task_manager.py search "python"

# Filter by priority
python task_manager.py list --priority high

# View statistics
python task_manager.py stats

# Delete a task
python task_manager.py delete 3
```

### Example Output

```
==================================================
All Tasks
==================================================

  ✓ #1 Buy groceries
      Priority: HIGH
      Milk, eggs, bread
  ○ #2 Read Python book
      Priority: MEDIUM
      Chapter 5-7
  ○ #4 Clean garage
      Priority: LOW
```

---

## 7. Exercises to Extend

### Exercise 1: Due Date Tracking

Add a command to show overdue tasks and tasks due this week:

```python
# Add to TaskManager class
def get_overdue_tasks(self) -> list[Task]:
    today = datetime.now().date().isoformat()
    return [
        t for t in self.tasks
        if t.due_date and t.due_date < today and not t.completed
    ]

def get_due_soon(self, days: int = 7) -> list[Task]:
    from datetime import timedelta
    cutoff = (datetime.now() + timedelta(days=days)).date().isoformat()
    today = datetime.now().date().isoformat()
    return [
        t for t in self.tasks
        if t.due_date and today <= t.due_date <= cutoff and not t.completed
    ]
```

### Exercise 2: Categories/Tags

Add a `tags` field to Task and filter by tag:

```python
# Update Task.__init__ to accept tags: list[str] = None
# Update to_dict and from_dict to handle tags
# Add to TaskManager:
def filter_by_tag(self, tag: str) -> list[Task]:
    return [t for t in self.tasks if tag in t.tags]
```

### Exercise 3: Export to CSV

```python
import csv

def export_to_csv(self, filename: str = "tasks.csv") -> None:
    with open(filename, "w", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=["id", "title", "description", "priority", "completed", "created_at", "due_date"])
        writer.writeheader()
        for task in self.tasks:
            writer.writerow(task.to_dict())
```

### Exercise 4: Sort Tasks

```python
def sort_tasks(self, key: str = "created_at", reverse: bool = False) -> list[Task]:
    valid_keys = {"title", "priority", "created_at", "due_date"}
    if key not in valid_keys:
        raise ValueError(f"Sort key must be one of: {valid_keys}")
    priority_order = {"high": 0, "medium": 1, "low": 2}
    if key == "priority":
        return sorted(self.tasks, key=lambda t: priority_order[t.priority], reverse=reverse)
    return sorted(self.tasks, key=lambda t: getattr(t, key) or "", reverse=reverse)
```

---

## Next Steps

You've completed Python Fundamentals! Continue to:

[Object-Oriented Programming](../02-oop/01-classes-objects.md)

[Back to Index](../README.md)
