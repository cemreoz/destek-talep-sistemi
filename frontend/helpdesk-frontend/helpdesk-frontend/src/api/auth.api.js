import client from './client';
import { ApiError } from '../mocks/utils';

export async function login({ email, password }) {
  const { data } = await client.post('/auth/login', { email, password });
  return {
    accessToken: data.accessToken,
    user: {
      id: data.userId,
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      role: data.role,
    },
  };
}

export async function register({ firstName, lastName, email, password, confirmPassword }) {
  if (password !== confirmPassword) {
    throw new ApiError('Şifreler eşleşmiyor.', 422, { confirmPassword: 'Şifreler eşleşmiyor.' });
  }
  const { data } = await client.post('/auth/register', { firstName, lastName, email, password });
  return { email: data.email };
}

export async function verifyEmail({ email, code }) {
  const { data } = await client.post('/auth/verify-email', { email, code });
  return data;
}

export async function resendCode({ email }) {
  const { data } = await client.post('/auth/resend-code', { email });
  return data;
}

export async function forgotPassword() {
  throw new ApiError('Şifre sıfırlama özelliği yakında eklenecek.', 501);
}
export async function resetPassword() {
  throw new ApiError('Şifre sıfırlama özelliği yakında eklenecek.', 501);
}

export async function getCurrentUser(token) {
  if (!token) throw new ApiError('Oturum bulunamadı.', 401);
  const { data } = await client.get('/auth/me');
  return data;
}