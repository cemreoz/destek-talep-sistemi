// Basit localStorage tabanlı mock veritabanı.
// Aşama 3'te bu dosya tamamen kaldırılacak, api/*.api.js dosyaları gerçek axios çağrılarıyla değiştirilecek.

const DB_KEY = 'helpdesk_mock_db_v1';

const seedData = {
  users: [
    {
      id: 'u-admin',
      firstName: 'Sistem',
      lastName: 'Yöneticisi',
      email: 'admin@sirket.com',
      password: 'Admin123!',
      role: 'Admin',
      isActive: true,
      emailVerified: true,
      createdAt: '2025-01-10T09:00:00Z',
    },
    {
      id: 'u-1',
      firstName: 'Ayşe',
      lastName: 'Kaya',
      email: 'ayse.kaya@sirket.com',
      password: 'Password1!',
      role: 'User',
      isActive: true,
      emailVerified: true,
      createdAt: '2025-02-03T09:00:00Z',
    },
    {
      id: 'u-2',
      firstName: 'Mehmet',
      lastName: 'Demir',
      email: 'mehmet.demir@sirket.com',
      password: 'Password1!',
      role: 'User',
      isActive: true,
      emailVerified: true,
      createdAt: '2025-03-11T09:00:00Z',
    },
  ],
  tickets: [
    {
      id: 't-1001',
      userId: 'u-1',
      title: 'VPN bağlantısı kurulamıyor',
      description: 'Sabahtan beri şirket VPN\'ine bağlanamıyorum, "auth failed" hatası alıyorum.',
      category: 'Teknik Sorun',
      priority: 'Yüksek',
      status: 'Açık',
      createdAt: '2026-07-18T08:30:00Z',
      updatedAt: '2026-07-18T08:30:00Z',
    },
    {
      id: 't-1002',
      userId: 'u-1',
      title: 'Yeni ekipman talebi',
      description: 'İkinci monitör için talepte bulunmak istiyorum.',
      category: 'Diğer',
      priority: 'Düşük',
      status: 'İşlemde',
      createdAt: '2026-07-15T10:00:00Z',
      updatedAt: '2026-07-19T11:00:00Z',
    },
    {
      id: 't-1003',
      userId: 'u-2',
      title: 'Bordro erişim hatası',
      description: 'Bordro portalına giriş yapamıyorum, şifremi sıfırladım ama hala aynı hata.',
      category: 'Hesap İşlemleri',
      priority: 'Orta',
      status: 'Çözüldü',
      createdAt: '2026-07-10T14:00:00Z',
      updatedAt: '2026-07-12T09:00:00Z',
    },
  ],
  messages: [
    { id: 'm-1', ticketId: 't-1001', senderId: 'u-1', message: 'Hata ekran görüntüsünü ekliyorum, VPN client sürüm 4.2.1', createdAt: '2026-07-18T08:35:00Z' },
    { id: 'm-2', ticketId: 't-1002', senderId: 'u-admin', message: 'Talebiniz satın alma ekibine iletildi, süreç takipte.', createdAt: '2026-07-19T11:00:00Z' },
    { id: 'm-3', ticketId: 't-1003', senderId: 'u-admin', message: 'Hesabınız yeniden aktive edildi, tekrar deneyebilirsiniz.', createdAt: '2026-07-12T09:00:00Z' },
  ],
  verificationCodes: {}, // email -> { code, expiresAt }
};

function load() {
  const raw = localStorage.getItem(DB_KEY);
  if (!raw) {
    localStorage.setItem(DB_KEY, JSON.stringify(seedData));
    return structuredClone(seedData);
  }
  try {
    return JSON.parse(raw);
  } catch {
    localStorage.setItem(DB_KEY, JSON.stringify(seedData));
    return structuredClone(seedData);
  }
}

function save(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

export function resetDb() {
  localStorage.setItem(DB_KEY, JSON.stringify(seedData));
}

export const db = { load, save };
