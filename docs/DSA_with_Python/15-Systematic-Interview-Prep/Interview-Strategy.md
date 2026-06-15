# Interview Strategy — Mastering the Technical Interview

> Solving the problem is only half the battle. Communicating your solution effectively is what gets you the offer.

## The Technical Interview Process

```
┌─────────────────────────────────────────────────────────┐
│  Phone Screen (30-45 min)                               │
│  → 1-2 coding problems, shared IDE                      │
├─────────────────────────────────────────────────────────┤
│  On-site / Virtual Loop (4-5 rounds, 45-60 min each)   │
│  → Coding (2-3 rounds)                                  │
│  → System Design (1 round, senior+)                     │
│  → Behavioral (1 round)                                 │
├─────────────────────────────────────────────────────────┤
│  Each Coding Round:                                     │
│  0-5 min: Introductions, problem statement              │
│  5-10 min: Ask clarifying questions                     │
│  10-15 min: Discuss approach, prove correctness         │
│  15-35 min: Implement solution                          │
│  35-45 min: Test, optimize, handle follow-ups           │
└─────────────────────────────────────────────────────────┘
```

## How to Approach a Problem (The 7-Step Framework)

### Step 1: Listen and Clarify (2-3 minutes)

**Never start coding immediately.** Read the problem, then ask questions:

```
Must-Ask Questions:
├── What are the input constraints? (n ≤ 10^5? 10^3?)
├── What should I return? (index? value? boolean?)
├── Can the input be empty? What about duplicates?
├── Are there time/space complexity requirements?
└── Can I assume the input is valid?
```

**Example**:
```
Interviewer: "Given an array, find two numbers that add up to a target."

You: "Great. A few clarifying questions:
1. Is the array sorted?
2. Are there always exactly one solution?
3. Can the array contain negative numbers?
4. What should I return — the indices or the values?"
```

### Step 2: Identify the Pattern (3-5 minutes)

Use the pattern recognition decision tree:

```python
# Mental Checklist
if sorted_array or sorted_given:
    think("Two Pointers or Binary Search")
elif subarray_or_substring:
    think("Sliding Window")
elif tree:
    think("DFS or BFS")
elif graph:
    think("DFS, BFS, or Topological Sort")
elif optimization_with_overlap:
    think("Dynamic Programming")
elif generate_all:
    think("Backtracking")
elif kth_element:
    think("Heap")
```

### Step 3: Discuss Your Approach (5 minutes)

**Talk through your solution before coding.** The interviewer wants to hear your thought process.

```
What to say:
├── "I'm thinking of using [pattern] because..."
├── "The time complexity would be O(...) because..."
├── "The space complexity would be O(...) because..."
├── "One edge case I need to handle is..."
└── "Does this approach make sense before I code?"
```

**Prove correctness** for greedy/DP approaches:
```
"Let me prove this greedy choice works:
- At each step, I choose X because [invariant]
- This guarantees [property]
- I can prove by contradiction that..."
```

### Step 4: Pseudocode (2-3 minutes)

Write a high-level outline before diving into Python:

```python
# Pseudocode first
def solve(nums, target):
    # 1. Create hashmap
    # 2. Iterate through array
    # 3. For each element, check if complement exists
    # 4. If yes, return indices
    # 5. If no, add to hashmap
```

### Step 5: Implement (15-20 minutes)

**Coding best practices**:

```python
# 1. Use meaningful variable names
def two_sum(nums: list[int], target: int) -> list[int]:
    seen: dict[int, int] = {}  # value -> index
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i
    return []  # Never reached per constraints

# 2. Add type hints
# 3. Handle edge cases explicitly
# 4. Write clean, idiomatic Python
# 5. Comment only non-obvious logic
```

### Step 6: Test Your Solution (5 minutes)

**Always trace through examples manually**:

```python
# Example 1: Basic case
# Input: nums = [2, 7, 11, 15], target = 9
# Step 1: seen = {}, num = 2, complement = 7, 7 not in seen, seen = {2: 0}
# Step 2: seen = {2: 0}, num = 7, complement = 2, 2 in seen! return [0, 1] ✓

# Example 2: Edge case
# Input: nums = [3, 3], target = 6
# Step 1: seen = {}, num = 3, complement = 3, 3 not in seen, seen = {3: 0}
# Step 2: seen = {3: 0}, num = 3, complement = 3, 3 in seen! return [0, 1] ✓

# Example 3: No solution
# Input: nums = [1, 2, 3], target = 7
# Returns [] (but constraints say solution exists)
```

**Common test cases to check**:
```
□ Empty input / single element
□ All same elements
□ Negative numbers
□ Maximum/minimum values
□ Already sorted / reverse sorted
□ Large input (performance)
```

### Step 7: Optimize and Handle Follow-ups (5 minutes)

