import client from './client';

export async function getTickets(filters = {}) {
  const { data } = await client.get('/tickets', {
    params: {
      search: filters.search || undefined,
      status: filters.status || undefined,
      category: filters.category || undefined,
      priority: filters.priority || undefined,
      page: filters.page || 1,
      pageSize: filters.pageSize || 10,
    },
  });
  return data;
}

export async function getTicketById(id) {
  const { data } = await client.get(`/tickets/${id}`);
  return data;
}

export async function createTicket({ title, description, category, priority }) {
  const { data } = await client.post('/tickets', { title, description, category, priority });
  return data;
}

export async function updateTicketStatus(id, status) {
  const { data } = await client.patch(`/tickets/${id}/status`, { status });
  return data;
}

export async function updateTicketPriority(id, priority) {
  const { data } = await client.patch(`/tickets/${id}/priority`, { priority });
  return data;
}

export async function getTicketMessages(ticketId) {
  const { data } = await client.get(`/tickets/${ticketId}/messages`);
  return data;
}

export async function addTicketMessage(ticketId, { message }) {
  const { data } = await client.post(`/tickets/${ticketId}/messages`, { message });
  return data;
}

export async function getDashboardStats() {
  const { data } = await client.get('/tickets', { params: { page: 1, pageSize: 1000 } });
  const list = data.items;
  return {
    total: list.length,
    open: list.filter((t) => t.status === 'Açık').length,
    inProgress: list.filter((t) => t.status === 'İşlemde').length,
    resolved: list.filter((t) => t.status === 'Çözüldü').length,
    recent: [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5),
  };
}