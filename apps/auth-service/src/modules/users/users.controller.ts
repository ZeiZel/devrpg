import {
  Controller,
  Get,
  Patch,
  Body,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiOkResponse,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import {
  UpdateUserProfileRequestSchema,
  ChangePasswordRequestSchema,
  type UpdateUserProfileRequest,
  type ChangePasswordRequest,
} from '@devrpg/contracts';
import { CurrentUser, ZodValidate } from '@devrpg/common';
import type { AuthUser } from '@devrpg/types';
import { UsersService } from './users.service';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiOkResponse({ description: 'User profile' })
  async getMe(@CurrentUser() user: AuthUser) {
    return this.usersService.findById(user.id);
  }

  @Patch('me')
  @ApiOperation({ summary: 'Update current user profile' })
  @ApiOkResponse({ description: 'Profile updated' })
  async updateMe(
    @CurrentUser() user: AuthUser,
    @Body(ZodValidate(UpdateUserProfileRequestSchema)) dto: UpdateUserProfileRequest,
  ) {
    return this.usersService.updateProfile(user.id, dto);
  }

  @Patch('me/password')
  @ApiOperation({ summary: 'Change password' })
  @ApiOkResponse({ description: 'Password changed' })
  async changePassword(
    @CurrentUser() user: AuthUser,
    @Body(ZodValidate(ChangePasswordRequestSchema)) dto: ChangePasswordRequest,
  ) {
    await this.usersService.changePassword(user.id, dto);
    return { message: 'Password changed successfully' };
  }
}
