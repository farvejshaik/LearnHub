# Social Network Graph Project

> Build a social network using graph algorithms — friend suggestions, shortest connections, and influence analysis.

## Project Overview

This project implements a social network that can:
- Model friendships as an undirected graph
- Find shortest paths between users (degrees of separation)
- Suggest friends based on mutual connections
- Detect communities within the network
- Calculate influence metrics (PageRank-style)
- Find cliques and groups

## Features

```
Core Features:
├── Add/remove users and friendships
├── Find shortest path between users (BFS)
├── Suggest friends (friends-of-friends)
├── Mutual friend count
├── Degrees of separation
├── Display network statistics
└── Find all connected components

Advanced Features:
├── Community detection (connected components)
├── Influence scoring (iterative PageRank)
├── Friend recommendation engine
├── Find shortest path with constraint
├── Network density calculation
└── Clustering coefficient
```

## Graph Representation

```python
from __future__ import annotations

from collections import defaultdict, deque
from dataclasses import dataclass, field
import random


@dataclass
class User:
    """Represents a user in the social network."""

    user_id: str
    name: str
    friends: set[str] = field(default_factory=set)
    join_date: str = ""

    def add_friend(self, friend_id: str) -> None:
        self.friends.add(friend_id)

    def remove_friend(self, friend_id: str) -> None:
        self.friends.discard(friend_id)

    def friend_count(self) -> int:
        return len(self.friends)


class SocialNetwork:
    """
    Graph-based social network implementation.

    Uses adjacency list representation for efficient friend queries.
    """

    def __init__(self) -> None:
        self.users: dict[str, User] = {}

    def add_user(self, user_id: str, name: str, join_date: str = "") -> None:
        if user_id not in self.users:
            self.users[user_id] = User(
                user_id=user_id, name=name, join_date=join_date
            )

    def add_friendship(self, user1_id: str, user2_id: str) -> None:
        if user1_id not in self.users or user2_id not in self.users:
            raise ValueError("Both users must exist in the network.")

        self.users[user1_id].add_friend(user2_id)
        self.users[user2_id].add_friend(user1_id)

    def remove_friendship(self, user1_id: str, user2_id: str) -> None:
        if user1_id in self.users:
            self.users[user1_id].remove_friend(user2_id)
        if user2_id in self.users:
            self.users[user2_id].remove_friend(user1_id)

    def get_friends(self, user_id: str) -> list[str]:
        if user_id not in self.users:
            return []
        return list(self.users[user_id].friends)

    def get_mutual_friends(self, user1_id: str, user2_id: str) -> list[str]:
        if user1_id not in self.users or user2_id not in self.users:
            return []
        return list(
            self.users[user1_id].friends & self.users[user2_id].friends
        )

    def user_count(self) -> int:
        return len(self.users)

    def friendship_count(self) -> int:
        return sum(u.friend_count() for u in self.users.values()) // 2
```

## BFS — Degrees of Separation

