import { IActivityRepository } from '../../domain/repositories/IActivityRepository.js';
import { AppError } from '../../shared/errors/AppError.js';

export class DeleteActivityUseCase {
  constructor(private readonly repository: IActivityRepository) {}

  async execute(id: number): Promise<void> {
    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new AppError('Actividad no encontrada', 404);
    }
    await this.repository.delete(id);
  }
}
