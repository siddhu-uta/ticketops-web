import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ticketService } from '@/services/ticket.service';
import { useToast } from '@/hooks/use-toast';
import type { TicketPriority } from '@/types/ticket';

const PRIORITIES: TicketPriority[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

export default function TicketCreatePage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: '' as string,
    createdBy: '',
  });

  const errors = {
    title: form.title.length > 200 ? 'Max 200 characters' : '',
    description: form.description.length > 2000 ? 'Max 2000 characters' : '',
  };

  const isValid =
    form.title.trim() !== '' &&
    form.description.trim() !== '' &&
    form.priority !== '' &&
    form.createdBy.trim() !== '' &&
    !errors.title &&
    !errors.description;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    setSubmitting(true);
    try {
      const ticket = await ticketService.createTicket({
        title: form.title.trim(),
        description: form.description.trim(),
        priority: form.priority as TicketPriority,
        createdBy: form.createdBy.trim(),
      });
      toast({ title: 'Ticket created', description: `Ticket "${ticket.title}" was created.` });
      navigate(`/tickets/${ticket.id}`);
    } catch (e: any) {
      toast({ title: 'Error creating ticket', description: e.message, variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" asChild>
          <Link to="/tickets"><ArrowLeft className="mr-1 h-4 w-4" /> Back</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create New Ticket</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                placeholder="Brief summary of the issue"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                maxLength={200}
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                {errors.title ? <span className="text-destructive">{errors.title}</span> : <span />}
                <span>{form.title.length}/200</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                placeholder="Detailed description of the issue…"
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                rows={5}
                maxLength={2000}
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                {errors.description ? <span className="text-destructive">{errors.description}</span> : <span />}
                <span>{form.description.length}/2000</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Priority *</Label>
                <Select value={form.priority} onValueChange={(v) => setForm((f) => ({ ...f, priority: v }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    {PRIORITIES.map((p) => (
                      <SelectItem key={p} value={p}>{p}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="createdBy">Your Name *</Label>
                <Input
                  id="createdBy"
                  placeholder="e.g. john.doe"
                  value={form.createdBy}
                  onChange={(e) => setForm((f) => ({ ...f, createdBy: e.target.value }))}
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" type="button" asChild>
                <Link to="/tickets">Cancel</Link>
              </Button>
              <Button type="submit" disabled={!isValid || submitting}>
                {submitting ? 'Creating…' : 'Create Ticket'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
