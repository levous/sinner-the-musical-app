export * from '@sinner/shared-types';

export interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
}