# DevRPG - Architecture Documentation

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         Load Balancer                            │
└─────────────────────────────────────────────────────────────────┘
                                │
                ┌───────────────┼───────────────┐
                │               │               │
                ▼               ▼               ▼
        ┌──────────┐    ┌──────────┐    ┌──────────┐
        │  Client  │    │  Client  │    │  Client  │
        │ (Next.js)│    │ (Next.js)│    │ (Next.js)│
        └────┬─────┘    └────┬─────┘    └────┬─────┘
             │               │               │
             └───────────────┼───────────────┘
                             │
                    ┌────────┴────────┐
                    │   API Gateway   │
                    └────────┬────────┘
                             │
         ┌───────────────────┼───────────────────┐
         │                   │                   │
         ▼                   ▼                   ▼
  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
  │Auth Service │    │ API Service │    │Chat Service │
  │   :3001     │    │   :3002     │    │   :3003     │
  └──────┬──────┘    └──────┬──────┘    └──────┬──────┘
         │                   │                   │
         └───────────────────┼───────────────────┘
                             │
    ┌────────────────────────┼────────────────────────┐
    │                        │                        │
    ▼                        ▼                        ▼
┌────────┐            ┌──────────┐            ┌───────────┐
│PostgreSQL│          │  ValKey  │            │ RabbitMQ  │
│  :5432  │           │  :6379   │            │   :5672   │
└─────────┘           └──────────┘            └───────────┘
                             │
                      ┌──────┴──────┐
                      │Elasticsearch│
                      │    :9200    │
                      └─────────────┘
```

## Microservices

### Auth Service (Port 3001)

**Responsibilities:**
- User registration and authentication
- JWT token generation and validation
- Password reset flow
- Session management
- User profile management

**Endpoints:**
```
POST /auth/register     - Register new user
POST /auth/login        - Login and get tokens
POST /auth/refresh      - Refresh access token
POST /auth/logout       - Revoke refresh token
POST /auth/forgot       - Request password reset
POST /auth/reset        - Reset password with token
GET  /users/me          - Get current user
PATCH /users/me         - Update profile
```

**Events Published:**
- `user.registered`
- `user.login`
- `user.updated`

### API Service (Port 3002)

**Responsibilities:**
- Roadmap management and serving
- User progress tracking
- Test management and grading
- Post and comment CRUD
- Search indexing
- XP and achievement processing

**Endpoints:**
```
# Roadmaps
GET  /roadmaps              - List roadmaps
GET  /roadmaps/:id          - Get roadmap details
POST /roadmaps              - Create roadmap (admin)
PATCH /roadmaps/:id         - Update roadmap (admin)

# Progress
GET  /roadmaps/:id/progress - Get user progress
PATCH /progress/:nodeId     - Update node progress
POST /progress/branch       - Select branch option

# Tests
GET  /tests/:id             - Get test details
POST /tests/:id/submit      - Submit test attempt

# Posts
GET  /posts                 - List posts
GET  /posts/:slug           - Get post by slug
POST /posts                 - Create post (manager)
PATCH /posts/:id            - Update post (manager)

# Comments
POST /posts/:id/comments    - Add comment
PATCH /comments/:id         - Edit comment
DELETE /comments/:id        - Delete comment

# Search
GET /search                 - Full-text search
```

**Events Published:**
- `progress.node_completed`
- `progress.roadmap_completed`
- `test.passed`
- `achievement.unlocked`
- `user.xp_gained`
- `user.level_up`

### Chat Service (Port 3003)

**Responsibilities:**
- Real-time messaging via WebSocket
- Chat room management
- Message persistence
- Online presence
- Typing indicators

**WebSocket Events:**
```
# Client → Server
message:send     - Send message
message:edit     - Edit message
message:delete   - Delete message
message:read     - Mark as read
typing:start     - Start typing
typing:stop      - Stop typing
room:join        - Join room
room:leave       - Leave room

# Server → Client
message:new      - New message
message:updated  - Message edited
message:deleted  - Message deleted
typing:update    - Typing indicator
user:status      - Online/offline
```

**REST Endpoints:**
```
GET  /rooms              - List user's rooms
POST /rooms/direct       - Create direct room
POST /rooms/group        - Create group room
GET  /rooms/:id/messages - Get message history
```

## Data Flow

### Authentication Flow

```
1. User submits credentials
2. Auth Service validates credentials
3. Auth Service generates JWT + refresh token
4. Refresh token stored in ValKey
5. JWT returned to client (access token)
6. Client stores access token in memory
7. Refresh token set as HTTP-only cookie
```

### Progress Update Flow

```
1. User marks node as completed
2. API Service validates user owns progress
3. API Service updates UserProgress table
4. API Service calculates XP earned
5. API Service updates user XP/level
6. API Service publishes progress.node_completed
7. API Service checks achievement criteria
8. If achievement unlocked, publish achievement.unlocked
9. Response returned to client
10. Other services react to events
```

### Real-time Chat Flow

```
1. Client connects to Chat Service WebSocket
2. Chat Service validates JWT from query param
3. Chat Service adds user to online users set
4. User joins room (sends room:join event)
5. Chat Service subscribes user to room channel
6. When message sent:
   a. Validate message content
   b. Persist to PostgreSQL
   c. Broadcast to room members
