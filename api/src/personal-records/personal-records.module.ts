import { Module } from '@nestjs/common';
import { WorkoutsModule } from '../workouts/workouts.module';
import { PersonalRecordsController } from './personal-records.controller';

@Module({
  imports: [WorkoutsModule],
  controllers: [PersonalRecordsController],
})
export class PersonalRecordsModule {}
