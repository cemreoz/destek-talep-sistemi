import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import * as ticketsApi from '../../api/tickets.api';
import { StatusBadge, PriorityBadge } from '../../components/Badge';

const STATUSES = ['Açık', 'İşlemde', 'Çözüldü', 'Kapatıldı'];
const CATEGORIES = ['Teknik Sorun', 'Hesap İşlemleri', 'Ödeme', 'Öneri', 'Diğer'];
const PRIORITIES = ['Düşük', 'Orta', 'Yüksek'];

export default function TicketList({ adminMode = false }) {
  const { user } = useAuth();
  const [result, setResult] = useState({ items: [], totalPages: 1, page: 1 });
  const [filters, setFilters] = useState({ search: '', status: '', category: '', priority: '', page: 1, pageSize: 8 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    ticketsApi.getTickets(filters, user).then((data) => {
      if (active) {
        setResult(data);
        setLoading(false);
      }
    });
    return () => { active = false; };
  }, [filters, user]);

  function updateFilter(key, value) {
    setFilters((f) => ({ ...f, [key]: value, page: 1 }));
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>{adminMode ? 'Tüm Destek Talepleri' : 'Destek Taleplerim'}</h1>
          <p>{adminMode ? 'Sistemdeki tüm taleplerin listesi.' : 'Oluşturduğun destek taleplerini takip et.'}</p>
        </div>
        {!adminMode && <Link to="/talepler/yeni" className="btn btn-primary">+ Yeni Talep</Link>}
      </div>

      <div className="card" style={{ padding: 16, marginBottom: 16 }}>
        <div className="filter-bar">
          <input
            placeholder="Başlığa göre ara…"
            value={filters.search}
            onChange={(e) => updateFilter('search', e.target.value)}
          />
          <select value={filters.status} onChange={(e) => updateFilter('status', e.target.value)}>
            <option value="">Tüm Durumlar</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={filters.category} onChange={(e) => updateFilter('category', e.target.value)}>
            <option value="">Tüm Kategoriler</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={filters.priority} onChange={(e) => updateFilter('priority', e.target.value)}>
            <option value="">Tüm Öncelikler</option>
            {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <p style={{ padding: 24, color: 'var(--color-ink-soft)' }}>Yükleniyor…</p>
        ) : result.items.length === 0 ? (
          <div className="empty-state">
            <h3>Kayıt bulunamadı</h3>
            <p>Filtreleri temizlemeyi deneyin ya da yeni bir talep oluşturun.</p>
          </div>
        ) : (
          result.items.map((t) => (
            <Link
              key={t.id}
              to={adminMode ? `/admin/talepler/${t.id}` : `/talepler/${t.id}`}
              className="data-row"
              style={{ gridTemplateColumns: '1fr auto auto auto', textDecoration: 'none', color: 'inherit' }}
            >
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{t.title}</div>
                <div style={{ fontSize: 12, color: 'var(--color-ink-soft)', marginTop: 2 }}>{t.category}</div>
              </div>
              <PriorityBadge priority={t.priority} />
              <StatusBadge status={t.status} />
              <span style={{ fontSize: 12, color: 'var(--color-ink-soft)' }}>
                {new Date(t.createdAt).toLocaleDateString('tr-TR')}
              </span>
            </Link>
          ))
        )}
      </div>

      {result.totalPages > 1 && (
        <div className="pagination">
          {Array.from({ length: result.totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              className={p === filters.page ? 'active' : ''}
              onClick={() => setFilters((f) => ({ ...f, page: p }))}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