**Common follow-up questions**:

```
Follow-up 1: "Can you do it in O(1) space?"
→ Usually requires a different approach, not just optimization

Follow-up 2: "What if the array is sorted?"
→ Switch from HashMap to Two Pointers

Follow-up 3: "What if there are multiple solutions?"
→ Collect all pairs instead of returning first

Follow-up 4: "What about duplicates?"
→ Handle with additional checks
```

---

## Communication Tips

### Do's

```
✓ Think out loud — silence confuses interviewers
✓ Say "I don't know, but here's how I'd approach it..."
✓ Ask for hints if stuck for > 5 minutes
✓ Acknowledge the interviewer's suggestions
✓ Explain trade-offs between approaches
✓ Mention time/space complexity proactively
```

### Don'ts

```
✗ Don't code silently — the interviewer can't read your mind
✗ Don't say "this is easy" — it might not be
✗ Don't argue with the interviewer about the problem
✗ Don't skip edge cases
✗ Don't use global variables in interview code
✗ Don't import libraries unless allowed
```

### Handling Stuck Moments

```
When you're stuck (it happens to everyone):

1. Restate the problem in your own words
2. Try a brute force approach first — even O(n²) is a start
3. Draw examples on paper/whiteboard
4. Ask: "What data structure would make this easier?"
5. Ask the interviewer: "I'm considering X and Y approaches. 
   Do you have a preference?"
6. Take a breath — 30 seconds of silence is okay
```

---

## Common Mistakes and How to Avoid Them

### Mistake 1: Jumping to Code

**Wrong**:
```
Interviewer: "Find the minimum in a rotated sorted array."
You: *starts typing immediately*
```

**Right**:
```
Interviewer: "Find the minimum in a rotated sorted array."
You: "Let me think about this. The array is rotated, so there's 
a pivot point. Binary search could work in O(log n). Let me think 
about how to modify the standard binary search..."
```

### Mistake 2: Ignoring Edge Cases

**Always mention**:
```
"Before I code, let me think about edge cases:
- Empty array: return -1 or throw
- Single element: return that element
- Not rotated (already sorted): return first element
- All duplicates: return any element"
```

### Mistake 3: Wrong Complexity Analysis

**Common errors**:
```python
# WRONG: "HashMap lookup is O(n)"
# RIGHT: "HashMap lookup is O(1) average, O(n) worst case"

# WRONG: "This is O(n) because I have one loop"
# RIGHT: "This is O(n log n) because sorting inside the loop"

# WRONG: "Space is O(n) because of the array"
# RIGHT: "Space is O(n) for the HashMap, O(1) for variables"
```

### Mistake 4: Not Testing

**Minimum test cases**:
```
1. The example from the problem statement
2. A small edge case (empty, single element)
3. A case that breaks naive solutions
4. A case with maximum constraints
```

### Mistake 5: Giving Up Too Early

```
If you're stuck:
- Re-read the problem
- Draw it out
- Try brute force first
- Ask yourself: "What would make this easier?"
- Ask the interviewer for a hint (this is allowed and expected)
```

---

## Time Management

### Per-Problem Time Allocation (45-minute round)

```
0-5 min:   Read problem, ask clarifying questions
5-10 min:  Identify pattern, discuss approach
10-12 min: Pseudocode / outline
12-30 min: Implement
30-35 min: Test with examples
35-40 min: Optimize or handle follow-ups
40-45 min: Wrap up, ask questions
```

### When to Move On

```
If you've spent 15 minutes and have no approach:
→ Ask the interviewer for a hint
→ This is better than spending 30 minutes in silence

If the problem is clearly beyond your ability:
→ Implement what you can
→ Explain what you'd do differently
→ Partial credit matters
```

### Pacing Guide

| Phase | Time | Warning at |
|-------|------|------------|
| Clarify | 5 min | 7 min |
| Approach | 5 min | 10 min |
| Code | 18 min | 25 min |
| Test | 5 min | 7 min |
| Optimize | 5 min | 5 min |
| Buffer | 7 min | — |

---

## Mock Interview Tips

### How to Run a Mock Interview

```
Setup:
1. Find a partner (peer, mentor, or online platform)
2. Use a shared coding environment (CoderPad, Google Docs)
3. Set a 45-minute timer
4. One person is the interviewer, one is the candidate
5. Switch roles after each problem

During:
- Treat it like a real interview
- No looking at solutions mid-problem
- The interviewer should give hints if the candidate is stuck
- The interviewer should evaluate communication, not just solution

After:
- Review what went well and what didn't
- Discuss alternative approaches
- Rate the candidate on: Communication, Approach, Code Quality, Testing
```

### Self-Practice Mock Interview

