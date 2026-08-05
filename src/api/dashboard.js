import { api } from './client.js';

export async function getDashboard() {
  const { data } = await api.get('/admin/dashboard');
  // 백엔드 응답: { stats: { sentNoticeCount, averageReadRate, activeStudentCount, pendingReplyCount },
  //               recentNotices, unansweredThreads }
  return data;
}
