import { Module } from '@nestjs/common';
import { PersonalRecordsService } from './personal-records.service';
import { WorkoutsController } from './workouts.controller';
import { WorkoutsService } from './workouts.service';

@Module({
  controllers: [WorkoutsController],
  providers: [WorkoutsService, PersonalRecordsService],
  exports: [PersonalRecordsService],
})
export class WorkoutsModule {}
