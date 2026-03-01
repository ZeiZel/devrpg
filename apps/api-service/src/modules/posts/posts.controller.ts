import { Controller, Get, Post, Put, Delete, Param, Body, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PostsService } from './posts.service';

@ApiTags('posts')
@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all published posts' })
  findAll(
    @Query('locale') locale?: string,
    @Query('nodeId') nodeId?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.postsService.findAll({ locale, nodeId, page, limit });
  }

  @Get('search')
  @ApiOperation({ summary: 'Search posts' })
  search(@Query('q') query: string, @Query('locale') locale?: string) {
    return this.postsService.search(query, locale);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get post by ID' })
  findOne(@Param('id') id: string) {
    return this.postsService.findOne(id);
  }

  @Get(':id/comments')
  @ApiOperation({ summary: 'Get post comments' })
  getComments(@Param('id') id: string) {
    return this.postsService.getComments(id);
  }

  @Post(':id/comments')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Add comment to post' })
  addComment(
    @Param('id') id: string,
    @Body() body: { userId: string; content: string },
  ) {
    return this.postsService.addComment(id, body.userId, body.content);
  }

  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create new post (manager/admin only)' })
  create(@Body() createPostDto: any) {
    return this.postsService.create(createPostDto);
  }

  @Put(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update post (manager/admin only)' })
  update(@Param('id') id: string, @Body() updatePostDto: any) {
    return this.postsService.update(id, updatePostDto);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete post (admin only)' })
  remove(@Param('id') id: string) {
    return this.postsService.remove(id);
  }

  @Post(':id/like')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Like a post' })
  like(@Param('id') id: string, @Body() body: { userId: string }) {
    return this.postsService.like(id, body.userId);
  }
}
