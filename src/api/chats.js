import { api } from './client.js';

export async function getMyThreads() {
  const { data } = await api.get('/chats/threads');
  return data; // [{ threadId, counterpartId, counterpartName, lastMessage, lastMessageAt, unread, noticeId }]
}

export async function getThreadMessages(threadId, { cursor, limit = 30 } = {}) {
  const params = new URLSearchParams();
  if (cursor) params.set('cursor', cursor);
  params.set('limit', String(limit));
  const { data, meta } = await api.get(`/chats/threads/${threadId}/messages?${params.toString()}`);
  return { items: data, meta }; // meta: { nextCursor, hasNext, size }
}

export async function sendThreadMessage(threadId, content) {
  const { data } = await api.post(`/chats/threads/${threadId}/messages`, { content });
  return data;
}

export async function markThreadRead(threadId) {
  await api.patch(`/chats/threads/${threadId}/read`);
}

/** 담당자가 아직 대화가 없는 학생에게 먼저 말을 걸 때 사용 (새 스레드 생성 + 첫 메시지 발송). */
export async function startThreadWithStudent(studentId, message, noticeId) {
  const { data } = await api.post('/admin/chats/threads', { studentId, message, noticeId });
  return data; // { threadId }
}
