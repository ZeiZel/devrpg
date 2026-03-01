import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiParam,
  ApiResponse,
  ApiBody,
} from '@nestjs/swagger';
import {
  ProgressService,
  SetBranchSelectionDto,
} from './progress.service';
import type { NodeProgressStatus } from '@devrpg/contracts';

/**
 * DTO for updating node status
 */
interface UpdateNodeStatusDto {
  status: NodeProgressStatus;
  notes?: string;
}

@ApiTags('progress')
@ApiBearerAuth()
@Controller('progress')
export class ProgressController {
  constructor(private readonly progressService: ProgressService) {}

  @Get('user/:userId')
  @ApiOperation({ summary: 'Get user progress for all roadmaps' })
  @ApiParam({ name: 'userId', description: 'User UUID' })
  @ApiResponse({ status: 200, description: 'List of user progress entries' })
  getUserProgress(@Param('userId') userId: string) {
    return this.progressService.getUserProgress(userId);
  }

  @Get('user/:userId/roadmap/:roadmapId')
  @ApiOperation({
    summary: 'Get user progress for specific roadmap',
    description:
      'Returns progress filtered by user branch selections. Includes completion stats for relevant nodes only.',
  })
  @ApiParam({ name: 'userId', description: 'User UUID' })
  @ApiParam({ name: 'roadmapId', description: 'Roadmap UUID' })
  @ApiResponse({
    status: 200,
    description: 'Roadmap progress with branch selections and completion stats',
  })
  @ApiResponse({ status: 404, description: 'Roadmap not found' })
  getRoadmapProgress(
    @Param('userId') userId: string,
    @Param('roadmapId') roadmapId: string,
  ) {
    return this.progressService.getRoadmapProgress(userId, roadmapId);
  }

  @Get('user/:userId/roadmap/:roadmapId/filtered')
  @ApiOperation({
    summary: 'Get detailed filtered progress',
    description:
      'Returns detailed progress for each node, filtered by branch selections. Includes node metadata and status.',
  })
  @ApiParam({ name: 'userId', description: 'User UUID' })
  @ApiParam({ name: 'roadmapId', description: 'Roadmap UUID' })
  @ApiResponse({
    status: 200,
    description: 'Detailed node progress filtered by branch selections',
  })
  @ApiResponse({ status: 404, description: 'Roadmap not found' })
  getFilteredProgress(
    @Param('userId') userId: string,
    @Param('roadmapId') roadmapId: string,
  ) {
    return this.progressService.getFilteredProgress(userId, roadmapId);
  }

