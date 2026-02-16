import { TicketStatus, TicketPriority } from '@/types/ticket';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const statusConfig: Record<TicketStatus, { label: string; className: string }> = {
  OPEN: { label: 'Open', className: 'bg-status-open/15 text-status-open border-status-open/30' },
  IN_PROGRESS: { label: 'In Progress', className: 'bg-status-in-progress/15 text-status-in-progress border-status-in-progress/30' },
  RESOLVED: { label: 'Resolved', className: 'bg-status-resolved/15 text-status-resolved border-status-resolved/30' },
  CLOSED: { label: 'Closed', className: 'bg-status-closed/15 text-status-closed border-status-closed/30' },
};

const priorityConfig: Record<TicketPriority, { label: string; className: string }> = {
  LOW: { label: 'Low', className: 'bg-priority-low/15 text-priority-low border-priority-low/30' },
  MEDIUM: { label: 'Medium', className: 'bg-priority-medium/15 text-priority-medium border-priority-medium/30' },
  HIGH: { label: 'High', className: 'bg-priority-high/15 text-priority-high border-priority-high/30' },
  CRITICAL: { label: 'Critical', className: 'bg-priority-critical/15 text-priority-critical border-priority-critical/30' },
};

export function StatusBadge({ status }: { status: TicketStatus }) {
  const c = statusConfig[status];
  return <Badge variant="outline" className={cn('font-medium text-xs', c.className)}>{c.label}</Badge>;
}

export function PriorityBadge({ priority }: { priority: TicketPriority }) {
  const c = priorityConfig[priority];
  return <Badge variant="outline" className={cn('font-medium text-xs', c.className)}>{c.label}</Badge>;
}
