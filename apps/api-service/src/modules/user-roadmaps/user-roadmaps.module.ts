import { Module } from '@nestjs/common';
import { UserRoadmapsController } from './user-roadmaps.controller';
import { UserRoadmapsService } from './user-roadmaps.service';

@Module({
  controllers: [UserRoadmapsController],
  providers: [UserRoadmapsService],
  exports: [UserRoadmapsService],
})
export class UserRoadmapsModule {}
