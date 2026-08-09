import client from './client';
import { ApiError } from '../mocks/utils';

export async function getUsers({ search, page = 1, pageSize = 10 } = {}) {
  const { data } = await client.get('/admin/users', {
    params: { search: search || undefined, page, pageSize },
  });
  return data;
}

export async function setUserActiveStatus(id, isActive) {
  const { data } = await client.patch(`/admin/users/${id}/status`, { isActive });
  return data;
}

export async function updateProfile() {
  throw new ApiError('Profil güncelleme özelliği yakında eklenecek.', 501);
}