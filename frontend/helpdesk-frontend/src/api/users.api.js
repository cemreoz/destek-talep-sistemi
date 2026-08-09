import { db } from '../mocks/db';
import { delay, ApiError } from '../mocks/utils';

export async function getUsers({ search, page = 1, pageSize = 10 } = {}) {
  await delay();
  const state = db.load();
  let list = state.users.filter((u) => u.role !== 'Admin');

  if (search) {
    const q = search.toLowerCase();
    list = list.filter(
      (u) =>
        u.firstName.toLowerCase().includes(q) ||
        u.lastName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
    );
  }

  const start = (page - 1) * pageSize;
  const items = list.slice(start, start + pageSize).map((u) => ({ ...u, password: undefined }));

  return {
    items,
    totalCount: list.length,
    totalPages: Math.max(1, Math.ceil(list.length / pageSize)),
    page,
    pageSize,
  };
}

export async function getUserById(id) {
  await delay(200);
  const state = db.load();
  const user = state.users.find((u) => u.id === id);
  if (!user) throw new ApiError('Kullanıcı bulunamadı.', 404);
  return { ...user, password: undefined };
}

export async function setUserActiveStatus(id, isActive) {
  await delay(250);
  const state = db.load();
  const user = state.users.find((u) => u.id === id);
  if (!user) throw new ApiError('Kullanıcı bulunamadı.', 404);
  user.isActive = isActive;
  db.save(state);
  return { ...user, password: undefined };
}

export async function updateProfile(id, { firstName, lastName }) {
  await delay(300);
  const state = db.load();
  const user = state.users.find((u) => u.id === id);
  if (!user) throw new ApiError('Kullanıcı bulunamadı.', 404);
  if (firstName) user.firstName = firstName;
  if (lastName) user.lastName = lastName;
  db.save(state);
  return { ...user, password: undefined };
}
