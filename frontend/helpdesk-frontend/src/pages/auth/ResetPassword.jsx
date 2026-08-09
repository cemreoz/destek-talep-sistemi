import { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import AuthLayout from '../../layouts/AuthLayout';
import Field from '../../components/Field';
import Button from '../../components/Button';
import * as authApi from '../../api/auth.api';

export default function ResetPassword() {
  const location = useLocation();
  const navigate = useNavigate();
  const email = location.state?.email || '';
  const [form, setForm] = useState({ code: '', newPassword: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (form.newPassword !== form.confirmPassword) {
      setError('Şifreler eşleşmiyor.');
      return;
    }
    setLoading(true);
    try {
      await authApi.resetPassword({ email, code: form.code, newPassword: form.newPassword });
      navigate('/giris', { state: { resetDone: true } });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (!email) {
    return (
      <AuthLayout title="Şifre Sıfırlama">
        <div className="alert alert-error">Önce "Şifremi Unuttum" adımını tamamlayın.</div>
        <div className="auth-footer-link"><Link to="/sifremi-unuttum">Geri dön</Link></div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Şifre Sıfırlama" subtitle={`${email} adresine gönderilen kod ile yeni şifreni belirle.`}>
      {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}
      <form onSubmit={handleSubmit}>
        <Field label="Doğrulama Kodu" htmlFor="code">
          <input id="code" required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
        </Field>
        <Field label="Yeni Şifre" htmlFor="newPassword">
          <input
            id="newPassword"
            type="password"
            required
            value={form.newPassword}
            onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
          />
        </Field>
        <Field label="Yeni Şifre (Tekrar)" htmlFor="confirmPassword">
          <input
            id="confirmPassword"
            type="password"
            required
            value={form.confirmPassword}
            onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
          />
        </Field>
        <Button type="submit" fullWidth loading={loading}>Şifreyi Güncelle</Button>
      </form>
    </AuthLayout>
  );
}
