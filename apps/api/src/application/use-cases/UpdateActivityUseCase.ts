import { UpdateActivityDTO } from '../dtos/UpdateActivityDTO.js';
import { Activity } from '../../domain/entities/Activity.js';
import { IActivityRepository } from '../../domain/repositories/IActivityRepository.js';
import { AppError } from '../../shared/errors/AppError.js';

export class UpdateActivityUseCase {
  constructor(private readonly repository: IActivityRepository) {}

  async execute(id: number, input: UpdateActivityDTO): Promise<Activity> {
    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new AppError('Actividad no encontrada', 404);
    }

    return this.repository.update(id, input);
  }
}
