export type SnackEntityState = 'POOLED' | 'ACTIVE' | 'COLLECTED';

export interface SnackEntity {
  instanceId: string;
  state: SnackEntityState;
}