```
Solo Mock Interview Protocol:
1. Pick a random problem from Blind 75
2. Set a 35-minute timer
3. Write your solution in a text file (no IDE autocomplete)
4. Read the problem aloud, explain your approach
5. Code the solution
6. Test with 3 examples
7. Compare with the optimal solution
8. Score yourself:
   - Did I ask clarifying questions? (0-5)
   - Did I identify the right pattern? (0-5)
   - Was my approach optimal? (0-5)
   - Was my code clean and correct? (0-5)
   - Did I test thoroughly? (0-5)
   Total: /25 — aim for 20+
```

### Platforms for Mock Interviews

| Platform | Type | Cost |
|----------|------|------|
| Pramp | Peer-to-peer | Free |
| interviewing.io | Anonymous with engineers | $ |
| LeetCode Discuss | Community mock | Free |
| Blind | Find interview partners | Free |

---

## Behavioral Questions Prep

### The STAR Method

```
Situation: Set the context (brief)
Task:      What was your responsibility?
Action:    What did YOU do? (be specific)
Result:    What was the outcome? (quantify if possible)
```

### Common Behavioral Questions

```
Tell me about yourself
→ 2 min pitch: current role → key achievement → why this company

Why this company?
→ Show research: products, culture, recent news

Tell me about a time you failed
→ Real failure + what you learned + how you applied it

Describe a challenging project
→ Technical challenge + how you overcame it + impact

How do you handle disagreements?
→ Listen → Find common ground → Data-driven decision

Tell me about your greatest strength
→ Strength + example + how it helps the team

Where do you see yourself in 5 years?
→ Growth-oriented, aligned with company trajectory
```

### Prepare 5 Stories

```
Prepare these 5 stories in advance, they cover 80% of questions:

1. Technical Challenge: Hardest bug you fixed or system you built
2. Leadership: Time you took initiative or mentored someone
3. Failure: A mistake and what you learned
4. Conflict: Disagreement with a teammate and resolution
5. Impact: Your most impactful contribution
```

---

## Day-of-Interview Checklist

```
Before the Interview:
□ Test your setup (camera, mic, IDE, internet)
□ Have a glass of water nearby
□ Keep a notepad and pen for notes
□ Close all unnecessary tabs/applications
□ Review the company's recent news/products

During the Interview:
□ Smile and introduce yourself
□ Take a deep breath before starting
□ Write down the problem as the interviewer explains
□ Ask clarifying questions
□ Explain your approach before coding
□ Think out loud
□ Test your solution
□ Ask the interviewer if they have follow-ups

After the Interview:
□ Send a thank-you email within 24 hours
□ Write down the questions while they're fresh
□ Review what went well and what to improve
□ Don't overthink — move on to the next one
```

---

## Complexity Cheat Sheet

| Pattern | Time | Space | Notes |
|---------|------|-------|-------|
| Two Pointer | O(n) | O(1) | Sorted input |
| Sliding Window | O(n) | O(k) | k = window size |
| Binary Search | O(log n) | O(1) | Sorted input |
| Hash Map | O(n) | O(n) | Lookup O(1) |
| Stack | O(n) | O(n) | Monotonic: O(n) |
| BFS | O(V+E) | O(V) | V = vertices |
| DFS | O(V+E) | O(V) | Recursive: O(h) stack |
| Dijkstra | O((V+E) log V) | O(V) | With min-heap |
| Topological Sort | O(V+E) | O(V) | DAG only |
| DP 1-D | O(n) | O(n) | Can optimize to O(1) |
| DP 2-D | O(mn) | O(mn) | m × n table |
| Backtracking | O(2^n) | O(n) | Pruning helps |
| Heap | O(n log k) | O(k) | k = heap size |

---

## Recommended Reading

```
Books:
├── "Cracking the Coding Interview" by Gayle Laakmann McDowell
├── "Elements of Programming Interviews" by Adnan Aziz
├── "Algorithm Design Manual" by Steven Skiena
└── "Introduction to Algorithms" (CLRS)

Online:
├── LeetCode.com — Problem practice
├── NeetCode.io — Pattern roadmap
├── Blind.com — Real interview experiences
├── Pramp.com — Free mock interviews
└── HelloInterview.com — Video walkthroughs
```

---

## Final Advice

```
1. Consistency > Intensity
   → 2 hours/day for 8 weeks beats 12 hours/day for 2 weeks

2. Quality > Quantity
   → 50 well-understood problems > 200 memorized solutions

3. Communication > Code
   → A clear explanation of a suboptimal solution beats silent perfect code

4. It's okay to not know
   → "I don't know, but here's how I'd figure it out" is a strong answer

5. Every interview is practice
   → Even rejections teach you something. Keep going.
```

---

**Next:** [../16-Projects/README.md](../16-Projects/README.md) — Apply your skills in real projects