7. On disconnect, clean up subscriptions
```

## Database Schema Overview

### User Domain
- `users` - User accounts
- `refresh_tokens` - Active refresh tokens
- `login_streaks` - Daily login tracking

### Roadmap Domain
- `roadmaps` - Roadmap definitions (JSON schema)
- `roadmap_versions` - Version history
- `user_roadmaps` - Custom user roadmaps
- `user_progress` - Node completion status
- `user_branch_selections` - Branch choices

### Test Domain
- `tests` - Test definitions
- `test_attempts` - User attempts and scores

### Content Domain
- `posts` - Blog posts
- `comments` - Post comments
- `post_likes` - Post likes
- `comment_likes` - Comment likes

### Chat Domain
- `chat_rooms` - Chat rooms
- `chat_room_members` - Room membership
- `chat_messages` - Messages

### Gamification Domain
- `achievements` - Achievement definitions
- `user_achievements` - Unlocked achievements
- `xp_transactions` - XP history

## Caching Strategy

| Data Type | Cache Key | TTL | Invalidation |
|-----------|-----------|-----|--------------|
| User | `user:{id}` | 5m | On update |
| Roadmap | `roadmap:{id}` | 10m | On publish |
| Roadmap List | `roadmaps:*` | 5m | On any roadmap change |
| User Progress | `user_progress:{userId}:{roadmapId}` | 2m | On progress update |
| Post | `post:{id}` | 5m | On update |
| Leaderboard | `leaderboard:{type}` | 5m | On XP change |
| Online Users | `online_users` | 30s | On connect/disconnect |

## Search Indices

### Posts Index
```json
{
  "mappings": {
    "properties": {
      "title": { "type": "text", "analyzer": "custom_analyzer" },
      "content": { "type": "text", "analyzer": "custom_analyzer" },
      "tags": { "type": "keyword" },
      "locale": { "type": "keyword" },
      "status": { "type": "keyword" },
      "authorId": { "type": "keyword" },
      "publishedAt": { "type": "date" }
    }
  }
}
```

### Roadmaps Index
```json
{
  "mappings": {
    "properties": {
      "titleEn": { "type": "text" },
      "titleRu": { "type": "text" },
      "descriptionEn": { "type": "text" },
      "descriptionRu": { "type": "text" },
      "type": { "type": "keyword" },
      "isPublished": { "type": "boolean" }
    }
  }
}
```

## Event Bus (RabbitMQ)

### Exchanges
- `devrpg.events` (topic) - Domain events
- `devrpg.commands` (direct) - Service commands
- `devrpg.dlx` (fanout) - Dead letter

### Queues
- `auth.events` - Auth service subscriptions
- `api.events` - API service subscriptions
- `chat.events` - Chat service subscriptions
- `notifications` - Notification processing
- `analytics` - Analytics events

## Monitoring Stack

### Prometheus Metrics
- HTTP request duration
- Request count by endpoint
- Error rates
- Database connection pool
- Cache hit/miss ratio
- Message queue depth

### Grafana Dashboards
- Service overview
- Request latency
- Error rates
- Resource usage
- Business metrics

### ELK Stack
- Application logs (Pino → Logstash)
- Structured JSON format
- Service correlation
- Error tracking

### Parca Profiling
- CPU profiling
- Memory allocation
- Goroutine analysis
- Flame graphs

## Deployment

### Kubernetes Resources

```yaml
# Per service
- Deployment (replicas: 2-5)
- Service (ClusterIP)
- HorizontalPodAutoscaler
- ConfigMap
- Secret

# Infrastructure
- Ingress (nginx)
- PersistentVolumeClaim (PostgreSQL)
- StatefulSet (PostgreSQL, Elasticsearch)
```

### Scaling Strategy

| Service | Min Replicas | Max Replicas | Scale Trigger |
|---------|--------------|--------------|---------------|
| Client | 2 | 10 | CPU > 70% |
| Auth | 2 | 5 | CPU > 70% |
| API | 3 | 10 | CPU > 70%, RPS > 100 |
| Chat | 2 | 8 | Connections > 1000 |
