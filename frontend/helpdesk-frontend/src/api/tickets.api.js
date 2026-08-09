import { db } from '../mocks/db';
import { delay, genId, ApiError } from '../mocks/utils';

// Aynı not: Aşama 3'te axios çağrılarına dönüştürülecek, imza sabit kalacak.

function applyFilters(list, { search, status, category, priority }) {
  return list.filter((t) => {
    if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
    if (status && t.status !== status) return false;
    if (category && t.category !== category) return false;
    if (priority && t.priority !== priority) return false;
    return true;
  });
}

function paginate(list, page = 1, pageSize = 10) {
  const start = (page - 1) * pageSize;
  const items = list.slice(start, start + pageSize);
  return {
    items,
    totalCount: list.length,
    totalPages: Math.max(1, Math.ceil(list.length / pageSize)),
    page,
    pageSize,
  };
}

// currentUser: { id, role } -> User ise sadece kendi ticketları, Admin ise hepsi
export async function getTickets(filters = {}, currentUser) {
  await delay();
  const state = db.load();
  let list = state.tickets;

  if (currentUser?.role !== 'Admin') {
    list = list.filter((t) => t.userId === currentUser?.id);
  }

  list = applyFilters(list, filters);
  list = [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return paginate(list, filters.page, filters.pageSize);
}

export async function getTicketById(id) {
  await delay(250);
  const state = db.load();
  const ticket = state.tickets.find((t) => t.id === id);
  if (!ticket) throw new ApiError('Talep bulunamadı.', 404);
  return ticket;
}

export async function createTicket({ title, description, category, priority }, currentUser) {
  await delay();
  const fieldErrors = {};
  if (!title?.trim()) fieldErrors.title = 'Başlık zorunludur.';
  if (!description?.trim()) fieldErrors.description = 'Açıklama zorunludur.';
  if (!category) fieldErrors.category = 'Kategori seçilmelidir.';
  if (!priority) fieldErrors.priority = 'Öncelik seçilmelidir.';
  if (Object.keys(fieldErrors).length) {
    throw new ApiError('Form bilgileri eksik.', 422, fieldErrors);
  }

  const state = db.load();
  const now = new Date().toISOString();
  const ticket = {
    id: genId('t'),
    userId: currentUser.id,
    title,
    description,
    category,
    priority,
    status: 'Açık',
    createdAt: now,
    updatedAt: now,
  };
  state.tickets.unshift(ticket);
  db.save(state);
  return ticket;
}

export async function updateTicketStatus(id, status) {
  await delay(250);
  const state = db.load();
  const ticket = state.tickets.find((t) => t.id === id);
  if (!ticket) throw new ApiError('Talep bulunamadı.', 404);
  ticket.status = status;
  ticket.updatedAt = new Date().toISOString();
  db.save(state);
  return ticket;
}

export async function updateTicketPriority(id, priority) {
  await delay(250);
  const state = db.load();
  const ticket = state.tickets.find((t) => t.id === id);
  if (!ticket) throw new ApiError('Talep bulunamadı.', 404);
  ticket.priority = priority;
  ticket.updatedAt = new Date().toISOString();
  db.save(state);
  return ticket;
}

export async function getTicketMessages(ticketId) {
  await delay(200);
  const state = db.load();
  return state.messages
    .filter((m) => m.ticketId === ticketId)
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
}

export async function addTicketMessage(ticketId, { message }, currentUser) {
  await delay(300);
  if (!message?.trim()) {
    throw new ApiError('Mesaj boş olamaz.', 422, { message: 'Mesaj boş olamaz.' });
  }
  const state = db.load();
  const newMessage = {
    id: genId('m'),
    ticketId,
    senderId: currentUser.id,
    message,
    createdAt: new Date().toISOString(),
  };
  state.messages.push(newMessage);
  const ticket = state.tickets.find((t) => t.id === ticketId);
  if (ticket) ticket.updatedAt = newMessage.createdAt;
  db.save(state);
  return newMessage;
}

export async function getDashboardStats(currentUser) {
  await delay(200);
  const state = db.load();
  const list = currentUser.role === 'Admin'
    ? state.tickets
    : state.tickets.filter((t) => t.userId === currentUser.id);

  return {
    total: list.length,
    open: list.filter((t) => t.status === 'Açık').length,
    inProgress: list.filter((t) => t.status === 'İşlemde').length,
    resolved: list.filter((t) => t.status === 'Çözüldü').length,
    recent: [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5),
  };
}
