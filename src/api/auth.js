import { api, tokenStore } from './client.js';

export async function signup({ inviteCode, name, position, email, password }) {
  const { data } = await api.post('/auth/staff/signup', { inviteCode, name, position, email, password }, { auth: false });
  return data; // { id, name, verified }
}

export async function login({ email, password }) {
  const { data } = await api.post('/auth/staff/login', { email, password }, { auth: false });
  tokenStore.set(data.accessToken, data.refreshToken);
  return getMyProfile();
}

export async function logout() {
  try {
    await api.post('/auth/staff/logout');
  } finally {
    tokenStore.clear();
  }
}

export async function getMyProfile() {
  const { data } = await api.get('/admin/staff/me');
  return data; // { id, email, name, position, department, verified, universityName }
}

export function isLoggedIn() {
  return Boolean(tokenStore.access);
}
