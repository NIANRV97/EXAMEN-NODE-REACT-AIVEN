import { Activity } from '../../domain/entities/Activity.js';
import { ActivityStatus } from '../../domain/enums/ActivityStatus.js';
import { IActivityRepository } from '../../domain/repositories/IActivityRepository.js';
import { AppError } from '../../shared/errors/AppError.js';

export class UpdateActivityStatusUseCase {
  constructor(private readonly repository: IActivityRepository) {}

  async execute(id: number, status: ActivityStatus): Promise<Activity> {
    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new AppError('Actividad no encontrada', 404);
    }

    return this.repository.updateStatus(id, status);
  }
}
