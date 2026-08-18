export type ObstacleEntityState = 'ACTIVE' | 'TRIGGERED' | 'POOLED';

export interface ObstacleEntity {
  instanceId: string;
  state: ObstacleEntityState;
}
