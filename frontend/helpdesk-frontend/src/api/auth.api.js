import { db } from '../mocks/db';
import { delay, genId, ApiError } from '../mocks/utils';

// NOT: Bu dosyadaki fonksiyonlar şu an localStorage mock üzerinden çalışıyor.
// Aşama 3'te fonksiyon gövdeleri axios çağrılarına dönüştürülecek,
// çağıran component kodları (imza aynı kaldığı için) DEĞİŞMEYECEK.

function makeFakeToken(user) {
  // Gerçek backend'de JWT dönecek. Şimdilik yapısal olarak benzer bir obje kodluyoruz.
  return btoa(JSON.stringify({ sub: user.id, role: user.role, exp: Date.now() + 1000 * 60 * 30 }));
}

export async function login({ email, password }) {
  await delay();
  const state = db.load();
  const user = state.users.find((u) => u.email.toLowerCase() === email.toLowerCase());

  if (!user || user.password !== password) {
    throw new ApiError('E-posta veya şifre hatalı.', 401);
  }
  if (!user.isActive) {
    throw new ApiError('Hesabınız pasif duruma alınmış. Lütfen yöneticinizle iletişime geçin.', 403);
  }
  if (!user.emailVerified) {
    throw new ApiError('Hesabınız henüz doğrulanmamış. Lütfen e-posta doğrulama adımını tamamlayın.', 403);
  }

  const accessToken = makeFakeToken(user);
  const safeUser = { ...user, password: undefined };
  return { accessToken, user: safeUser };
}

export async function register({ firstName, lastName, email, password, confirmPassword }) {
  await delay();
  const fieldErrors = {};
  if (!firstName?.trim()) fieldErrors.firstName = 'Ad zorunludur.';
  if (!lastName?.trim()) fieldErrors.lastName = 'Soyad zorunludur.';
  if (!/^\S+@\S+\.\S+$/.test(email || '')) fieldErrors.email = 'Geçerli bir e-posta girin.';
  if (!password || password.length < 8) fieldErrors.password = 'Şifre en az 8 karakter olmalıdır.';
  if (password !== confirmPassword) fieldErrors.confirmPassword = 'Şifreler eşleşmiyor.';

  const state = db.load();
  if (state.users.some((u) => u.email.toLowerCase() === email?.toLowerCase())) {
    fieldErrors.email = 'Bu e-posta adresi zaten kayıtlı.';
  }
  if (Object.keys(fieldErrors).length) {
    throw new ApiError('Kayıt bilgileri geçersiz.', 422, fieldErrors);
  }

  const newUser = {
    id: genId('u'),
    firstName,
    lastName,
    email,
    password,
    role: 'User',
    isActive: true,
    emailVerified: false,
    createdAt: new Date().toISOString(),
  };
  state.users.push(newUser);

  const code = String(Math.floor(100000 + Math.random() * 900000));
  state.verificationCodes[email.toLowerCase()] = {
    code,
    expiresAt: Date.now() + 10 * 60 * 1000,
  };
  db.save(state);

  // Gerçek sistemde e-posta gönderilir. Dev ortamında console'a yazıyoruz.
  console.info(`[MOCK EMAIL] ${email} adresine doğrulama kodu: ${code}`);

  return { email };
}

export async function verifyEmail({ email, code }) {
  await delay();
  const state = db.load();
  const entry = state.verificationCodes[email.toLowerCase()];

  if (!entry || entry.code !== code) {
    throw new ApiError('Doğrulama kodu hatalı.', 400);
  }
  if (Date.now() > entry.expiresAt) {
    throw new ApiError('Doğrulama kodunun süresi doldu, yeni kod isteyin.', 400);
  }

  const user = state.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) throw new ApiError('Kullanıcı bulunamadı.', 404);

  user.emailVerified = true;
  delete state.verificationCodes[email.toLowerCase()];
  db.save(state);
  return { verified: true };
}

export async function resendCode({ email }) {
  await delay();
  const state = db.load();
  const code = String(Math.floor(100000 + Math.random() * 900000));
  state.verificationCodes[email.toLowerCase()] = {
    code,
    expiresAt: Date.now() + 10 * 60 * 1000,
  };
  db.save(state);
  console.info(`[MOCK EMAIL] ${email} adresine yeni doğrulama kodu: ${code}`);
  return { sent: true };
}

export async function forgotPassword({ email }) {
  await delay();
  const state = db.load();
  const user = state.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  // Güvenlik: kullanıcı var mı yok mu bilgisini sızdırmamak için her zaman aynı mesajı dön.
  if (user) {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    state.verificationCodes[`reset:${email.toLowerCase()}`] = {
      code,
      expiresAt: Date.now() + 10 * 60 * 1000,
    };
    db.save(state);
    console.info(`[MOCK EMAIL] ${email} adresine şifre sıfırlama kodu: ${code}`);
  }
  return { sent: true };
}

export async function resetPassword({ email, code, newPassword }) {
  await delay();
  const state = db.load();
  const entry = state.verificationCodes[`reset:${email.toLowerCase()}`];
  if (!entry || entry.code !== code || Date.now() > entry.expiresAt) {
    throw new ApiError('Kod geçersiz veya süresi dolmuş.', 400);
  }
  const user = state.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) throw new ApiError('Kullanıcı bulunamadı.', 404);

  user.password = newPassword;
  delete state.verificationCodes[`reset:${email.toLowerCase()}`];
  db.save(state);
  return { reset: true };
}

export async function getCurrentUser(token) {
  await delay(150);
  if (!token) throw new ApiError('Oturum bulunamadı.', 401);
  try {
    const payload = JSON.parse(atob(token));
    if (payload.exp < Date.now()) throw new Error('expired');
    const state = db.load();
    const user = state.users.find((u) => u.id === payload.sub);
    if (!user) throw new Error('not found');
    return { ...user, password: undefined };
  } catch {
    throw new ApiError('Oturum süresi dolmuş.', 401);
  }
}
