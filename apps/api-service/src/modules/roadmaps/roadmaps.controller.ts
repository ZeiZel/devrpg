import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  ParseIntPipe,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
  ApiResponse,
} from '@nestjs/swagger';
import { Roles, RolesGuard } from '@devrpg/common';
import { RoadmapsService, UpdateRoadmapDto } from './roadmaps.service';

@ApiTags('roadmaps')
@Controller('roadmaps')
export class RoadmapsController {
  constructor(private readonly roadmapsService: RoadmapsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all published roadmaps' })
  @ApiResponse({ status: 200, description: 'List of published roadmaps' })
  findAll(@Query('locale') locale?: string) {
    return this.roadmapsService.findAll(locale);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get roadmap by ID' })
  @ApiParam({ name: 'id', description: 'Roadmap UUID' })
  @ApiResponse({ status: 200, description: 'The roadmap' })
  @ApiResponse({ status: 404, description: 'Roadmap not found' })
  findOne(@Param('id') id: string) {
    return this.roadmapsService.findOne(id);
  }

  @Get(':id/versions')
  @ApiOperation({ summary: 'Get roadmap version history' })
  @ApiParam({ name: 'id', description: 'Roadmap UUID' })
  @ApiResponse({
    status: 200,
    description: 'List of version metadata (id, version, changelog, createdAt)',
  })
  @ApiResponse({ status: 404, description: 'Roadmap not found' })
  getVersions(@Param('id') id: string) {
    return this.roadmapsService.getVersions(id);
  }

  @Get(':id/versions/:version')
  @ApiOperation({ summary: 'Get a specific version of the roadmap schema' })
  @ApiParam({ name: 'id', description: 'Roadmap UUID' })
  @ApiParam({ name: 'version', description: 'Version number', type: Number })
  @ApiResponse({
    status: 200,
    description: 'The roadmap version with full schema',
  })
  @ApiResponse({ status: 404, description: 'Roadmap or version not found' })
  getVersion(
    @Param('id') id: string,
    @Param('version', ParseIntPipe) version: number,
  ) {
    return this.roadmapsService.getVersion(id, version);
  }

  @Post()
  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Create new roadmap (admin only)' })
  @ApiResponse({ status: 201, description: 'Roadmap created successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin role required' })
  create(@Body() createRoadmapDto: any) {
    return this.roadmapsService.create(createRoadmapDto);
  }

  @Put(':id')
  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles('admin')
  @ApiOperation({
    summary: 'Update roadmap (admin only)',
    description:
      'Updates the roadmap. If schema is provided, creates a version snapshot before updating and increments version number.',
  })
  @ApiParam({ name: 'id', description: 'Roadmap UUID' })
  @ApiResponse({
    status: 200,
    description: 'Roadmap updated, version incremented if schema changed',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin role required' })
  @ApiResponse({ status: 404, description: 'Roadmap not found' })
  update(@Param('id') id: string, @Body() updateRoadmapDto: UpdateRoadmapDto) {
    return this.roadmapsService.update(id, updateRoadmapDto);
  }

  @Post(':id/revert/:version')
  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Revert roadmap to a specific version (admin only)',
    description:
      'Creates a snapshot of current state, then restores the schema from the target version. The version number is incremented.',
  })
  @ApiParam({ name: 'id', description: 'Roadmap UUID' })
  @ApiParam({
    name: 'version',
    description: 'Target version number to revert to',
    type: Number,
  })
  @ApiResponse({
    status: 200,
    description:
      'Roadmap reverted successfully. Returns the updated roadmap with new version number.',
  })
  @ApiResponse({
    status: 400,
    description: 'Cannot revert to current or future version',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin role required' })
  @ApiResponse({ status: 404, description: 'Roadmap or version not found' })
  revertToVersion(
    @Param('id') id: string,
    @Param('version', ParseIntPipe) version: number,
  ) {
    return this.roadmapsService.revertToVersion(id, version);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles('admin')
  @ApiOperation({
    summary: 'Delete roadmap (admin only)',
    description: 'Soft deletes by marking the roadmap as deprecated',
  })
  @ApiParam({ name: 'id', description: 'Roadmap UUID' })
  @ApiResponse({
    status: 200,
    description: 'Roadmap marked as deprecated',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin role required' })
  @ApiResponse({ status: 404, description: 'Roadmap not found' })
  remove(@Param('id') id: string) {
    return this.roadmapsService.remove(id);
  }

  // ============================================
  // BRANCH ENDPOINTS
  // ============================================

  @Get(':id/branches')
  @ApiOperation({
    summary: 'Get available branches for a roadmap',
    description:
      'Returns the branch configurations that allow users to choose different learning paths (e.g., React vs Vue vs Angular)',
  })
  @ApiParam({ name: 'id', description: 'Roadmap UUID' })
  @ApiResponse({
    status: 200,
    description:
      'List of branch configurations with keys, options, and affected nodes',
  })
  @ApiResponse({ status: 404, description: 'Roadmap not found' })
  getBranches(@Param('id') id: string) {
    return this.roadmapsService.getBranches(id);
  }

  @Get(':id/nodes')
  @ApiOperation({
    summary: 'Get roadmap nodes with optional branch filtering',
    description:
      'Returns nodes filtered by branch selection. If no branch query param is provided, returns all non-deprecated nodes. Use branch=option format (e.g., branch=react) to filter.',
  })
  @ApiParam({ name: 'id', description: 'Roadmap UUID' })
  @ApiQuery({
    name: 'branch',
    required: false,
    description:
      'Branch option to filter by (e.g., "react", "vue"). Can specify multiple using comma separation or multiple query params.',
    example: 'react',
  })
  @ApiResponse({
    status: 200,
    description:
      'List of roadmap nodes, filtered by branch selection if provided',
  })
  @ApiResponse({ status: 404, description: 'Roadmap not found' })
  getNodes(
    @Param('id') id: string,
    @Query('branch') branch?: string | string[],
  ) {
    // If no branch selection, return all nodes
    if (!branch) {
      return this.roadmapsService.getNodes(id);
    }

    // Parse branch selections into a record
    // Handle both single value and array (multiple query params)
    const branchSelections: Record<string, string> = {};
    const branches = Array.isArray(branch) ? branch : [branch];

    for (const b of branches) {
      // Support format like "framework=react" or just "react"
      if (b.includes('=')) {
        const [key, value] = b.split('=');
        branchSelections[key] = value;
      } else {
        // If no key specified, use the value as both key and value
        // This is useful for simple single-branch roadmaps
        branchSelections[b] = b;
      }
    }

    return this.roadmapsService.getNodes(id, branchSelections);
  }
}
