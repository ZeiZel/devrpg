import { Controller, Get, Post, Put, Delete, Param, Body, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { TestsService } from './tests.service';

@ApiTags('tests')
@Controller('tests')
export class TestsController {
  constructor(private readonly testsService: TestsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all tests' })
  findAll(@Query('nodeId') nodeId?: string) {
    return this.testsService.findAll(nodeId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get test by ID' })
  findOne(@Param('id') id: string) {
    return this.testsService.findOne(id);
  }

  @Get(':id/questions')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get test questions for taking the test' })
  getQuestions(@Param('id') id: string) {
    return this.testsService.getQuestions(id);
  }

  @Post(':id/submit')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Submit test answers' })
  submitTest(
    @Param('id') id: string,
    @Body() body: { userId: string; answers: Record<string, string> },
  ) {
    return this.testsService.submitTest(id, body.userId, body.answers);
  }

  @Get(':id/attempts/:userId')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get user test attempts' })
  getUserAttempts(@Param('id') id: string, @Param('userId') userId: string) {
    return this.testsService.getUserAttempts(id, userId);
  }

  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create new test (admin only)' })
  create(@Body() createTestDto: any) {
    return this.testsService.create(createTestDto);
  }

  @Put(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update test (admin only)' })
  update(@Param('id') id: string, @Body() updateTestDto: any) {
    return this.testsService.update(id, updateTestDto);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete test (admin only)' })
  remove(@Param('id') id: string) {
    return this.testsService.remove(id);
  }
}
