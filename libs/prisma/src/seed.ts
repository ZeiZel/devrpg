import { PrismaClient, UserRole, Locale, RoadmapType, PostStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@devrpg.dev' },
    update: {},
    create: {
      email: 'admin@devrpg.dev',
      username: 'admin',
      passwordHash: adminPassword,
      role: UserRole.admin,
      locale: Locale.en,
      isEmailVerified: true,
      xp: 1000,
      level: 5,
    },
  });
  console.log(`✓ Admin user: ${admin.email}`);

  // Create manager user
  const managerPassword = await bcrypt.hash('manager123', 10);
  const manager = await prisma.user.upsert({
    where: { email: 'manager@devrpg.dev' },
    update: {},
    create: {
      email: 'manager@devrpg.dev',
      username: 'manager',
      passwordHash: managerPassword,
      role: UserRole.manager,
      locale: Locale.en,
      isEmailVerified: true,
      xp: 500,
      level: 3,
    },
  });
  console.log(`✓ Manager user: ${manager.email}`);

  // Create test user
  const userPassword = await bcrypt.hash('user123', 10);
  const testUser = await prisma.user.upsert({
    where: { email: 'user@devrpg.dev' },
    update: {},
    create: {
      email: 'user@devrpg.dev',
      username: 'testuser',
      passwordHash: userPassword,
      role: UserRole.user,
      locale: Locale.en,
      isEmailVerified: true,
      xp: 100,
      level: 2,
    },
  });
  console.log(`✓ Test user: ${testUser.email}`);

  // Create sample Frontend roadmap
  const frontendRoadmap = await prisma.roadmap.upsert({
    where: { type_version: { type: RoadmapType.frontend, version: 1 } },
    update: {},
    create: {
      type: RoadmapType.frontend,
      version: 1,
      isPublished: true,
      schema: {
        id: '00000000-0000-0000-0000-000000000001',
        type: 'frontend',
        version: 1,
        locale: {
          en: {
            title: 'Frontend Developer Roadmap',
            description: 'Learn to become a modern frontend developer',
          },
          ru: {
            title: 'Путь Frontend-разработчика',
            description: 'Научитесь быть современным frontend-разработчиком',
          },
        },
        groups: [
          {
            id: 'basics',
            order: 1,
            locale: { en: 'Basics', ru: 'Основы' },
            color: '#4CAF50',
          },
          {
            id: 'frameworks',
            order: 2,
            locale: { en: 'Frameworks', ru: 'Фреймворки' },
            color: '#2196F3',
          },
        ],
        modules: [
          {
            id: 'html-css',
            groupId: 'basics',
            order: 1,
            locale: { en: 'HTML & CSS', ru: 'HTML и CSS' },
          },
          {
            id: 'javascript',
            groupId: 'basics',
            order: 2,
            locale: { en: 'JavaScript', ru: 'JavaScript' },
          },
          {
            id: 'framework-choice',
            groupId: 'frameworks',
            order: 1,
            locale: { en: 'Framework', ru: 'Фреймворк' },
          },
        ],
        nodes: [
          {
            id: 'html-basics',
            groupId: 'basics',
            moduleId: 'html-css',
            type: 'topic',
            dependencies: [],
            locale: {
              en: { title: 'HTML Basics', description: 'Learn HTML fundamentals' },
              ru: { title: 'Основы HTML', description: 'Изучите основы HTML' },
            },
            order: 1,
          },
          {
            id: 'css-basics',
            groupId: 'basics',
            moduleId: 'html-css',
            type: 'topic',
            dependencies: ['html-basics'],
            locale: {
              en: { title: 'CSS Basics', description: 'Learn CSS fundamentals' },
              ru: { title: 'Основы CSS', description: 'Изучите основы CSS' },
            },
            order: 2,
          },
          {
            id: 'js-basics',
            groupId: 'basics',
            moduleId: 'javascript',
            type: 'topic',
            dependencies: ['css-basics'],
            locale: {
              en: { title: 'JavaScript Basics', description: 'Learn JavaScript fundamentals' },
              ru: { title: 'Основы JavaScript', description: 'Изучите основы JavaScript' },
            },
            order: 1,
          },
          {
            id: 'framework-branch',
            groupId: 'frameworks',
            moduleId: 'framework-choice',
            type: 'branch_point',
            dependencies: ['js-basics'],
            branchKey: 'framework',
            locale: {
              en: { title: 'Choose a Framework', description: 'Select React, Vue, or Angular' },
              ru: { title: 'Выберите фреймворк', description: 'Выберите React, Vue или Angular' },
            },
            order: 1,
          },
        ],
        branches: [
          {
            key: 'framework',
            options: ['react', 'vue', 'angular'],
            affectsNodes: ['framework-branch'],
            locale: {
              en: { label: 'Framework', description: 'Choose your framework' },
              ru: { label: 'Фреймворк', description: 'Выберите фреймворк' },
            },
          },
        ],
      },
    },
  });
  console.log(`✓ Frontend roadmap created`);

  // Create version snapshot
  await prisma.roadmapVersion.upsert({
    where: { roadmapId_version: { roadmapId: frontendRoadmap.id, version: 1 } },
    update: {},
    create: {
      roadmapId: frontendRoadmap.id,
      version: 1,
      schema: frontendRoadmap.schema,
      changelog: 'Initial version',
    },
  });
  console.log(`✓ Roadmap version snapshot created`);

  // Create sample achievements
  const achievements = [
    {
      code: 'FIRST_STEPS',
      xpReward: 10,
      locale: {
        en: { name: 'First Steps', description: 'Complete your first topic', iconUrl: '/icons/first-steps.svg' },
        ru: { name: 'Первые шаги', description: 'Завершите первую тему', iconUrl: '/icons/first-steps.svg' },
      },
      criteria: { type: 'nodes_completed', count: 1 },
    },
    {
      code: 'PATHFINDER',
      xpReward: 50,
      locale: {
        en: { name: 'Pathfinder', description: 'Complete 10 topics', iconUrl: '/icons/pathfinder.svg' },
        ru: { name: 'Следопыт', description: 'Завершите 10 тем', iconUrl: '/icons/pathfinder.svg' },
      },
      criteria: { type: 'nodes_completed', count: 10 },
    },
    {
      code: 'TEST_MASTER',
      xpReward: 25,
      locale: {
        en: { name: 'Test Master', description: 'Pass your first test', iconUrl: '/icons/test-master.svg' },
        ru: { name: 'Мастер тестов', description: 'Сдайте первый тест', iconUrl: '/icons/test-master.svg' },
      },
      criteria: { type: 'tests_passed', count: 1 },
    },
    {
      code: 'STREAK_7',
      xpReward: 30,
      locale: {
        en: { name: 'Week Warrior', description: 'Login 7 days in a row', iconUrl: '/icons/streak.svg' },
        ru: { name: 'Недельный воин', description: 'Входите 7 дней подряд', iconUrl: '/icons/streak.svg' },
      },
      criteria: { type: 'login_streak', count: 7 },
    },
  ];

  for (const achievement of achievements) {
    await prisma.achievement.upsert({
      where: { code: achievement.code },
      update: {},
      create: achievement,
    });
  }
  console.log(`✓ ${achievements.length} achievements created`);

  // Create sample post
  const post = await prisma.post.upsert({
    where: { slug: 'welcome-to-devrpg' },
    update: {},
    create: {
      authorId: admin.id,
      locale: Locale.en,
      title: 'Welcome to DevRPG!',
      slug: 'welcome-to-devrpg',
      content: `
# Welcome to DevRPG!

DevRPG is a gamified platform for learning technology roadmaps. Here's how to get started:

1. **Choose a Roadmap** - Pick a technology path that interests you
2. **Progress Through Topics** - Complete topics to earn XP
3. **Take Tests** - Prove your knowledge and unlock achievements
4. **Connect with Others** - Join the community and share your journey

Good luck on your learning adventure! 🚀
      `.trim(),
      excerpt: 'Get started with DevRPG - the gamified learning platform',
      status: PostStatus.published,
      tags: ['welcome', 'getting-started'],
      publishedAt: new Date(),
    },
  });
  console.log(`✓ Welcome post created`);

  console.log('✅ Database seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
