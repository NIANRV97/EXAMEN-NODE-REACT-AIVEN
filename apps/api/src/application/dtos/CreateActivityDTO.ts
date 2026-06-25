import { ActivityStatus } from '../../domain/enums/ActivityStatus.js';

export type CreateActivityDTO = {
  userId: number;
  activity: string;
  status?: ActivityStatus;
  date?: Date;
};