```python
class BFS:
    """Breadth-first search for shortest path in unweighted graphs."""

    @staticmethod
    def shortest_path(
        network: SocialNetwork, start: str, end: str
    ) -> list[str] | None:
        if start not in network.users or end not in network.users:
            return None

        if start == end:
            return [start]

        visited: set[str] = {start}
        queue: deque[list[str]] = deque([[start]])

        while queue:
            path = queue.popleft()
            current = path[-1]

            for friend in network.get_friends(current):
                if friend == end:
                    return path + [friend]
                if friend not in visited:
                    visited.add(friend)
                    queue.append(path + [friend])

        return None

    @staticmethod
    def degrees_of_separation(
        network: SocialNetwork, start: str, end: str
    ) -> int:
        path = BFS.shortest_path(network, start, end)
        return len(path) - 1 if path else -1

    @staticmethod
    def all_shortest_paths(
        network: SocialNetwork, start: str
    ) -> dict[str, list[str] | None]:
        if start not in network.users:
            return {}

        paths: dict[str, list[str] | None] = {start: [start]}
        visited: set[str] = {start}
        queue: deque[list[str]] = deque([[start]])

        while queue:
            path = queue.popleft()
            current = path[-1]

            for friend in network.get_friends(current):
                if friend not in visited:
                    visited.add(friend)
                    new_path = path + [friend]
                    paths[friend] = new_path
                    queue.append(new_path)

        return paths

    @staticmethod
    def users_within_degrees(
        network: SocialNetwork, start: str, max_degrees: int
    ) -> dict[str, int]:
        """Find all users within N degrees of separation."""
        if start not in network.users:
            return {}

        distances: dict[str, int] = {start: 0}
        queue: deque[str] = deque([start])

        while queue:
            current = queue.popleft()
            current_dist = distances[current]

            if current_dist >= max_degrees:
                continue

            for friend in network.get_friends(current):
                if friend not in distances:
                    distances[friend] = current_dist + 1
                    queue.append(friend)

        return distances
```

## Friend Recommendation Engine

```python
class FriendRecommender:
    """
    Recommends friends based on mutual connections.

    Uses the principle: "Friends of friends are likely friends."
    """

    def __init__(self, network: SocialNetwork) -> None:
        self.network = network

    def suggest_friends(
        self, user_id: str, max_suggestions: int = 10
    ) -> list[tuple[str, float]]:
        if user_id not in self.network.users:
            return []

        user = self.network.users[user_id]
        candidates: dict[str, float] = defaultdict(float)

        # Score based on mutual friends
        for friend_id in user.friends:
            for friend_of_friend in self.network.get_friends(friend_id):
                if friend_of_friend != user_id and friend_of_friend not in user.friends:
                    candidates[friend_of_friend] += 1.0

        # Boost score for users with more friends (popularity)
        for candidate_id in candidates:
            candidate = self.network.users.get(candidate_id)
            if candidate:
                # Normalize by total connections
                candidates[candidate_id] *= 1.0 / (
                    1.0 + candidate.friend_count() * 0.1
                )

        # Sort by score
        sorted_candidates = sorted(
            candidates.items(), key=lambda x: x[1], reverse=True
        )

        return sorted_candidates[:max_suggestions]

    def suggest_by_interest(
        self, user_id: str, interests: dict[str, set[str]]
    ) -> list[tuple[str, float]]:
        """Suggest friends based on shared interests."""
        if user_id not in self.network.users:
            return []

        user_interests = interests.get(user_id, set())
        user = self.network.users[user_id]
        candidates: dict[str, float] = defaultdict(float)

        for other_id, other_interests in interests.items():
            if other_id == user_id or other_id in user.friends:
                continue

            shared = len(user_interests & other_interests)
            if shared > 0:
                candidates[other_id] = float(shared)

        sorted_candidates = sorted(
            candidates.items(), key=lambda x: x[1], reverse=True
        )
        return sorted_candidates[:10]
```

## Community Detection

```python
class CommunityDetector:
    """Detect communities using connected components and clustering."""

    def __init__(self, network: SocialNetwork) -> None:
        self.network = network

    def find_communities(self) -> list[set[str]]:
        """Find all connected components (communities)."""
        visited: set[str] = set()
        communities: list[set[str]] = []

        for user_id in self.network.users:
            if user_id not in visited:
                community = self._bfs_community(user_id, visited)
                communities.append(community)

        return sorted(communities, key=len, reverse=True)

    def _bfs_community(
        self, start: str, visited: set[str]
    ) -> set[str]:
        community: set[str] = set()
        queue: deque[str] = deque([start])

        while queue:
            current = queue.popleft()
            if current in visited:
                continue

            visited.add(current)
            community.add(current)

            for friend in self.network.get_friends(current):
                if friend not in visited:
                    queue.append(friend)

        return community

    def clustering_coefficient(self, user_id: str) -> float:
        """
        Calculate clustering coefficient for a user.
        Measures how connected friends are to each other.
        """
        friends = self.network.get_friends(user_id)
        n = len(friends)

        if n < 2:
            return 0.0

        # Count connections between friends
        connections = 0
        for i in range(n):
            for j in range(i + 1, n):
                if friends[j] in self.network.users[friends[i]].friends:
                    connections += 1

        return (2.0 * connections) / (n * (n - 1))

    def average_clustering(self) -> float:
        """Average clustering coefficient across all users."""
        if not self.network.users:
            return 0.0

        total = sum(
            self.clustering_coefficient(uid)
            for uid in self.network.users
        )
        return total / len(self.network.users)
```

