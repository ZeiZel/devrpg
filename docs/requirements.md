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

### FR-7: Gamification - Core Systems

#### FR-7.1: Experience & Leveling System

- **FR-7.1.1**: Users earn XP for various activities (completing nodes, passing tests, daily login, achievements)
- **FR-7.1.2**: Global level system with exponential XP curve (Level 1: 100 XP, Level 2: 250 XP, ..., Level 100: 1,000,000 XP)
- **FR-7.1.3**: Separate skill levels per branch (Frontend, Backend, Management, Operations)
- **FR-7.1.4**: Branch XP is earned from roadmaps/tests within that branch
- **FR-7.1.5**: Module completion grants bonus XP multiplier (1.5x for full module)
- **FR-7.1.6**: Level-up triggers celebration animation and rewards
- **FR-7.1.7**: Progress bar always visible at bottom of screen (global XP + current branch XP)

#### FR-7.2: Achievement System

- **FR-7.2.1**: Achievements are categorized: Progress, Tests, Social, Collection, Combat, Special
- **FR-7.2.2**: Achievement tiers: Bronze, Silver, Gold, Platinum, Diamond
- **FR-7.2.3**: Achievements grant XP, currency (Gold), and exclusive items

**Progress Achievements:**
- First Steps: Complete your first node
- Branch Pioneer: Complete your first branch (React/Vue/Angular)
- Module Master: Complete an entire module
- Path Completion: Complete a full roadmap path
- 50 Modules Club: Complete 50 modules
- Century: Complete 100 nodes
- Perfectionist: Complete all nodes in a roadmap

**Test Achievements:**
- First Blood: Pass your first test
- Five for Five: Pass 5 tests
- Test Veteran: Pass 10 tests
- Branch Scholar: Pass all tests in one branch
- Perfect Score: Get 100% on any test
- Speed Runner: Complete a test in under 50% of time limit
- Flawless Victory: Pass 10 tests in a row without failing

**Social Achievements:**
- First Friend: Add your first friend
- Social Butterfly: Have 10 friends
- Mentor: Help someone complete their first node (via chat)
- Community Star: Get 100 likes on posts/comments
- Trader: Complete your first marketplace transaction

**Collection Achievements:**
- Collector: Own 10 unique items
- Rare Hunter: Own a rare item
- Epic Collector: Own 5 epic items
- Legendary: Own a legendary item
- Fashionista: Own 20 cosmetic items

**Combat Achievements:**
- Monster Slayer: Defeat 100 monsters
- Boss Hunter: Defeat your first boss
- Elite Killer: Defeat 10 elite monsters
- Raid Champion: Complete a raid battle
- Combo Master: Achieve a 10x combo streak

#### FR-7.3: Character System

- **FR-7.3.1**: Character creation during registration (choose class: Developer, Designer, DevOps, Manager)
- **FR-7.3.2**: Base appearance customization: body type, hair, face, skin tone
- **FR-7.3.3**: Starter equipment based on class choice
- **FR-7.3.4**: Character stats: Intelligence, Focus, Creativity, Endurance (affect combat bonuses)
- **FR-7.3.5**: Character window shows: avatar, stats, equipped items, level, XP
- **FR-7.3.6**: Cosmetic slots: Head, Body, Legs, Weapon, Accessory, Pet, Background, Frame
- **FR-7.3.7**: Characters are displayed in community/leaderboard/chat

#### FR-7.4: Item & Equipment System

- **FR-7.4.1**: Item rarities: Common (60%), Uncommon (25%), Rare (10%), Epic (4%), Legendary (1%)
- **FR-7.4.2**: Item types: Cosmetics (skins, frames), Equipment (stat boosts), Consumables (XP boosts)
- **FR-7.4.3**: Items have level requirements
- **FR-7.4.4**: Equipment provides bonuses: +XP%, +Gold%, +Combat Power, +Drop Rate
- **FR-7.4.5**: Items can be enhanced/upgraded using materials
- **FR-7.4.6**: Set bonuses for collecting matching equipment pieces
- **FR-7.4.7**: Technology-themed items (React Shield, Angular Blade, Vue Staff, etc.)

#### FR-7.5: Currency & Economy

- **FR-7.5.1**: Primary currency: Gold (earned from activities, combat, achievements)
- **FR-7.5.2**: Premium currency: Gems (optional purchase, also earnable via achievements)
- **FR-7.5.3**: Skill Points: Earned per level, spent on perk tree
- **FR-7.5.4**: Materials: Dropped from combat, used for crafting/upgrading
- **FR-7.5.5**: Currency display always visible in UI header

#### FR-7.6: Marketplace System

