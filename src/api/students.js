import { api } from './client.js';

export async function searchStudents({ keyword, page = 1, size = 50 } = {}) {
  const params = new URLSearchParams();
  if (keyword) params.set('keyword', keyword);
  params.set('page', String(page));
  params.set('size', String(size));
  const { data, meta } = await api.get(`/admin/students?${params.toString()}`);
  return { items: data, meta };
}

export async function getTargetGroups() {
  const { data } = await api.get('/admin/students/target-groups');
  return data; // [{ groupKey, label, type: "COUNTRY"|"MAJOR", count }]
}
