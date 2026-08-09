import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import * as ticketsApi from '../../api/tickets.api';
import Field from '../../components/Field';
import Button from '../../components/Button';

const CATEGORIES = ['Teknik Sorun', 'Hesap İşlemleri', 'Ödeme', 'Öneri', 'Diğer'];
const PRIORITIES = ['Düşük', 'Orta', 'Yüksek'];

export default function TicketCreate() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', description: '', category: '', priority: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [loading, setLoading] = useState(false);

  function update(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFieldErrors({});
    setGeneralError('');
    setLoading(true);
    try {
      const ticket = await ticketsApi.createTicket(form, user);
      navigate(`/talepler/${ticket.id}`);
    } catch (err) {
      if (err.fieldErrors) setFieldErrors(err.fieldErrors);
      else setGeneralError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Yeni Destek Talebi</h1>
          <p>Sorununu veya talebini detaylıca açıkla, ilgili ekip en kısa sürede dönüş yapacaktır.</p>
        </div>
      </div>

      <div className="card" style={{ padding: 24, maxWidth: 640 }}>
        {generalError && <div className="alert alert-error" style={{ marginBottom: 16 }}>{generalError}</div>}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Field label="Başlık" htmlFor="title" error={fieldErrors.title}>
            <input
              id="title"
              className={fieldErrors.title ? 'has-error' : ''}
              value={form.title}
              onChange={(e) => update('title', e.target.value)}
              placeholder="Kısa ve açıklayıcı bir başlık"
            />
          </Field>
          <Field label="Açıklama" htmlFor="description" error={fieldErrors.description}>
            <textarea
              id="description"
              className={fieldErrors.description ? 'has-error' : ''}
              value={form.description}
              onChange={(e) => update('description', e.target.value)}
              placeholder="Sorunu adım adım açıkla…"
            />
          </Field>
          <div style={{ display: 'flex', gap: 16 }}>
            <Field label="Kategori" htmlFor="category" error={fieldErrors.category}>
              <select
                id="category"
                className={fieldErrors.category ? 'has-error' : ''}
                value={form.category}
                onChange={(e) => update('category', e.target.value)}
              >
                <option value="">Seçiniz</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Öncelik" htmlFor="priority" error={fieldErrors.priority}>
              <select
                id="priority"
                className={fieldErrors.priority ? 'has-error' : ''}
                value={form.priority}
                onChange={(e) => update('priority', e.target.value)}
              >
                <option value="">Seçiniz</option>
                {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </Field>
          </div>
          <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
            <Button type="submit" loading={loading}>Talebi Oluştur</Button>
            <Button type="button" variant="secondary" onClick={() => navigate(-1)}>Vazgeç</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
