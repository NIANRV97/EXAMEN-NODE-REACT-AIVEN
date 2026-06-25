import { Request, Response } from 'express';
import { z } from 'zod';
import { ActivityStatus } from '../../domain/enums/ActivityStatus.js';
import { PrismaActivityRepository } from '../../infrastructure/repositories/PrismaActivityRepository.js';
import { CreateActivityUseCase } from '../../application/use-cases/CreateActivityUseCase.js';
import { ListActivitiesUseCase } from '../../application/use-cases/ListActivitiesUseCase.js';
import { UpdateActivityUseCase } from '../../application/use-cases/UpdateActivityUseCase.js';
import { UpdateActivityStatusUseCase } from '../../application/use-cases/UpdateActivityStatusUseCase.js';
import { DeleteActivityUseCase } from '../../application/use-cases/DeleteActivityUseCase.js';
import { RegisterActivitySaga } from '../../application/sagas/RegisterActivitySaga.js';
import { AppError } from '../../shared/errors/AppError.js';

const createActivitySchema = z.object({
  userId: z.number().int().positive(),
  activity: z.string().min(3).max(255),
  status: z.nativeEnum(ActivityStatus).optional(),
  date: z.coerce.date().optional(),
});

const updateStatusSchema = z.object({
  status: z.nativeEnum(ActivityStatus),
});

const updateActivitySchema = z.object({
  userId: z.number().int().positive(),
  activity: z.string().trim().min(3).max(255),
  status: z.nativeEnum(ActivityStatus),
  date: z.coerce.date().optional(),
});

export class ActivityController {
  private readonly repository = new PrismaActivityRepository();
  private readonly createUseCase = new CreateActivityUseCase(this.repository);
  private readonly listUseCase = new ListActivitiesUseCase(this.repository);
  private readonly updateUseCase = new UpdateActivityUseCase(this.repository);
  private readonly updateStatusUseCase = new UpdateActivityStatusUseCase(this.repository);
  private readonly deleteUseCase = new DeleteActivityUseCase(this.repository);
  private readonly registerActivitySaga = new RegisterActivitySaga(
    this.createUseCase,
    this.repository,
  );

  async create(request: Request, response: Response) {
    const input = createActivitySchema.parse(request.body);
    const activity = await this.registerActivitySaga.execute(input);

    return response.status(201).json(activity);
  }

  async list(_request: Request, response: Response) {
    const activities = await this.listUseCase.execute();
    return response.json(activities);
  }

  async findById(request: Request, response: Response) {
    const id = this.parseId(request.params.id);
    const activity = await this.repository.findById(id);

    if (!activity) {
      throw new AppError('Actividad no encontrada', 404);
    }

    return response.json(activity);
  }

  async update(request: Request, response: Response) {
    const id = this.parseId(request.params.id);
    const input = updateActivitySchema.parse(request.body);
    const activity = await this.updateUseCase.execute(id, input);

    return response.json(activity);
  }

  async updateStatus(request: Request, response: Response) {
    const id = this.parseId(request.params.id);
    const { status } = updateStatusSchema.parse(request.body);
    const activity = await this.updateStatusUseCase.execute(id, status);

    return response.json(activity);
  }

  async delete(request: Request, response: Response) {
    const id = this.parseId(request.params.id);
    await this.deleteUseCase.execute(id);
    return response.status(204).send();
  }

  private parseId(raw: string): number {
    const id = Number(raw);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError('Id inválido', 400);
    }
    return id;
  }
}