## Influence Scoring (PageRank-style)

```python
class InfluenceScorer:
    """Calculate influence scores using iterative PageRank."""

    def __init__(
        self,
        network: SocialNetwork,
        damping: float = 0.85,
        iterations: int = 100,
    ) -> None:
        self.network = network
        self.damping = damping
        self.iterations = iterations

    def calculate_page_rank(self) -> dict[str, float]:
        """Calculate PageRank scores for all users."""
        n = self.network.user_count()
        if n == 0:
            return {}

        # Initialize scores equally
        scores: dict[str, float] = {
            uid: 1.0 / n for uid in self.network.users
        }

        for _ in range(self.iterations):
            new_scores: dict[str, float] = {}

            for uid in self.network.users:
                # Sum contributions from friends
                rank_sum = 0.0
                for friend_id in self.network.get_friends(uid):
                    friend = self.network.users[friend_id]
                    if friend.friend_count() > 0:
                        rank_sum += scores[friend_id] / friend.friend_count()

                new_scores[uid] = (
                    (1 - self.damping) / n + self.damping * rank_sum
                )

            scores = new_scores

        return scores

    def get_top_influencers(self, top_k: int = 10) -> list[tuple[str, float]]:
        scores = self.calculate_page_rank()
        sorted_scores = sorted(scores.items(), key=lambda x: x[1], reverse=True)
        return sorted_scores[:top_k]
```

## Complete Social Network System

```python
class SocialNetworkAnalyzer:
    """
    Complete social network analysis system.

    Usage:
        analyzer = SocialNetworkAnalyzer()
        analyzer.load_data(users, friendships)
        suggestions = analyzer.get_friend_suggestions("user1")
    """

    def __init__(self) -> None:
        self.network = SocialNetwork()
        self.recommender = FriendRecommender(self.network)
        self.community_detector = CommunityDetector(self.network)
        self.influence_scorer = InfluenceScorer(self.network)

    def load_data(
        self,
        users: list[tuple[str, str]],
        friendships: list[tuple[str, str]],
    ) -> None:
        for user_id, name in users:
            self.network.add_user(user_id, name)
        for u1, u2 in friendships:
            self.network.add_friendship(u1, u2)

    def get_friend_suggestions(
        self, user_id: str, max_suggestions: int = 5
    ) -> list[tuple[str, float]]:
        return self.recommender.suggest_friends(user_id, max_suggestions)

    def get_degrees_of_separation(
        self, user1: str, user2: str
    ) -> int:
        return BFS.degrees_of_separation(self.network, user1, user2)

    def get_communities(self) -> list[set[str]]:
        return self.community_detector.find_communities()

    def get_top_influencers(self, top_k: int = 5) -> list[tuple[str, float]]:
        return self.influence_scorer.get_top_influencers(top_k)

    def get_network_stats(self) -> dict[str, float | int]:
        n_users = self.network.user_count()
        n_friendships = self.network.friendship_count()

        if n_users == 0:
            return {"users": 0, "friendships": 0, "density": 0.0}

        max_edges = n_users * (n_users - 1) / 2
        density = n_friendships / max_edges if max_edges > 0 else 0.0

        return {
            "users": n_users,
            "friendships": n_friendships,
            "density": round(density, 4),
            "avg_clustering": round(
                self.community_detector.average_clustering(), 4
            ),
            "num_communities": len(self.community_detector.find_communities()),
        }

    def display_user_profile(self, user_id: str) -> str:
        user = self.network.users.get(user_id)
        if not user:
            return f"User {user_id} not found."

        friends = self.network.get_friends(user_id)
        clustering = self.community_detector.clustering_coefficient(user_id)

        lines = [
            f"User: {user.name} ({user_id})",
            f"Friends: {len(friends)}",
            f"Clustering Coefficient: {clustering:.3f}",
            f"Friends: {', '.join(friends)}",
        ]
        return "\n".join(lines)
```

