import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../../layouts/AuthLayout';
import Field from '../../components/Field';
import Button from '../../components/Button';
import * as authApi from '../../api/auth.api';

const initialForm = { firstName: '', lastName: '', email: '', password: '', confirmPassword: '' };

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [fieldErrors, setFieldErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [loading, setLoading] = useState(false);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setGeneralError('');
    setFieldErrors({});
    setLoading(true);
    try {
      const { email } = await authApi.register(form);
      navigate('/eposta-dogrula', { state: { email } });
    } catch (err) {
      if (err.fieldErrors) setFieldErrors(err.fieldErrors);
      else setGeneralError(err.message || 'Kayıt sırasında bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout title="Kayıt Ol" subtitle="Destek talebi oluşturmak için hesabını oluştur.">
      {generalError && <div className="alert alert-error" style={{ marginBottom: 16 }}>{generalError}</div>}
      <form onSubmit={handleSubmit}>
        <div style={{ display: 'flex', gap: 12 }}>
          <Field label="Ad" htmlFor="firstName" error={fieldErrors.firstName}>
            <input
              id="firstName"
              className={fieldErrors.firstName ? 'has-error' : ''}
              value={form.firstName}
              onChange={(e) => update('firstName', e.target.value)}
            />
          </Field>
          <Field label="Soyad" htmlFor="lastName" error={fieldErrors.lastName}>
            <input
              id="lastName"
              className={fieldErrors.lastName ? 'has-error' : ''}
              value={form.lastName}
              onChange={(e) => update('lastName', e.target.value)}
            />
          </Field>
        </div>
        <Field label="E-posta" htmlFor="email" error={fieldErrors.email}>
          <input
            id="email"
            type="email"
            className={fieldErrors.email ? 'has-error' : ''}
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
          />
        </Field>
        <Field label="Şifre" htmlFor="password" error={fieldErrors.password}>
          <input
            id="password"
            type="password"
            className={fieldErrors.password ? 'has-error' : ''}
            value={form.password}
            onChange={(e) => update('password', e.target.value)}
          />
        </Field>
        <Field label="Şifre Tekrarı" htmlFor="confirmPassword" error={fieldErrors.confirmPassword}>
          <input
            id="confirmPassword"
            type="password"
            className={fieldErrors.confirmPassword ? 'has-error' : ''}
            value={form.confirmPassword}
            onChange={(e) => update('confirmPassword', e.target.value)}
          />
        </Field>
        <Button type="submit" fullWidth loading={loading}>Hesap Oluştur</Button>
      </form>
      <div className="auth-footer-link">
        Zaten hesabın var mı? <Link to="/giris">Giriş yap</Link>
      </div>
    </AuthLayout>
  );
}
