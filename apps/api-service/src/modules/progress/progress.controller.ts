import { Controller, Get, Post, Put, Param, Body, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ProgressService } from './progress.service';

@ApiTags('progress')
@ApiBearerAuth()
@Controller('progress')
export class ProgressController {
  constructor(private readonly progressService: ProgressService) {}

  @Get('user/:userId')
  @ApiOperation({ summary: 'Get user progress for all roadmaps' })
  getUserProgress(@Param('userId') userId: string) {
    return this.progressService.getUserProgress(userId);
  }

  @Get('user/:userId/roadmap/:roadmapId')
  @ApiOperation({ summary: 'Get user progress for specific roadmap' })
  getRoadmapProgress(
    @Param('userId') userId: string,
    @Param('roadmapId') roadmapId: string,
  ) {
    return this.progressService.getRoadmapProgress(userId, roadmapId);
  }

  @Post('node/:nodeId/complete')
  @ApiOperation({ summary: 'Mark node as completed' })
  completeNode(
    @Param('nodeId') nodeId: string,
    @Body() body: { userId: string },
  ) {
    return this.progressService.completeNode(body.userId, nodeId);
  }

  @Put('node/:nodeId/status')
  @ApiOperation({ summary: 'Update node status' })
  updateNodeStatus(
    @Param('nodeId') nodeId: string,
    @Body() body: { userId: string; status: string },
  ) {
    return this.progressService.updateNodeStatus(body.userId, nodeId, body.status);
  }

  @Get('stats/:userId')
  @ApiOperation({ summary: 'Get user progress statistics' })
  getStats(@Param('userId') userId: string) {
    return this.progressService.getStats(userId);
  }
}
