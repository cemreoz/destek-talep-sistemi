import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Ticket, CircleDot, Clock3, CheckCircle2, Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import * as ticketsApi from '../../api/tickets.api';
import { StatusBadge, PriorityBadge } from '../../components/Badge';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    ticketsApi.getDashboardStats(user).then((data) => {
      if (active) {
        setStats(data);
        setLoading(false);
      }
    });
    return () => { active = false; };
  }, [user]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Hoş geldin, {user.firstName}</h1>
          <p>Destek taleplerine genel bakış.</p>
        </div>
        <Link to="/talepler/yeni" className="btn btn-primary">
          <Plus size={16} /> Yeni Talep
        </Link>
      </div>

      {loading ? (
        <p style={{ color: 'var(--color-ink-soft)' }}>Yükleniyor…</p>
      ) : (
        <>
          <div className="stat-grid">
            <StatCard label="Toplam Talep" value={stats.total} icon={Ticket} />
            <StatCard label="Açık" value={stats.open} tone="open" icon={CircleDot} />
            <StatCard label="İşlemde" value={stats.inProgress} tone="inprogress" icon={Clock3} />
            <StatCard label="Çözülen" value={stats.resolved} tone="resolved" icon={CheckCircle2} />
          </div>

          <div className="card" style={{ marginTop: 24 }}>
            <div className="card-header">
              <h3>Son Oluşturulan Talepler</h3>
            </div>
            {stats.recent.length === 0 ? (
              <div className="empty-state">
                <h3>Henüz talep yok</h3>
                <p>İlk destek talebini oluşturarak başla.</p>
              </div>
            ) : (
              stats.recent.map((t) => (
                <Link key={t.id} to={`/talepler/${t.id}`} className="data-row data-row-recent" style={{ textDecoration: 'none', color: 'inherit' }}>
                  <span>{t.title}</span>
                  <PriorityBadge priority={t.priority} />
                  <StatusBadge status={t.status} />
                </Link>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({ label, value, tone, icon: Icon }) {
  return (
    <div className={`stat-card${tone ? ` stat-card-${tone}` : ''}`}>
      <div>
        <div className="stat-card-value">{value}</div>
        <div className="stat-card-label">{label}</div>
      </div>
      <div className="stat-card-icon"><Icon size={18} /></div>
    </div>
  );
}
