import { Activity as PrismaActivity } from '@prisma/client';
import { Activity } from '../../domain/entities/Activity.js';
import { ActivityStatus } from '../../domain/enums/ActivityStatus.js';
import {
  CreateActivityData,
  CreateSagaLogData,
  IActivityRepository,
  UpdateActivityData,
} from '../../domain/repositories/IActivityRepository.js';
import { prisma } from '../database/prismaClient.js';

export class PrismaActivityRepository implements IActivityRepository {
  async create(data: CreateActivityData): Promise<Activity> {
    const activity = await prisma.activity.create({
      data: {
        userId: data.userId,
        activity: data.activity,
        status: data.status,
        date: data.date,
      },
    });

    return this.toDomain(activity);
  }

  async list(): Promise<Activity[]> {
    const activities = await prisma.activity.findMany({
      orderBy: { date: 'desc' },
    });

    return activities.map((activity) => this.toDomain(activity));
  }

  async findById(id: number): Promise<Activity | null> {
    const activity = await prisma.activity.findUnique({ where: { id } });
    return activity ? this.toDomain(activity) : null;
  }

  async update(id: number, data: UpdateActivityData): Promise<Activity> {
    const activity = await prisma.activity.update({
      where: { id },
      data: {
        userId: data.userId,
        activity: data.activity,
        status: data.status,
        ...(data.date ? { date: data.date } : {}),
      },
    });

    return this.toDomain(activity);
  }

  async updateStatus(id: number, status: ActivityStatus): Promise<Activity> {
    const activity = await prisma.activity.update({
      where: { id },
      data: { status },
    });

    return this.toDomain(activity);
  }

  async delete(id: number): Promise<void> {
    // Eliminamos primero los saga logs asociados para respetar la FK
    // (la relación está definida con onDelete: SetNull, pero como Prisma
    // no aplica SetNull automáticamente al usar delete sin relación, lo
    // hacemos explícito). Luego borramos la actividad.
    await prisma.activitySagaLog.deleteMany({ where: { activityId: id } });
    await prisma.activity.delete({ where: { id } });
  }

  async createSagaLog(data: CreateSagaLogData): Promise<void> {
    await prisma.activitySagaLog.create({
      data: {
        activityId: data.activityId,
        step: data.step,
        status: data.status,
        message: data.message,
      },
    });
  }

  private toDomain(activity: PrismaActivity): Activity {
    return new Activity(
      activity.id,
      activity.userId,
      activity.activity,
      activity.status as ActivityStatus,
      activity.date,
    );
  }
}
