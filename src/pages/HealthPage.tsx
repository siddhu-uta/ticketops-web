import { useState } from 'react';
import { RefreshCw, CheckCircle, XCircle, Globe, Server, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { healthService, type HealthStatus, type VersionInfo } from '@/services/health.service';
import { getConfig } from '@/services/config.service';

function maskUrl(url: string): string {
  try {
    const u = new URL(url);
    return `${u.protocol}//${u.hostname.slice(0, 4)}***`;
  } catch {
    return '***';
  }
}

interface HealthState {
  backendHealth: HealthStatus | null;
  backendVersion: VersionInfo | null;
  backendError: string | null;
}

export default function HealthPage() {
  const config = getConfig();
  const [loading, setLoading] = useState(false);
  const [state, setState] = useState<HealthState>({
    backendHealth: null,
    backendVersion: null,
    backendError: null,
  });

  const checkHealth = async () => {
    setLoading(true);
    try {
      const [health, version] = await Promise.allSettled([
        healthService.getBackendHealth(),
        healthService.getBackendVersion(),
      ]);
      setState({
        backendHealth: health.status === 'fulfilled' ? health.value : null,
        backendVersion: version.status === 'fulfilled' ? version.value : null,
        backendError: health.status === 'rejected' ? (health.reason?.message || 'Unreachable') : null,
      });
    } finally {
      setLoading(false);
    }
  };

  const isUp = state.backendHealth?.status === 'UP';

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Health Dashboard</h1>
          <p className="text-sm text-muted-foreground">Monitor frontend and backend status</p>
        </div>
        <Button onClick={checkHealth} disabled={loading} variant="outline">
          <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Checking…' : 'Check Health'}
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Frontend */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Globe className="h-4 w-4 text-primary" />
              Frontend
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Status</span>
              <span className="flex items-center gap-1 text-success font-medium">
                <CheckCircle className="h-4 w-4" /> UP
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Version</span>
              <span className="font-mono text-xs">{config.FRONTEND_VERSION}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Environment</span>
              <span className="font-mono text-xs">{config.ENVIRONMENT}</span>
            </div>
          </CardContent>
        </Card>

        {/* Backend */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Server className="h-4 w-4 text-primary" />
              Backend
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {state.backendHealth === null && !state.backendError ? (
              <p className="text-muted-foreground text-center py-2">Click "Check Health" to test</p>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Status</span>
                  {isUp ? (
                    <span className="flex items-center gap-1 text-success font-medium">
                      <CheckCircle className="h-4 w-4" /> UP
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-destructive font-medium">
                      <XCircle className="h-4 w-4" /> {state.backendError || 'DOWN'}
                    </span>
                  )}
                </div>
                {state.backendVersion && (
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Version</span>
                    <span className="font-mono text-xs">{state.backendVersion.version || JSON.stringify(state.backendVersion)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">API URL</span>
                  <span className="font-mono text-xs">{maskUrl(config.API_BASE_URL)}</span>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="border-dashed">
        <CardContent className="flex items-start gap-3 py-4">
          <Info className="h-4 w-4 text-muted-foreground mt-0.5" />
          <p className="text-xs text-muted-foreground">
            Runtime configuration is loaded from <code className="bg-muted px-1 rounded">/assets/config/config.json</code>.
            In Docker deployments, environment variables are injected at container startup via the entrypoint script.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