- **FR-7.6.1**: Users can list items for sale (set Gold price)
- **FR-7.6.2**: Marketplace fee: 5% of sale price
- **FR-7.6.3**: Search/filter by: item type, rarity, price range, stats
- **FR-7.6.4**: Auction system for rare items (24h/48h/72h durations)
- **FR-7.6.5**: Price history graphs for popular items
- **FR-7.6.6**: Transaction history and notifications
- **FR-7.6.7**: Trade offers between users (item-for-item or item-for-gold)

#### FR-7.7: Combat System (Test Battles)

- **FR-7.7.1**: During tests, combat window appears alongside questions
- **FR-7.7.2**: Each correct answer deals damage to the monster
- **FR-7.7.3**: Wrong answers allow monster to attack (lose HP/combo)
- **FR-7.7.4**: Combo system: consecutive correct answers multiply damage (2x, 3x, 5x, 10x)
- **FR-7.7.5**: Critical hits on fast answers (within 25% of time limit)
- **FR-7.7.6**: Monster defeated = loot drop (Gold, Materials, Items)
- **FR-7.7.7**: Monster HP scales with test difficulty

**Monster Types:**
- Regular: Standard enemies per question
- Elite: Appear on difficult questions (better drops)
- Mini-Boss: Appear at module completion tests
- Boss: Appear at branch/roadmap completion tests

#### FR-7.8: Boss System

- **FR-7.8.1**: Bosses appear at major milestones (module end, branch end, roadmap end)
- **FR-7.8.2**: Boss fights require multiple correct answers to defeat
- **FR-7.8.3**: Bosses have phases with increasing difficulty
- **FR-7.8.4**: Boss mechanics: enrage timer, healing if too many wrong answers
- **FR-7.8.5**: Boss loot: guaranteed rare+ item, large XP/Gold rewards
- **FR-7.8.6**: Weekly World Bosses: community events where all users contribute damage
- **FR-7.8.7**: Boss kill achievements and leaderboards

**Boss Examples:**
- The Legacy Code Golem (JavaScript basics boss)
- CSS Chaos Hydra (CSS module boss)
- Redux Overlord (State management boss)
- The Production Bug (Full frontend path boss)
- The Merge Conflict Dragon (Git module boss)

#### FR-7.9: Perk System (Skill Trees)

- **FR-7.9.1**: Skill points earned every level (1 per level, bonus at milestones)
- **FR-7.9.2**: Four main perk trees matching branches: Frontend, Backend, Management, Operations
- **FR-7.9.3**: Each tree has 100+ perks organized in tiers
- **FR-7.9.4**: Perk tiers unlock at specific global levels (Tier 1: Lv1, Tier 2: Lv10, Tier 3: Lv25, etc.)
- **FR-7.9.5**: Perks provide passive bonuses (XP boost, item drop rate, combat power, etc.)
- **FR-7.9.6**: Ultimate perks at tree end require full path completion
- **FR-7.9.7**: Respec available (costs Gold or Gems)

**Perk Categories per Tree:**
- Combat Perks: Damage, HP, Combo multipliers
- Learning Perks: XP bonuses, faster completion
- Fortune Perks: Better drops, more Gold
- Social Perks: Friend bonuses, community rewards
- Mastery Perks: Branch-specific bonuses

#### FR-7.10: Daily & Weekly Systems

- **FR-7.10.1**: Daily login rewards (escalating over 30 days, then resets)
- **FR-7.10.2**: Daily quests: Complete 3 nodes, Pass 1 test, Win 5 battles
- **FR-7.10.3**: Weekly challenges: Complete a module, Defeat a boss, Trade on marketplace
- **FR-7.10.4**: Login streaks: 7-day, 30-day, 100-day milestones with exclusive rewards
- **FR-7.10.5**: Rested XP bonus after being offline (max 3 days accumulation)

#### FR-7.11: Leaderboards & Rankings

- **FR-7.11.1**: Global XP leaderboard (all-time, monthly, weekly)
- **FR-7.11.2**: Branch-specific leaderboards
- **FR-7.11.3**: Combat power rankings
- **FR-7.11.4**: Achievement point rankings
- **FR-7.11.5**: Guild/Team leaderboards (future feature)
- **FR-7.11.6**: Seasonal rankings with exclusive rewards

#### FR-7.12: UI Requirements

- **FR-7.12.1**: Persistent progress bar at screen bottom (XP to next level)
- **FR-7.12.2**: Character portrait in header with level badge
- **FR-7.12.3**: Currency display (Gold, Gems) in header
- **FR-7.12.4**: Achievement unlock notifications (toast + animation)
- **FR-7.12.5**: Level-up celebration overlay
- **FR-7.12.6**: Combat results summary after each test
- **FR-7.12.7**: Loot drop animations (items falling, rarity glow effects)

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
