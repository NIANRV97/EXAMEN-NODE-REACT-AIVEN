import { ActivityStatus } from '../enums/ActivityStatus.js';

export class Activity {
  constructor(
    public readonly id: number,
    public readonly userId: number,
    public readonly activity: string,
    public readonly status: ActivityStatus,
    public readonly date: Date,
  ) {}
}
