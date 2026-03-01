import { Controller, Get, Post, Put, Delete, Param, Body, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RoadmapsService } from './roadmaps.service';

@ApiTags('roadmaps')
@Controller('roadmaps')
export class RoadmapsController {
  constructor(private readonly roadmapsService: RoadmapsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all published roadmaps' })
  findAll(@Query('locale') locale?: string) {
    return this.roadmapsService.findAll(locale);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get roadmap by ID' })
  findOne(@Param('id') id: string) {
    return this.roadmapsService.findOne(id);
  }

  @Get(':id/versions')
  @ApiOperation({ summary: 'Get roadmap version history' })
  getVersions(@Param('id') id: string) {
    return this.roadmapsService.getVersions(id);
  }

  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create new roadmap (admin only)' })
  create(@Body() createRoadmapDto: any) {
    return this.roadmapsService.create(createRoadmapDto);
  }

  @Put(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update roadmap (admin only)' })
  update(@Param('id') id: string, @Body() updateRoadmapDto: any) {
    return this.roadmapsService.update(id, updateRoadmapDto);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete roadmap (admin only)' })
  remove(@Param('id') id: string) {
    return this.roadmapsService.remove(id);
  }
}
