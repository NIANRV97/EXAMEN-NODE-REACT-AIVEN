import { ActivityStatus } from '../../domain/enums/ActivityStatus.js';

export type UpdateActivityDTO = {
  userId: number;
  activity: string;
  status: ActivityStatus;
  date?: Date;
};
