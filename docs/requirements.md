# DevRPG - Technical Requirements

## Overview

DevRPG is a gamified platform for learning technology roadmaps based on roadmap.sh. Users can track their progress through interactive roadmaps, take tests, earn XP, and level up while learning new technologies.

## Functional Requirements

### FR-1: User Management

- **FR-1.1**: Users can register with email/password
- **FR-1.2**: Users can login and receive JWT tokens (access + refresh)
- **FR-1.3**: Users can update their profile (username, avatar, bio, locale)
- **FR-1.4**: Users can change their password
- **FR-1.5**: Users can reset forgotten passwords via email
- **FR-1.6**: Users can choose their preferred locale (en/ru)
- **FR-1.7**: Admins can manage user roles (admin, manager, user)

### FR-2: Roadmaps

- **FR-2.1**: Users can browse published roadmaps by type (frontend, backend, etc.)
- **FR-2.2**: Users can view roadmap details and node tree
- **FR-2.3**: Roadmaps support branching paths (e.g., React/Vue/Angular)
- **FR-2.4**: Users can select their preferred branch
- **FR-2.5**: Roadmaps are versioned; user progress is tied to a version
- **FR-2.6**: Deprecated nodes are shown in gray for users who started earlier
- **FR-2.7**: Users can create custom roadmaps (forked or from scratch)
- **FR-2.8**: Admins can create/edit roadmaps via JSON schema

### FR-3: Progress Tracking

- **FR-3.1**: Users can mark nodes as in_progress, completed, or skipped
- **FR-3.2**: Progress is shown visually on the roadmap tree
- **FR-3.3**: Users can add personal notes to nodes
- **FR-3.4**: Progress percentage is calculated per roadmap
- **FR-3.5**: Users earn XP for completing nodes

### FR-4: Tests

- **FR-4.1**: Tests are linked to roadmap nodes
- **FR-4.2**: Tests support multiple question types (single/multiple choice, code)
- **FR-4.3**: Tests have passing scores and optional time limits
- **FR-4.4**: Users can attempt tests multiple times (with optional limit)
- **FR-4.5**: Passing a test awards XP and unlocks the node
- **FR-4.6**: Test results show correct answers and explanations

### FR-5: Posts & Comments

- **FR-5.1**: Managers can create/edit posts in en/ru
- **FR-5.2**: Posts can be linked to roadmaps/nodes
- **FR-5.3**: Posts support tags for categorization
- **FR-5.4**: Users can comment on posts
- **FR-5.5**: Comments support nesting (replies)
- **FR-5.6**: Users can like posts and comments
- **FR-5.7**: Posts are searchable via Elasticsearch

### FR-6: Chat

- **FR-6.1**: Users can create direct messages (1:1)
- **FR-6.2**: Users can create group chats
- **FR-6.3**: Messages are delivered in real-time via WebSocket
- **FR-6.4**: Users can reply to specific messages
- **FR-6.5**: Users can edit/delete their own messages
- **FR-6.6**: Typing indicators are shown
- **FR-6.7**: Online status is visible

### FR-7: Gamification

- **FR-7.1**: Users earn XP for various activities
- **FR-7.2**: Users level up based on XP thresholds
- **FR-7.3**: Achievements are unlocked for milestones
- **FR-7.4**: Daily login streaks earn bonus XP
- **FR-7.5**: Leaderboard shows top users by XP

### FR-8: Admin Panel

- **FR-8.1**: Admins can manage all users
- **FR-8.2**: Admins can create/edit/publish roadmaps
- **FR-8.3**: Managers can create/edit posts
- **FR-8.4**: Admins can view analytics

---

## Non-Functional Requirements

### NFR-1: Performance

- **NFR-1.1**: API response time < 200ms for 95th percentile
- **NFR-1.2**: Support 10,000 concurrent users
- **NFR-1.3**: WebSocket message delivery < 100ms
- **NFR-1.4**: Search results returned < 500ms

### NFR-2: Scalability

- **NFR-2.1**: Horizontal scaling via Kubernetes
- **NFR-2.2**: Microservice architecture for independent scaling
- **NFR-2.3**: Database connection pooling
- **NFR-2.4**: Cache layer (ValKey) for hot data

### NFR-3: Reliability

- **NFR-3.1**: 99.9% uptime SLA
- **NFR-3.2**: Automated health checks
- **NFR-3.3**: Graceful degradation on service failure
- **NFR-3.4**: Data backup every 24 hours

### NFR-4: Security

- **NFR-4.1**: JWT tokens with short expiry (1h)
- **NFR-4.2**: HTTP-only refresh tokens
- **NFR-4.3**: Password hashing with bcrypt
- **NFR-4.4**: Role-based access control (RBAC)
- **NFR-4.5**: Rate limiting on sensitive endpoints
- **NFR-4.6**: Input validation on all endpoints
- **NFR-4.7**: SQL injection prevention via Prisma ORM

### NFR-5: Observability

- **NFR-5.1**: Structured logging to ELK stack
- **NFR-5.2**: Metrics collection via Prometheus
- **NFR-5.3**: Distributed tracing
- **NFR-5.4**: Continuous profiling via Parca
- **NFR-5.5**: Alerting on critical metrics

### NFR-6: Internationalization

- **NFR-6.1**: Support for English and Russian
- **NFR-6.2**: All user-facing content is localized
- **NFR-6.3**: Roadmap content is bilingual

---

## Technical Constraints

### TC-1: Technology Stack

- **Backend**: NestJS 11 with TypeScript
- **Frontend**: Next.js 16 with React 19
- **Database**: PostgreSQL 16
- **Cache**: ValKey (Redis-compatible)
- **Message Broker**: RabbitMQ 4
- **Search**: Elasticsearch 8
- **Runtime**: Bun (preferred over Node.js)

### TC-2: Architecture

- Microservices: auth-service, api-service, chat-service
- Monorepo managed by Nx
- Shared libraries for contracts, types, utilities
- Feature-Sliced Design for frontend

### TC-3: Deployment

- Container orchestration: Kubernetes
- Container runtime: Docker
- CI/CD: GitHub Actions
- Infrastructure as Code: Helm charts

---

## API Design

- RESTful APIs with standard HTTP methods
- Response format: `{ success: boolean, data?: T, error?: Error }`
- Pagination: `{ data: T[], meta: { total, page, limit, totalPages } }`
- Validation: Zod schemas shared between client and server
- Documentation: OpenAPI/Swagger
