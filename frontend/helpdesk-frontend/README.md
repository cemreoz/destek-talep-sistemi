# IT Helpdesk — Destek Talep Yönetim Sistemi (Frontend / Aşama 1)

Kurum içi IT destek taleplerinin oluşturulup takip edildiği, admin tarafından yönetildiği bir web uygulamasının **frontend** kısmı. Bu aşamada gerçek backend yoktur; veriler `localStorage` üzerinde mock olarak tutulur.

## Teknolojiler
- React 19 + Vite
- React Router
- lucide-react (ikonlar)
- Vanilla CSS (CSS değişkenleri ile token sistemi)

## Kurulum
```bash
npm install
npm run dev
```
Tarayıcıda `http://localhost:5173` açılır.

## Demo Hesaplar
| Rol | E-posta | Şifre |
|---|---|---|
| Admin | admin@sirket.com | Admin123! |
| Kullanıcı | ayse.kaya@sirket.com | Password1! |
| Kullanıcı | mehmet.demir@sirket.com | Password1! |

Kayıt akışını denemek için yeni bir hesap oluşturabilirsin; doğrulama kodu **tarayıcı konsoluna** yazdırılır (gerçek e-posta gönderimi yok, bu backend aşamasında eklenecek).

## Klasör Yapısı
```
src/
  api/          -- auth/tickets/users için fonksiyonlar (şu an mock, Aşama 3'te axios'a çevrilecek — imzalar sabit)
  mocks/        -- localStorage tabanlı sahte veritabanı
  context/      -- AuthContext (oturum state'i)
  components/   -- Button, Field, Badge, ProtectedRoute
  layouts/      -- AppLayout (sidebar), AuthLayout
  pages/
    auth/       -- Login, Register, VerifyEmail, ForgotPassword, ResetPassword
    user/       -- Dashboard, TicketList, TicketCreate, TicketDetail
    admin/      -- UserManagement (TicketList/TicketDetail admin modunda paylaşılan bileşenler üzerinden çalışır)
  styles/       -- tokens.css, global.css, layout.css, components.css
```

## Tamamlanan Özellikler
- [x] Giriş / Kayıt / E-posta Doğrulama / Şifremi Unuttum / Şifre Sıfırlama
- [x] Rol bazlı yönlendirme (User → /panel, Admin → /admin/panel)
- [x] Kullanıcı paneli (istatistik kartları + son talepler)
- [x] Destek talebi oluşturma (form doğrulamalı)
- [x] Destek talepleri listesi — arama, durum/kategori/öncelik filtresi, sayfalama
- [x] Destek talebi detayı + mesajlaşma (thread)
- [x] Admin: tüm talepleri görüntüleme, durum/öncelik değiştirme
- [x] Admin: kullanıcı yönetimi (arama, aktif/pasif yapma)
- [x] Responsive tasarım — sidebar mobilde ikon-only'e daralır, liste/tablo satırları telefon genişliğinde alt alta dizilir, formlar tek sütuna iner (test edilen kırılım noktaları: 900px, 768px, 700px, 480px)
- [x] Boş durum, yükleniyor, form hata mesajları
- [x] Giriş/kayıt ekranlarında marka kimliği güçlü split-screen tasarım, ikonlu istatistik kartları, gradient vurgular

## Tamamlanmayan / Sonraki Aşamaya Bırakılan
- [ ] Gerçek backend bağlantısı (Aşama 2-3'te eklenecek)
- [ ] Figma tasarımı (bu teslimde kod doğrudan yazıldı; ekran görüntüleri referans alınarak ayrıca Figma'da belgelenebilir)
- [ ] Gerçek e-posta gönderimi

## Teknik Kararların Kısa Açıklaması
- **Mock/gerçek API imza tutarlılığı:** `api/*.api.js` dosyalarındaki fonksiyonlar (`login`, `getTickets`, `createTicket` vb.) Aşama 3'te backend'e bağlanırken **aynı isim ve parametrelerle** kalacak, sadece gövdeleri axios çağrısına dönüşecek. Bu sayede component kodlarına dokunulmayacak.
- **Rol bazlı tek route ağacı:** `/tickets` mantığı hem User hem Admin için aynı `TicketList`/`TicketDetail` bileşenlerini `adminMode` prop'u ile kullanıyor — kod tekrarını önlüyor.
- **CSS değişkenleri ile token sistemi:** Renk/spacing/tipografi `tokens.css`'te merkezi tanımlı, bileşenler bunları referans alıyor — tema değişikliği tek dosyadan yapılabilir.
