import { AppConfig } from '@/types/config';

let config: AppConfig | null = null;

export async function loadConfig(): Promise<AppConfig> {
  if (config) return config;
  try {
    const res = await fetch('/config/config.json');
    config = await res.json();
    return config!;
  } catch {
    config = {
      API_BASE_URL: 'http://localhost:8081/api/v1',
      API_KEY: '',
      FRONTEND_VERSION: '1.0.0',
      ENVIRONMENT: 'dev',
    };
    return config;
  }
}

export function getConfig(): AppConfig {
  if (!config) {
    throw new Error('Config not loaded. Call loadConfig() first.');
  }
  return config;
}
