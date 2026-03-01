import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '@devrpg/database';
import { MessagingService } from '@devrpg/messaging';

@Injectable()
export class TestsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly messaging: MessagingService,
  ) {}

  async findAll(nodeId?: string) {
    return this.prisma.test.findMany({
      where: nodeId ? { nodeId } : undefined,
      include: {
        node: true,
      },
    });
  }

  async findOne(id: string) {
    const test = await this.prisma.test.findUnique({
      where: { id },
      include: {
        node: true,
      },
    });

    if (!test) {
      throw new NotFoundException(`Test ${id} not found`);
    }

    return test;
  }

  async getQuestions(id: string) {
    const test = await this.findOne(id);

    // Return questions without correct answers
    const questions = (test.questions as any[]).map((q: any) => ({
      id: q.id,
      question: q.question,
      options: q.options,
      type: q.type,
    }));

    return {
      testId: test.id,
      title: test.titleEn,
      timeLimit: test.timeLimit,
      passingScore: test.passingScore,
      questions,
    };
  }

  async submitTest(
    testId: string,
    userId: string,
    answers: Record<string, string>,
  ) {
    const test = await this.findOne(testId);
    const questions = test.questions as any[];

    // Calculate score
    let correctAnswers = 0;
    for (const question of questions) {
      if (answers[question.id] === question.correctAnswer) {
        correctAnswers++;
      }
    }

    const score = Math.round((correctAnswers / questions.length) * 100);
    const isPassed = score >= test.passingScore;

    // Create test attempt
    const attempt = await this.prisma.testAttempt.create({
      data: {
        userId,
        testId,
        answers: answers as any,
        score,
        isPassed,
        startedAt: new Date(),
        completedAt: new Date(),
      },
    });

    // If passed, mark node as completed and award XP
    if (isPassed) {
      // TODO: Publish event for progress update and XP
      // await this.messaging.publish('test.passed', { userId, testId, nodeId: test.nodeId, xp: test.xpReward });
    }

    return {
      attemptId: attempt.id,
      score,
      isPassed,
      passingScore: test.passingScore,
      xpEarned: isPassed ? test.xpReward : 0,
    };
  }

  async getUserAttempts(testId: string, userId: string) {
    return this.prisma.testAttempt.findMany({
      where: {
        testId,
        userId,
      },
      orderBy: {
        completedAt: 'desc',
      },
    });
  }

  async create(createTestDto: any) {
    return this.prisma.test.create({
      data: createTestDto,
    });
  }

  async update(id: string, updateTestDto: any) {
    return this.prisma.test.update({
      where: { id },
      data: updateTestDto,
    });
  }

  async remove(id: string) {
    return this.prisma.test.delete({
      where: { id },
    });
  }
}
