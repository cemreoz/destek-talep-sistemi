# Destek Talep Yönetim Sistemi

Kurum içi IT destek taleplerinin oluşturulup takip edildiği, admin tarafından yönetildiği uçtan uca bir web uygulaması.

## Proje Yapısı

```
destek-talep-sistemi/
  backend/     → ASP.NET Core Web API + MySQL
  frontend/    → React + Vite
```

## Teknolojiler

**Backend**
- ASP.NET Core Web API
- Entity Framework Core (Pomelo.EntityFrameworkCore.MySql)
- MySQL
- ASP.NET Core Identity (kullanıcı/rol yönetimi)
- JWT (JSON Web Token) tabanlı kimlik doğrulama
- Swagger / OpenAPI

**Frontend**
- React 19 + Vite
- React Router
- Axios
- lucide-react (ikonlar)
- Vanilla CSS (CSS değişkenleri ile token sistemi)

## Özellikler

- Kayıt / Giriş / E-posta Doğrulama (kod tabanlı) / Şifremi Unuttum / Şifre Sıfırlama
- JWT ile korunan oturum yönetimi, rol bazlı yetkilendirme (User / Admin)
- Destek talebi oluşturma, listeleme, arama, kategori/durum/öncelik filtreleme, sayfalama
- Talep detayında kullanıcı–destek ekibi mesajlaşması
- Admin paneli: tüm talepleri görüntüleme, durum/öncelik değiştirme
- Kullanıcı yönetimi: arama, aktif/pasif yapma
- Responsive tasarım (masaüstü, tablet, mobil)

## Kurulum

### Backend

1. `backend/appsettings.json` içindeki `ConnectionStrings:DefaultConnection` alanını kendi MySQL bağlantı bilgilerinle güncelle
2. Visual Studio ile `backend` klasörünü aç
3. Paket Yöneticisi Konsolu'nda:
   ```
   Update-Database
   ```
4. **F5** ile çalıştır → Swagger `https://localhost:7292/swagger` üzerinden açılır

Uygulama ilk açıldığında otomatik bir admin hesabı oluşturur:
```
E-posta: admin@sirket.com
Şifre: Admin123!
```

### Frontend

1. `frontend` klasörüne geç
2. Bağımlılıkları kur:
   ```
   npm install
   ```
3. `.env` dosyasında `VITE_API_URL` değerinin backend adresinle eşleştiğinden emin ol (varsayılan: `https://localhost:7292/api`)
4. Çalıştır:
   ```
   npm run dev
   ```
5. Tarayıcıda `http://localhost:5173` adresini aç

**Not:** Backend ve frontend birbirinden bağımsız iki uygulamadır, ikisinin de aynı anda çalışıyor olması gerekir.

## Mimari Notlar

- Frontend, `src/api/*.api.js` dosyaları üzerinden backend'e axios ile bağlanır; kimlik doğrulama token'ı her isteğe otomatik olarak eklenir (`src/api/client.js`).
- Backend'de veri erişimi Entity Framework Core üzerinden yapılır; tablo şeması migration'larla (`Add-Migration` / `Update-Database`) yönetilir, elle SQL yazılmaz.
- Yetkilendirme, Controller seviyesinde `[Authorize]` / `[Authorize(Roles = "Admin")]` etiketleriyle ve JWT claim'leri üzerinden sağlanır.
- E-posta doğrulama kodu gerçek bir SMTP servisi yerine geliştirme ortamında konsola yazdırılır.
