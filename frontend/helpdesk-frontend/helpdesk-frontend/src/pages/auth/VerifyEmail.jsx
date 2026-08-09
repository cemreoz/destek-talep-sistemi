import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import AuthLayout from '../../layouts/AuthLayout';
import Field from '../../components/Field';
import Button from '../../components/Button';
import * as authApi from '../../api/auth.api';

export default function VerifyEmail() {
  const location = useLocation();
  const navigate = useNavigate();
  const email = location.state?.email || '';
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await authApi.verifyEmail({ email, code });
      navigate('/giris', { state: { verified: true } });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setResending(true);
    setInfo('');
    setError('');
    try {
      await authApi.resendCode({ email });
      setInfo('Yeni kod gönderildi (geliştirme ortamında konsola yazılıyor).');
    } catch (err) {
      setError(err.message);
    } finally {
      setResending(false);
    }
  }

  if (!email) {
    return (
      <AuthLayout title="E-posta Doğrulama">
        <div className="alert alert-error">
          Doğrulanacak bir e-posta bulunamadı. Lütfen kayıt akışını tekrar başlatın.
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="E-posta Doğrulama"
      subtitle={`${email} adresine gönderilen 6 haneli kodu girin. (Kod tarayıcı konsolunda görüntülenir.)`}
    >
      {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}
      {info && <div className="alert alert-success" style={{ marginBottom: 16 }}>{info}</div>}
      <form onSubmit={handleSubmit}>
        <Field label="Doğrulama Kodu" htmlFor="code">
          <input
            id="code"
            required
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="123456"
          />
        </Field>
        <Button type="submit" fullWidth loading={loading}>Doğrula</Button>
      </form>
      <div className="auth-footer-link">
        Kod gelmedi mi?{' '}
        <button
          type="button"
          onClick={handleResend}
          disabled={resending}
          style={{ background: 'none', border: 'none', color: 'var(--color-accent)', fontWeight: 600, cursor: 'pointer' }}
        >
          {resending ? 'Gönderiliyor…' : 'Tekrar gönder'}
        </button>
      </div>
    </AuthLayout>
  );
}
