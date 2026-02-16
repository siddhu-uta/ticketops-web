import { api } from './api';

export interface HealthStatus {
  status: string;
}

export interface VersionInfo {
  version?: string;
  [key: string]: unknown;
}

export const healthService = {
  getBackendHealth(): Promise<HealthStatus> {
    return api.get('/actuator/health');
  },
  getBackendVersion(): Promise<VersionInfo> {
    return api.get('/api/version');
  },
};
