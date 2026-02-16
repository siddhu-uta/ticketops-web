import { AppConfig } from '@/types/config';

let config: AppConfig | null = null;

export async function loadConfig(): Promise<AppConfig> {
  if (config) return config;
  try {
    const res = await fetch('/assets/config/config.json');
    config = await res.json();
    return config!;
  } catch {
    config = {
      API_BASE_URL: 'http://localhost:8080',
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
