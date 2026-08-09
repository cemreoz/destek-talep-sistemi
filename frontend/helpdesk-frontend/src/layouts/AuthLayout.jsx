import { Ticket, ShieldCheck, Clock, MessagesSquare } from 'lucide-react';

const features = [
  { icon: Ticket, text: 'Talepleri kategori ve önceliğe göre anında sınıflandır' },
  { icon: Clock, text: 'Durum takibiyle hiçbir talebi gözden kaçırma' },
  { icon: MessagesSquare, text: 'Destek ekibiyle tek ekrandan yazış' },
];

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="auth-shell">
      <div className="auth-frame">
        <div className="auth-panel-brand">
          <div className="auth-panel-glow" aria-hidden="true" />
          <div className="auth-brand">
            <span className="auth-brand-mark">IT//</span>
            <span>Helpdesk</span>
          </div>
          <h1 className="auth-panel-title">
            Destek taleplerini<br />tek yerden yönet.
          </h1>
          <p className="auth-panel-subtitle">
            Kurum içi IT ekipleri için hızlı, izlenebilir ve şeffaf bir destek talebi akışı.
          </p>
          <ul className="auth-panel-features">
            {features.map(({ icon: Icon, text }) => (
              <li key={text}>
                <span className="auth-panel-feature-icon"><Icon size={16} /></span>
                {text}
              </li>
            ))}
          </ul>
          <div className="auth-panel-badge">
            <ShieldCheck size={14} />
            JWT tabanlı güvenli oturum yönetimi
          </div>
        </div>

        <div className="auth-panel-form">
          <div className="auth-card">
            <h2>{title}</h2>
            {subtitle && <p className="auth-subtitle">{subtitle}</p>}
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
