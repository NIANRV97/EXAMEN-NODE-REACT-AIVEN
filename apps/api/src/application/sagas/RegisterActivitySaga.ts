import { CreateActivityDTO } from '../dtos/CreateActivityDTO.js';
import { CreateActivityUseCase } from '../use-cases/CreateActivityUseCase.js';
import { Activity } from '../../domain/entities/Activity.js';
import { ActivityStatus } from '../../domain/enums/ActivityStatus.js';
import { IActivityRepository } from '../../domain/repositories/IActivityRepository.js';

export class RegisterActivitySaga {
  constructor(
    private readonly createActivityUseCase: CreateActivityUseCase,
    private readonly repository: IActivityRepository,
  ) {}

  async execute(input: CreateActivityDTO): Promise<Activity> {
    let createdActivity: Activity | null = null;

    try {
      await this.repository.createSagaLog({
        step: 'START_REGISTER_ACTIVITY',
        status: 'STARTED',
        message: 'Saga iniciada',
      });

      createdActivity = await this.createActivityUseCase.execute(input);

      await this.repository.createSagaLog({
        activityId: createdActivity.id,
        step: 'CREATE_ACTIVITY',
        status: 'COMPLETED',
        message: 'Actividad registrada correctamente',
      });

      return createdActivity;
    } catch (error) {
      if (createdActivity) {
        await this.repository.updateStatus(createdActivity.id, ActivityStatus.Initiated);
        await this.repository.createSagaLog({
          activityId: createdActivity.id,
          step: 'COMPENSATE_ACTIVITY',
          status: 'COMPENSATED',
          message: 'Se aplicó compensación básica',
        });
      }

      await this.repository.createSagaLog({
        activityId: createdActivity?.id,
        step: 'REGISTER_ACTIVITY_FAILED',
        status: 'FAILED',
        message: error instanceof Error ? error.message : 'Error no controlado',
      });

      throw error;
    }
  }
}
