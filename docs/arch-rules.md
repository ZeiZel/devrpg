# DevRPG - Architecture Rules

## General Principles

### AR-1: Separation of Concerns

- Each microservice owns its domain and data
- Services communicate via events (RabbitMQ) for async operations
- HTTP calls for synchronous requests between services
- Shared contracts (Zod schemas) define API boundaries

### AR-2: Single Responsibility

- Each module/class has one reason to change
- Controllers handle HTTP concerns only
- Services contain business logic
- Repositories handle data access

### AR-3: Dependency Direction

- Dependencies point inward (toward domain)
- Domain layer has no external dependencies
- Application layer depends on domain
- Infrastructure depends on application

---

## Backend Rules

### BR-1: NestJS Modules

- One module per feature/domain
- Modules export only what's needed
- Use `@Global()` sparingly (only for cross-cutting concerns)
- Prefer dependency injection over direct imports

### BR-2: Controllers

```typescript
// ✅ Good: Thin controller, delegates to service
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.usersService.findById(id);
  }
}

// ❌ Bad: Business logic in controller
@Controller('users')
export class UsersController {
  @Get(':id')
  async findOne(@Param('id') id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException();
    return user;
  }
}
```

### BR-3: Services

- Services are stateless
- Use constructor injection for dependencies
- Throw domain-specific exceptions
- Return DTOs, not Prisma models

### BR-4: Error Handling

```typescript
// Use NestJS built-in exceptions
throw new NotFoundException('User not found');
throw new BadRequestException('Invalid email format');
throw new UnauthorizedException('Invalid credentials');
throw new ForbiddenException('Insufficient permissions');
```

### BR-5: Validation

- Use Zod schemas from `@devrpg/contracts`
- Validate at controller level with `ZodValidationPipe`
- Never trust client input

```typescript
@Post()
async create(@Body(ZodValidate(CreateUserSchema)) dto: CreateUserRequest) {
  return this.usersService.create(dto);
}
```

### BR-6: Database Access

- Use Prisma exclusively for database operations
- Wrap transactions with `executeInTransaction`
- Index frequently queried columns
- Use `select` to fetch only needed fields

```typescript
// ✅ Good: Select only needed fields
const user = await this.prisma.user.findUnique({
  where: { id },
  select: { id: true, email: true, username: true },
});

// ❌ Bad: Fetch everything
const user = await this.prisma.user.findUnique({ where: { id } });
```

### BR-7: Caching Strategy

- Cache read-heavy, rarely-changing data
- Use cache keys from `@devrpg/constants`
- Invalidate on write operations
- Set appropriate TTL

```typescript
// Pattern: Cache-aside
async findById(id: string): Promise<User> {
  const cached = await this.cache.get<User>(`user:${id}`);
  if (cached) return cached;

  const user = await this.prisma.user.findUnique({ where: { id } });
  if (user) {
    await this.cache.set(`user:${id}`, user, CACHE_TTL.USER);
  }
  return user;
}
```

### BR-8: Event Publishing

- Publish events for cross-service communication
- Events are fire-and-forget
- Include correlation IDs for tracing
- Use event names from `@devrpg/constants`

```typescript
await this.messaging.publish(EVENTS.USER_REGISTERED, {
  userId: user.id,
  email: user.email,
});
```

---

## Frontend Rules

### FR-1: Feature-Sliced Design

```
src/
├── app/           # App initialization, routing, providers
├── pages/         # Page components (Next.js app router)
├── widgets/       # Complex UI blocks (Header, Sidebar)
├── features/      # User interactions (LoginForm, CreatePost)
├── entities/      # Business entities (User, Roadmap)
├── shared/        # Reusable code (UI kit, API, lib)
```

### FR-2: State Management

- Use RTK for global state
- Use RTK Query for server state
- Local state with `useState` for component-specific data
- Avoid prop drilling; use context for cross-cutting state

### FR-3: API Calls

- All API calls through RTK Query
- Define endpoints in `shared/api`
- Use tags for cache invalidation

```typescript
export const usersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getUser: builder.query<User, string>({
      query: (id) => `/users/${id}`,
      providesTags: (_, __, id) => [{ type: 'User', id }],
    }),
  }),
});
```

### FR-4: Component Structure

```typescript
// ✅ Good: Separation of concerns
export const UserCard = ({ userId }: Props) => {
  const { data: user, isLoading } = useGetUserQuery(userId);

  if (isLoading) return <Skeleton />;
  if (!user) return null;

  return <UserCardView user={user} />;
};

// UserCardView is a pure presentation component
const UserCardView = ({ user }: { user: User }) => (
  <Card>
    <Avatar src={user.avatarUrl} />
    <Text>{user.username}</Text>
  </Card>
);
```

### FR-5: Styling

- Use Ant Design components as base
- SCSS modules for custom styles
- Follow BEM naming in SCSS
- Theme variables in `shared/styles`

### FR-6: Internationalization

- All user-facing text through i18n
- Locale files per feature
- Use `useTranslation` hook

```typescript
const { t } = useTranslation('auth');
return <Button>{t('login.submit')}</Button>;
```

---

## API Design Rules

### AD-1: Response Format

```typescript
// Success response
{
  "success": true,
  "data": { ... }
}

// Error response
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "User not found"
  }
}
```

### AD-2: Pagination

```typescript
// Request
GET /posts?page=1&limit=20

// Response
{
  "success": true,
  "data": [...],
  "meta": {
    "total": 100,
    "page": 1,
    "limit": 20,
    "totalPages": 5
  }
}
```

### AD-3: Naming Conventions

- Endpoints: plural nouns (`/users`, `/posts`)
- Actions: HTTP verbs (`GET`, `POST`, `PATCH`, `DELETE`)
- Nested resources: `/users/:id/progress`
- Query params: camelCase (`sortBy`, `filterStatus`)

---

## Security Rules

### SR-1: Authentication

- JWT access tokens (1h expiry)
- HTTP-only refresh tokens (7d expiry)
- Token rotation on refresh
- Blacklist revoked tokens

### SR-2: Authorization

- Check roles with `@Roles()` decorator
- Check ownership in service layer
- Never expose internal IDs in URLs if possible

### SR-3: Input Validation

- Validate all inputs with Zod
- Sanitize HTML content
- Limit request body size
- Rate limit sensitive endpoints

---

## Testing Rules

### TR-1: Unit Tests

- Test services in isolation
- Mock external dependencies
- Cover edge cases and errors

### TR-2: Integration Tests

- Test API endpoints end-to-end
- Use test database
- Clean up data after tests

### TR-3: Coverage

- Minimum 70% code coverage
- 100% coverage for critical paths (auth, payments)