  @Put('user/:userId/roadmap/:roadmapId/node/:nodeId')
  @ApiOperation({ summary: 'Update node status' })
  @ApiParam({ name: 'userId', description: 'User UUID' })
  @ApiParam({ name: 'roadmapId', description: 'Roadmap UUID' })
  @ApiParam({ name: 'nodeId', description: 'Node ID from roadmap schema' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        status: {
          type: 'string',
          enum: ['not_started', 'in_progress', 'completed', 'skipped'],
        },
        notes: { type: 'string' },
      },
      required: ['status'],
    },
  })
  @ApiResponse({ status: 200, description: 'Node status updated' })
  @ApiResponse({ status: 404, description: 'Roadmap or node not found' })
  updateNodeStatus(
    @Param('userId') userId: string,
    @Param('roadmapId') roadmapId: string,
    @Param('nodeId') nodeId: string,
    @Body() body: UpdateNodeStatusDto,
  ) {
    return this.progressService.updateNodeStatus(
      userId,
      roadmapId,
      nodeId,
      body.status,
      body.notes,
    );
  }

  @Post('user/:userId/roadmap/:roadmapId/node/:nodeId/complete')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Mark node as completed' })
  @ApiParam({ name: 'userId', description: 'User UUID' })
  @ApiParam({ name: 'roadmapId', description: 'Roadmap UUID' })
  @ApiParam({ name: 'nodeId', description: 'Node ID from roadmap schema' })
  @ApiResponse({ status: 200, description: 'Node marked as completed' })
  @ApiResponse({ status: 404, description: 'Roadmap or node not found' })
  completeNode(
    @Param('userId') userId: string,
    @Param('roadmapId') roadmapId: string,
    @Param('nodeId') nodeId: string,
  ) {
    return this.progressService.completeNode(userId, roadmapId, nodeId);
  }

  @Get('stats/:userId')
  @ApiOperation({ summary: 'Get user progress statistics' })
  @ApiParam({ name: 'userId', description: 'User UUID' })
  @ApiResponse({ status: 200, description: 'User progress statistics' })
  getStats(@Param('userId') userId: string) {
    return this.progressService.getStats(userId);
  }

  // ============================================
  // BRANCH SELECTION ENDPOINTS
  // ============================================

  @Post('user/:userId/roadmap/:roadmapId/branch')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Set branch selection',
    description:
      'Sets a branch selection for a user on a specific roadmap. This determines which nodes are visible in their learning path.',
  })
  @ApiParam({ name: 'userId', description: 'User UUID' })
  @ApiParam({ name: 'roadmapId', description: 'Roadmap UUID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        branchKey: {
          type: 'string',
          description: 'The branch key (e.g., "framework")',
        },
        selection: {
          type: 'string',
          description: 'The selected option (e.g., "react", "vue", "angular")',
        },
      },
      required: ['branchKey', 'selection'],
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Branch selection saved successfully',
  })
  @ApiResponse({ status: 400, description: 'Invalid branch key or selection' })
  @ApiResponse({ status: 404, description: 'Roadmap not found' })
  setBranchSelection(
    @Param('userId') userId: string,
    @Param('roadmapId') roadmapId: string,
    @Body() body: SetBranchSelectionDto,
  ) {
    return this.progressService.setBranchSelection(userId, roadmapId, body);
  }

  @Get('user/:userId/roadmap/:roadmapId/branch')
  @ApiOperation({
    summary: 'Get all branch selections',
    description:
      'Returns all branch selections for a user on a specific roadmap.',
  })
  @ApiParam({ name: 'userId', description: 'User UUID' })
  @ApiParam({ name: 'roadmapId', description: 'Roadmap UUID' })
  @ApiResponse({
    status: 200,
    description: 'List of branch selections',
  })
  getBranchSelections(
    @Param('userId') userId: string,
    @Param('roadmapId') roadmapId: string,
  ) {
    return this.progressService.getBranchSelections(userId, roadmapId);
  }

  @Get('user/:userId/roadmap/:roadmapId/branch/:branchKey')
  @ApiOperation({
    summary: 'Get specific branch selection',
    description: 'Returns a specific branch selection for a user.',
  })
  @ApiParam({ name: 'userId', description: 'User UUID' })
  @ApiParam({ name: 'roadmapId', description: 'Roadmap UUID' })
  @ApiParam({ name: 'branchKey', description: 'Branch key' })
  @ApiResponse({
    status: 200,
    description: 'Branch selection details',
  })
  getBranchSelection(
    @Param('userId') userId: string,
    @Param('roadmapId') roadmapId: string,
    @Param('branchKey') branchKey: string,
  ) {
    return this.progressService.getBranchSelection(userId, roadmapId, branchKey);
  }

  @Delete('user/:userId/roadmap/:roadmapId/branch/:branchKey')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete branch selection',
    description: 'Removes a branch selection for a user.',
  })
  @ApiParam({ name: 'userId', description: 'User UUID' })
  @ApiParam({ name: 'roadmapId', description: 'Roadmap UUID' })
  @ApiParam({ name: 'branchKey', description: 'Branch key' })
  @ApiResponse({
    status: 204,
    description: 'Branch selection deleted',
  })
  deleteBranchSelection(
    @Param('userId') userId: string,
    @Param('roadmapId') roadmapId: string,
    @Param('branchKey') branchKey: string,
  ) {
    return this.progressService.deleteBranchSelection(
      userId,
      roadmapId,
      branchKey,
    );
  }
}
