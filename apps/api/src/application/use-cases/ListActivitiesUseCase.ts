import { Activity } from '../../domain/entities/Activity.js';
import { IActivityRepository } from '../../domain/repositories/IActivityRepository.js';

export class ListActivitiesUseCase {
  constructor(private readonly repository: IActivityRepository) {}

  async execute(): Promise<Activity[]> {
    return this.repository.list();
  }
}
