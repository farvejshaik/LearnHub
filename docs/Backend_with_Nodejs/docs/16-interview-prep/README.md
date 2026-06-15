# Interview Preparation

> 200 Backend Interview Questions with detailed answers.

**Phase:** 7 - Mastery | **Time:** 4 weeks

[Back to Index](../../README.md) | [Previous: Projects](../15-projects/README.md) | [Next: Security](../17-security/README.md)

---

## Table of Contents

- [Node.js Questions](#nodejs-40-questions)
- [Express.js Questions](#expressjs-30-questions)
- [PostgreSQL Questions](#postgresql-30-questions)
- [Prisma Questions](#prisma-20-questions)
- [Docker Questions](#docker-25-questions)
- [Authentication Questions](#authentication-20-questions)
- [System Design Questions](#system-design-35-questions)

---

## Node.js (40 Questions)

1. What is Node.js and why use it?
2. Explain the Event Loop with all phases.
3. What are Streams in Node.js? Types?
4. Difference between `process.nextTick()` and `setImmediate()`?
5. What are Worker Threads?
6. Explain CommonJS vs ES Modules.
7. What is the `cluster` module?
8. How does Node.js handle errors?
9. What are Promises and async/await?
10. Explain the `child_process` module.
11. What is the V8 engine?
12. How does garbage collection work in Node.js?
13. What are Buffers?
14. Explain `module.exports` vs `exports`.
15. What is `require` and how does it work?
16. What is the difference between `spawn` and `fork`?
17. How do you handle memory leaks?
18. What is `libuv`?
19. Explain `process.env` and environment variables.
20. What are Global Objects in Node.js?
21. How does Node.js achieve concurrency?
22. What is the difference between `readFile` and `createReadStream`?
23. Explain `EventEmitter` and when to use it.
24. What is `Buffer.alloc` vs `Buffer.allocUnsafe`?
25. How do you debug Node.js applications?
26. What is `NODE_ENV` and why is it important?
27. Explain `module.require` vs `import`.
28. What are Exit Codes in Node.js?
29. How do you handle unhandled rejections?
30. What is the `os` module used for?
31. Explain the `crypto` module.
32. What is `dns.lookup` vs `dns.resolve`?
33. How does Node.js handle DNS?
34. What are MimeType and content negotiation?
35. Explain `http` vs `https` module.
36. What is `zlib` compression?
37. How do you create a CLI in Node.js?
38. What is the `readline` module?
39. Explain `util.promisify`.
40. What is the `perf_hooks` module?

## Express.js (30 Questions)

41. What is Express.js?
42. Explain middleware in Express.
43. Difference between `app.use()` and `app.get()`?
44. How does Express routing work?
45. What are Router-level middlewares?
46. Explain `req.params` vs `req.query` vs `req.body`.
47. How do you handle file uploads in Express?
48. What is `express.json()` middleware?
49. Explain CORS in Express.
50. How do you serve static files?
51. What is `express.Router()`?
52. How do you implement authentication middleware?
53. What is the difference between `res.send()` and `res.json()`?
54. Explain `res.redirect()`.
55. How do you handle 404 errors?
56. What is `express-session`?
57. How do you implement rate limiting?
58. What is `helmet` middleware?
59. Explain `morgan` logger.
60. How do you validate request bodies?
61. What is `express-validator`?
62. How do you handle file streaming in Express?
63. What is the difference between `next()` and `next(err)`?
64. How do you implement API versioning?
65. What is `body-parser`?
66. How do you implement compression?
67. What is `express.static`?
68. How do you handle timeouts?
69. What is graceful shutdown?
70. How do you structure large Express apps?

## PostgreSQL (30 Questions)

71. What is PostgreSQL?
72. Explain ACID properties.
73. What are indexes and when to use them?
74. Difference between WHERE and HAVING?
75. Explain different types of JOINs.
76. What is a subquery?
77. What are Window Functions?
78. Explain transactions and isolation levels.
79. What is a deadlock?
80. How do you optimize slow queries?
81. What is EXPLAIN ANALYZE?
82. What are Views?
83. What are Stored Procedures?
84. What are Triggers?
85. Explain Primary Key vs Foreign Key.
86. What is normalization?
87. What are the normal forms?
88. What is denormalization?
89. How does PostgreSQL handle MVCC?
90. What is VACUUM?
91. What is WAL (Write-Ahead Logging)?
92. How do you handle pagination?
93. What are CTEs (Common Table Expressions)?
94. Explain UNION vs UNION ALL.
95. What is a Materialized View?
96. How do you handle full-text search?
97. What are Array columns in PostgreSQL?
98. Explain JSONB in PostgreSQL.
99. What are Partitioned Tables?
100. How do you backup PostgreSQL?

## Prisma (20 Questions)

101. What is Prisma?
102. Explain Prisma Schema.
103. What are Migrations?
104. How do you handle relations?
105. What is Prisma Client?
106. Explain CRUD operations in Prisma.
107. How do you do pagination?
108. What are Transactions in Prisma?
109. How do you handle soft deletes?
110. What is Raw Queries?
111. Prisma vs Sequelize?
112. Prisma vs TypeORM?
113. How do you handle file uploads with Prisma?
114. What are Middlewares in Prisma?
115. How do you optimize Prisma queries?
116. What is `$transaction`?
117. How do you handle Database Seeding?
118. What is `prisma studio`?
119. How do you handle schema changes in production?
120. What are the limitations of Prisma?

## Docker (25 Questions)

121. What is Docker?
122. Difference between Container and VM?
123. What is a Dockerfile?
124. Explain Docker Compose.
125. What are Volumes?
126. What are Docker Networks?
127. How do you optimize Docker images?
128. What is multi-stage build?
129. What is `.dockerignore`?
130. How do you handle secrets in Docker?
131. What is Docker Swarm?
132. Difference between COPY and ADD?
133. What is the difference between CMD and ENTRYPOINT?
134. How do you debug Docker containers?
135. What is Docker Health Check?
136. How do you log in Docker?
137. What is Docker Registry?
138. How do you clean up Docker?
139. What is `docker exec`?
140. How do you scale Docker containers?
141. What is Kubernetes vs Docker Swarm?
142. How do you handle persistent data?
143. What are Docker BuildKit?
144. How do you parallelize Docker builds?
145. What is Docker Bench for Security?

## Authentication (20 Questions)

146. What is Authentication vs Authorization?
147. Explain JWT structure.
148. How does bcrypt work?
149. What are Refresh Tokens?
150. Explain OAuth 2.0 flow.
151. What is CSRF?
152. What is XSS?
153. How do you prevent SQL Injection?
154. What is Rate Limiting?
155. Explain Session vs JWT.
156. What is RBAC?
157. What is ABAC?
158. How do you implement MFA?
159. What is Password Reset flow?
160. How do you handle Token Revocation?
161. What is PKCE?
162. Explain CORS.
163. What is Content Security Policy?
164. How do you secure API keys?
165. What is the principle of least privilege?

## System Design (35 Questions)

166. Design a URL Shortener.
167. Design a Rate Limiter.
168. Design a Key-Value Store.
169. Design a Unique ID Generator.
170. Design a Notification System.
171. Design a News Feed.
172. Design a Chat System.
173. Design a Search Autocomplete.
174. Design a Web Crawler.
175. Design a Ticketing System.
176. Explain CAP Theorem.
177. What is Consistent Hashing?
178. What is a Load Balancer?
179. Explain Caching strategies.
180. What is Message Queue?
181. Explain Database Sharding.
182. What is Indexing?
183. Explain Microservices vs Monolith.
184. What is Service Mesh?
185. Explain Event-Driven Architecture.
186. What is CQRS?
187. Explain Saga Pattern.
188. What is Circuit Breaker?
189. Explain API Gateway.
190. What is Reverse Proxy?
191. Explain CDN.
192. What is Horizontal vs Vertical Scaling?
193. How do you handle Database Replication?
194. What is Leader Election?
195. Explain Consensus Algorithms.
196. What is Distributed Tracing?
197. How do you handle Configuration Management?
198. Explain Blue-Green Deployment.
199. What is Canary Deployment?
200. How do you monitor microservices?

---

> **Next:** [Security](../17-security/README.md) — OWASP Top 10, XSS, CSRF