## Testing

```python
import pytest


class TestSocialNetwork:
    def setup_method(self) -> None:
        self.network = SocialNetwork()
        users = [
            ("alice", "Alice"), ("bob", "Bob"), ("charlie", "Charlie"),
            ("diana", "Diana"), ("eve", "Eve"), ("frank", "Frank"),
        ]
        for uid, name in users:
            self.network.add_user(uid, name)

        friendships = [
            ("alice", "bob"), ("alice", "charlie"),
            ("bob", "diana"), ("charlie", "diana"),
            ("diana", "eve"), ("eve", "frank"),
        ]
        for u1, u2 in friendships:
            self.network.add_friendship(u1, u2)

    def test_add_user(self) -> None:
        assert self.network.user_count() == 6

    def test_add_friendship(self) -> None:
        assert "bob" in self.network.users["alice"].friends
        assert "alice" in self.network.users["bob"].friends

    def test_mutual_friends(self) -> None:
        mutual = self.network.get_mutual_friends("alice", "diana")
        assert "bob" in mutual or "charlie" in mutual

    def test_bfs_shortest_path(self) -> None:
        path = BFS.shortest_path(self.network, "alice", "frank")
        assert path is not None
        assert path[0] == "alice"
        assert path[-1] == "frank"
        assert len(path) - 1 == 3  # 3 degrees

    def test_degrees_of_separation(self) -> None:
        degrees = BFS.degrees_of_separation(self.network, "alice", "frank")
        assert degrees == 3

    def test_friend_suggestions(self) -> None:
        recommender = FriendRecommender(self.network)
        suggestions = recommender.suggest_friends("alice")
        # Eve should be suggested (connected through Bob/Charlie -> Diana)
        suggestion_ids = [s[0] for s in suggestions]
        assert "eve" in suggestion_ids

    def test_communities(self) -> None:
        detector = CommunityDetector(self.network)
        communities = detector.find_communities()
        assert len(communities) == 1  # All connected

    def test_clustering_coefficient(self) -> None:
        detector = CommunityDetector(self.network)
        # Alice has Bob and Charlie as friends
        # If Bob and Charlie are friends, coefficient = 1.0
        # They're not, so coefficient < 1.0
        coeff = detector.clustering_coefficient("alice")
        assert 0.0 <= coeff <= 1.0

    def test_page_rank(self) -> None:
        scorer = InfluenceScorer(self.network, iterations=50)
        scores = scorer.calculate_page_rank()
        assert len(scores) == 6
        assert sum(scores.values()) == pytest.approx(1.0, rel=1e-2)

    def test_network_stats(self) -> None:
        analyzer = SocialNetworkAnalyzer()
        analyzer.network = self.network
        stats = analyzer.get_network_stats()
        assert stats["users"] == 6
        assert stats["friendships"] == 6
        assert stats["density"] > 0
```

## Extensions

```
Try adding these features:
├── Interactive network visualization (networkx + matplotlib)
├── Real-time friendship updates
├── Group recommendations (cliques)
├── Influence propagation simulation
├── Social network export (to JSON/graphML)
├── Shortest path with hop limit
└── Friend recommendation with ML features
```

---

**Next:** [Mini-Compiler.md](./Mini-Compiler.md) — Build a compiler frontend with lexer, parser, and evaluator
