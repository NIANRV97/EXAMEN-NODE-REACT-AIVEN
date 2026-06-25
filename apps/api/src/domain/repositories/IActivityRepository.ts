import { Activity } from '../entities/Activity.js';
import { ActivityStatus } from '../enums/ActivityStatus.js';

export type CreateActivityData = {
  userId: number;
  activity: string;
  status: ActivityStatus;
  date: Date;
};

export type UpdateActivityData = {
  userId: number;
  activity: string;
  status: ActivityStatus;
  date?: Date;
};

export type CreateSagaLogData = {
  activityId?: number;
  step: string;
  status: 'STARTED' | 'COMPLETED' | 'COMPENSATED' | 'FAILED';
  message?: string;
};

export interface IActivityRepository {
  create(data: CreateActivityData): Promise<Activity>;
  list(): Promise<Activity[]>;
  findById(id: number): Promise<Activity | null>;
  update(id: number, data: UpdateActivityData): Promise<Activity>;
  updateStatus(id: number, status: ActivityStatus): Promise<Activity>;
  delete(id: number): Promise<void>;
  createSagaLog(data: CreateSagaLogData): Promise<void>;
}
