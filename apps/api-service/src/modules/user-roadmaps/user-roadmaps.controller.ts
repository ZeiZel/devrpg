import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiParam,
  ApiResponse,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser, ZodValidate } from '@devrpg/common';
import {
  CreateUserRoadmapRequestSchema,
  UpdateUserRoadmapRequestSchema,
  type CreateUserRoadmapRequest,
  type UpdateUserRoadmapRequest,
} from '@devrpg/contracts';
import type { AuthUser } from '@devrpg/types';
import { UserRoadmapsService } from './user-roadmaps.service';

@ApiTags('user-roadmaps')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('user-roadmaps')
export class UserRoadmapsController {
  constructor(private readonly userRoadmapsService: UserRoadmapsService) {}

  @Get()
  @ApiOperation({ summary: "Get current user's custom roadmaps" })
  @ApiResponse({
    status: 200,
    description: 'List of user custom roadmaps',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  getUserRoadmaps(@CurrentUser() user: AuthUser) {
    return this.userRoadmapsService.getUserRoadmaps(user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific user roadmap' })
  @ApiParam({ name: 'id', description: 'User roadmap UUID' })
  @ApiResponse({
    status: 200,
    description: 'The user roadmap',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Not your roadmap' })
  @ApiResponse({ status: 404, description: 'User roadmap not found' })
  getOne(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.userRoadmapsService.getOne(id, user.id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new custom roadmap' })
  @ApiResponse({
    status: 201,
    description: 'User roadmap created successfully',
  })
  @ApiResponse({ status: 400, description: 'Invalid request body' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  create(
    @CurrentUser() user: AuthUser,
    @Body(ZodValidate(CreateUserRoadmapRequestSchema))
    dto: CreateUserRoadmapRequest,
  ) {
    return this.userRoadmapsService.create(user.id, {
      title: dto.title,
      description: dto.description,
      schema: dto.schema,
      isPublic: dto.isPublic,
    });
  }

  @Post('fork/:roadmapId')
  @ApiOperation({ summary: 'Fork an official roadmap' })
  @ApiParam({ name: 'roadmapId', description: 'Official roadmap UUID to fork' })
  @ApiResponse({
    status: 201,
    description: 'Official roadmap forked successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Official roadmap not found' })
  fork(
    @CurrentUser() user: AuthUser,
    @Param('roadmapId') roadmapId: string,
  ) {
    return this.userRoadmapsService.fork(user.id, roadmapId);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a custom roadmap' })
  @ApiParam({ name: 'id', description: 'User roadmap UUID' })
  @ApiResponse({
    status: 200,
    description: 'User roadmap updated successfully',
  })
  @ApiResponse({ status: 400, description: 'Invalid request body' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Not your roadmap' })
  @ApiResponse({ status: 404, description: 'User roadmap not found' })
  update(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
    @Body(ZodValidate(UpdateUserRoadmapRequestSchema))
    dto: UpdateUserRoadmapRequest,
  ) {
    return this.userRoadmapsService.update(id, user.id, {
      title: dto.title,
      description: dto.description,
      schema: dto.schema,
      isPublic: dto.isPublic,
    });
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a custom roadmap' })
  @ApiParam({ name: 'id', description: 'User roadmap UUID' })
  @ApiResponse({
    status: 204,
    description: 'User roadmap deleted successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Not your roadmap' })
  @ApiResponse({ status: 404, description: 'User roadmap not found' })
  delete(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.userRoadmapsService.delete(id, user.id);
  }
}
