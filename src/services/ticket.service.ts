import { api } from './api';
import type {
  Ticket,
  TicketCreateRequest,
  StatusUpdateRequest,
  PageResponse,
  TicketComment,
  CommentCreateRequest,
  TicketFilters,
} from '@/types/ticket';

export const ticketService = {
  getTickets(page = 0, size = 10, filters?: TicketFilters): Promise<PageResponse<Ticket>> {
    const params = new URLSearchParams({ page: String(page), size: String(size) });
    if (filters?.status) params.set('status', filters.status);
    if (filters?.priority) params.set('priority', filters.priority);
    if (filters?.search) params.set('search', filters.search);
    return api.get(`/tickets?${params}`);
  },

  getTicket(id: string): Promise<Ticket> {
    return api.get(`/tickets/${id}`);
  },

  createTicket(req: TicketCreateRequest): Promise<Ticket> {
    return api.post('/tickets', req);
  },

  updateTicket(id: string, ticket: Partial<Ticket>): Promise<Ticket> {
    return api.put(`/tickets/${id}`, ticket);
  },

  updateStatus(id: string, req: StatusUpdateRequest): Promise<Ticket> {
    return api.patch(`/tickets/${id}/status`, req);
  },

  deleteTicket(id: string): Promise<void> {
    return api.delete(`/tickets/${id}`);
  },

  getComments(ticketId: string): Promise<TicketComment[]> {
    return api.get(`/tickets/${ticketId}/comments`);
  },

  addComment(ticketId: string, req: CommentCreateRequest): Promise<TicketComment> {
    return api.post(`/tickets/${ticketId}/comments`, req);
  },
};
