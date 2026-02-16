import { useState, useEffect, useCallback } from 'react';
import { Send, MessageSquare, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ticketService } from '@/services/ticket.service';
import { useToast } from '@/hooks/use-toast';
import type { TicketComment } from '@/types/ticket';
import { format } from 'date-fns';

export function TicketCommentsSection({ ticketId }: { ticketId: string }) {
  const { toast } = useToast();
  const [comments, setComments] = useState<TicketComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [author, setAuthor] = useState('');

  const fetchComments = useCallback(async () => {
    try {
      const data = await ticketService.getComments(ticketId);
      setComments(data);
    } catch (e: any) {
      toast({ title: 'Error loading comments', description: e.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [ticketId, toast]);

  useEffect(() => { fetchComments(); }, [fetchComments]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !author.trim()) return;
    setSubmitting(true);
    try {
      await ticketService.addComment(ticketId, { comment: commentText.trim(), createdBy: author.trim() });
      setCommentText('');
      fetchComments();
      toast({ title: 'Comment added' });
    } catch (e: any) {
      toast({ title: 'Error', description: e.message, variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <MessageSquare className="h-5 w-5" />
          Comments {!loading && `(${comments.length})`}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Comment list */}
        {comments.length === 0 && !loading ? (
          <p className="text-sm text-muted-foreground text-center py-4">No comments yet</p>
        ) : (
          <div className="space-y-3">
            {comments.map((c) => (
              <div key={c.id} className="rounded-lg border bg-muted/30 p-3 space-y-1">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="flex items-center gap-1 font-medium text-foreground">
                    <User className="h-3 w-3" /> {c.createdBy}
                  </span>
                  <span>{format(new Date(c.createdAt), 'MMM d, yyyy h:mm a')}</span>
                </div>
                <p className="text-sm">{c.comment}</p>
              </div>
            ))}
          </div>
        )}

        {/* Add comment */}
        <form onSubmit={handleSubmit} className="space-y-3 pt-2 border-t">
          <Textarea
            placeholder="Write a comment…"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            rows={3}
          />
          <div className="flex items-center gap-3">
            <Input
              placeholder="Your name"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              className="max-w-[200px]"
            />
            <Button type="submit" size="sm" disabled={!commentText.trim() || !author.trim() || submitting}>
              <Send className="mr-1 h-3 w-3" /> {submitting ? 'Sending…' : 'Send'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
