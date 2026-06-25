import { CreateActivityDTO } from '../dtos/CreateActivityDTO.js';
import { Activity } from '../../domain/entities/Activity.js';
import { ActivityStatus } from '../../domain/enums/ActivityStatus.js';
import { IActivityRepository } from '../../domain/repositories/IActivityRepository.js';

export class CreateActivityUseCase {
  constructor(private readonly repository: IActivityRepository) {}

  async execute(input: CreateActivityDTO): Promise<Activity> {
    return this.repository.create({
      userId: input.userId,
      activity: input.activity,
      status: input.status ?? ActivityStatus.Initiated,
      date: input.date ?? new Date(),
    });
  }
}
