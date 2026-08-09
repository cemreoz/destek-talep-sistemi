import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../../layouts/AuthLayout';
import Field from '../../components/Field';
import Button from '../../components/Button';
import * as authApi from '../../api/auth.api';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await authApi.forgotPassword({ email });
      navigate('/sifre-sifirla', { state: { email } });
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Şifremi Unuttum"
      subtitle="E-posta adresinizi girin, size bir sıfırlama kodu gönderelim."
    >
      <form onSubmit={handleSubmit}>
        <Field label="E-posta" htmlFor="email">
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <Button type="submit" fullWidth loading={loading}>Kod Gönder</Button>
      </form>
      <div className="auth-footer-link">
        <Link to="/giris">Girişe geri dön</Link>
      </div>
    </AuthLayout>
  );
}
