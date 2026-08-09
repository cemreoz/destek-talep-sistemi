import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../../layouts/AuthLayout';
import Field from '../../components/Field';
import Button from '../../components/Button';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(form);
      navigate(user.role === 'Admin' ? '/admin/panel' : '/panel');
    } catch (err) {
      setError(err.message || 'Giriş yapılamadı.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout title="Giriş Yap" subtitle="Destek taleplerinizi yönetmek için giriş yapın.">
      {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}
      <form onSubmit={handleSubmit}>
        <Field label="E-posta" htmlFor="email">
          <input
            id="email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="ornek@sirket.com"
          />
        </Field>
        <Field label="Şifre" htmlFor="password">
          <input
            id="password"
            type="password"
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="••••••••"
          />
        </Field>
        <div style={{ textAlign: 'right', marginTop: -8 }}>
          <Link to="/sifremi-unuttum" style={{ fontSize: 13, color: 'var(--color-accent)', fontWeight: 600 }}>
            Şifremi unuttum
          </Link>
        </div>
        <Button type="submit" fullWidth loading={loading}>Giriş Yap</Button>
      </form>
      <div className="auth-footer-link">
        Hesabın yok mu? <Link to="/kayit">Kayıt ol</Link>
      </div>
      <div className="alert alert-info" style={{ marginTop: 20, fontSize: 12 }}>
        Demo hesap — Admin: admin@sirket.com / Admin123!<br />
        Demo hesap — Kullanıcı: ayse.kaya@sirket.com / Password1!
      </div>
    </AuthLayout>
  );
}
