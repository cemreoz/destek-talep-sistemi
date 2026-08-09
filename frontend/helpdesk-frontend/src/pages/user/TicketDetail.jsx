import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import * as ticketsApi from '../../api/tickets.api';
import { StatusBadge, PriorityBadge } from '../../components/Badge';
import Button from '../../components/Button';

const STATUSES = ['Açık', 'İşlemde', 'Çözüldü', 'Kapatıldı'];
const PRIORITIES = ['Düşük', 'Orta', 'Yüksek'];

export default function TicketDetail({ adminMode = false }) {
  const { id } = useParams();
  const { user } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [notFound, setNotFound] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    try {
      const t = await ticketsApi.getTicketById(id);
      setTicket(t);
      const msgs = await ticketsApi.getTicketMessages(id);
      setMessages(msgs);
    } catch {
      setNotFound(true);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function handleSend(e) {
    e.preventDefault();
    if (!newMessage.trim()) return;
    setSending(true);
    setError('');
    try {
      await ticketsApi.addTicketMessage(id, { message: newMessage }, user);
      setNewMessage('');
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  async function handleStatusChange(status) {
    await ticketsApi.updateTicketStatus(id, status);
    load();
  }

  async function handlePriorityChange(priority) {
    await ticketsApi.updateTicketPriority(id, priority);
    load();
  }

  if (notFound) {
    return (
      <div className="empty-state">
        <h3>Talep bulunamadı</h3>
        <Link to={adminMode ? '/admin/talepler' : '/talepler'} className="btn btn-secondary" style={{ marginTop: 12 }}>
          Listeye dön
        </Link>
      </div>
    );
  }

  if (!ticket) return <p style={{ color: 'var(--color-ink-soft)' }}>Yükleniyor…</p>;

  return (
    <div>
      <div className="page-header">
        <div>
          <Link to={adminMode ? '/admin/talepler' : '/talepler'} style={{ fontSize: 13, color: 'var(--color-ink-soft)' }}>
            ← Listeye dön
          </Link>
          <h1 style={{ marginTop: 8 }}>{ticket.title}</h1>
          <p>
            {ticket.category} · Oluşturulma: {new Date(ticket.createdAt).toLocaleString('tr-TR')}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <StatusBadge status={ticket.status} />
          <PriorityBadge priority={ticket.priority} />
        </div>
      </div>

      {adminMode && (
        <div className="card" style={{ padding: 16, marginBottom: 16, display: 'flex', gap: 24, flexWrap: 'wrap' }}>
          <div className="field" style={{ minWidth: 180 }}>
            <label>Durum Değiştir</label>
            <select value={ticket.status} onChange={(e) => handleStatusChange(e.target.value)}>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="field" style={{ minWidth: 180 }}>
            <label>Öncelik Değiştir</label>
            <select value={ticket.priority} onChange={(e) => handlePriorityChange(e.target.value)}>
              {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        </div>
      )}

      <div className="card" style={{ padding: 20, marginBottom: 16 }}>
        <h3 style={{ fontSize: 14, marginBottom: 8, color: 'var(--color-ink-soft)' }}>AÇIKLAMA</h3>
        <p style={{ fontSize: 14, lineHeight: 1.6 }}>{ticket.description}</p>
      </div>

      <div className="card" style={{ padding: 20 }}>
        <h3 style={{ fontSize: 14, marginBottom: 16, color: 'var(--color-ink-soft)' }}>YAZIŞMALAR</h3>
        <div className="thread">
          {messages.length === 0 && (
            <p style={{ fontSize: 13, color: 'var(--color-ink-soft)' }}>Henüz mesaj yok.</p>
          )}
          {messages.map((m) => (
            <div key={m.id} className={`thread-msg${m.senderId === user.id ? ' thread-msg-own' : ''}`}>
              <div className="thread-msg-meta">
                {m.senderId === user.id ? 'Sen' : m.senderId.startsWith('u-admin') ? 'Destek Ekibi' : 'Kullanıcı'} ·{' '}
                {new Date(m.createdAt).toLocaleString('tr-TR')}
              </div>
              <div className="thread-msg-body">{m.message}</div>
            </div>
          ))}
        </div>

        {ticket.status !== 'Kapatıldı' && (
          <form onSubmit={handleSend} style={{ marginTop: 16 }}>
            {error && <div className="alert alert-error" style={{ marginBottom: 8 }}>{error}</div>}
            <textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Mesajını yaz…"
              style={{ width: '100%', minHeight: 80, padding: 12, borderRadius: 8, border: '1px solid var(--color-line)' }}
            />
            <div style={{ marginTop: 8 }}>
              <Button type="submit" loading={sending}>Mesaj Gönder</Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
