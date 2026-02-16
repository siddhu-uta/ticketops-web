import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Clock, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { StatusBadge, PriorityBadge } from '@/components/TicketBadges';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { TicketCommentsSection } from '@/components/TicketComments';
import { ticketService } from '@/services/ticket.service';
import { useToast } from '@/hooks/use-toast';
import type { Ticket, TicketStatus } from '@/types/ticket';
import { format } from 'date-fns';

const STATUSES: TicketStatus[] = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];

export default function TicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    ticketService.getTicket(id)
      .then(setTicket)
      .catch((e: any) => toast({ title: 'Error', description: e.message, variant: 'destructive' }))
      .finally(() => setLoading(false));
  }, [id, toast]);

  const handleStatusChange = async (newStatus: string) => {
    if (!id || !ticket) return;
    setUpdatingStatus(true);
    try {
      const updated = await ticketService.updateStatus(id, { status: newStatus as TicketStatus });
      setTicket(updated);
      toast({ title: 'Status updated', description: `Ticket is now ${newStatus.replace('_', ' ')}` });
    } catch (e: any) {
      toast({ title: 'Error', description: e.message, variant: 'destructive' });
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!ticket) {
    return (
      <div className="flex flex-col items-center py-16 text-muted-foreground">
        <p className="text-lg font-medium">Ticket not found</p>
        <Button variant="outline" className="mt-4" asChild>
          <Link to="/tickets">Back to Tickets</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Button variant="ghost" size="sm" asChild>
        <Link to="/tickets"><ArrowLeft className="mr-1 h-4 w-4" /> Back to Tickets</Link>
      </Button>

      <Card>
        <CardHeader className="space-y-4">
          <div className="flex items-start justify-between gap-4">
            <CardTitle className="text-xl leading-tight">{ticket.title}</CardTitle>
            <div className="flex items-center gap-2 shrink-0">
              <StatusBadge status={ticket.status} />
              <PriorityBadge priority={ticket.priority} />
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-sm text-foreground whitespace-pre-wrap">{ticket.description}</p>

          <Separator />

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <User className="h-4 w-4" />
              <span>Created by <span className="font-medium text-foreground">{ticket.createdBy}</span></span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>{format(new Date(ticket.createdAt), 'MMM d, yyyy h:mm a')}</span>
            </div>
          </div>

          <Separator />

          {/* Status Update */}
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium">Update Status:</span>
            <Select value={ticket.status} onValueChange={handleStatusChange} disabled={updatingStatus}>
              <SelectTrigger className="w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>{s.replace('_', ' ')}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Comments */}
      <TicketCommentsSection ticketId={id!} />
    </div>
  );
}
