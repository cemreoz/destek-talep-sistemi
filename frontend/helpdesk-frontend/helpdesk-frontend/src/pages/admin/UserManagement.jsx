import { useEffect, useState } from 'react';
import * as usersApi from '../../api/users.api';
import Button from '../../components/Button';

export default function UserManagement() {
  const [result, setResult] = useState({ items: [], totalPages: 1 });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const data = await usersApi.getUsers({ search, page, pageSize: 8 });
    setResult(data);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, page]);

  async function toggleActive(u) {
    await usersApi.setUserActiveStatus(u.id, !u.isActive);
    load();
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Kullanıcı Yönetimi</h1>
          <p>Sistemdeki kullanıcıları görüntüle ve yönet.</p>
        </div>
      </div>

      <div className="card" style={{ padding: 16, marginBottom: 16 }}>
        <input
          placeholder="İsim veya e-posta ile ara…"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid var(--color-line)' }}
        />
      </div>

      <div className="card">
        {loading ? (
          <p style={{ padding: 24, color: 'var(--color-ink-soft)' }}>Yükleniyor…</p>
        ) : result.items.length === 0 ? (
          <div className="empty-state"><h3>Kullanıcı bulunamadı</h3></div>
        ) : (
          result.items.map((u) => (
            <div key={u.id} className="data-row" style={{ gridTemplateColumns: '1fr 1fr auto auto' }}>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{u.firstName} {u.lastName}</div>
              <div style={{ fontSize: 13, color: 'var(--color-ink-soft)' }}>{u.email}</div>
              <span className={`badge ${u.isActive ? 'badge-status-cozuldu' : 'badge-status-kapatildi'}`}>
                <span className="badge-dot" />
                {u.isActive ? 'Aktif' : 'Pasif'}
              </span>
              <Button variant={u.isActive ? 'danger' : 'secondary'} onClick={() => toggleActive(u)}>
                {u.isActive ? 'Pasife Al' : 'Aktive Et'}
              </Button>
            </div>
          ))
        )}
      </div>

      {result.totalPages > 1 && (
        <div className="pagination">
          {Array.from({ length: result.totalPages }, (_, i) => i + 1).map((p) => (
            <button key={p} className={p === page ? 'active' : ''} onClick={() => setPage(p)}>{p}</button>
          ))}
        </div>
      )}
    </div>
  );
}
