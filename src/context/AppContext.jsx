import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import * as authApi from '../api/auth.js';
import * as dashboardApi from '../api/dashboard.js';
import * as noticesApi from '../api/notices.js';
import * as chatsApi from '../api/chats.js';
import { depts } from '../data/mockData.js';
import { isLoggedIn } from '../api/auth.js';
import { ApiError } from '../api/client.js';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  // ── auth ──
  const [currentUser, setCurrentUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  const login = useCallback(async ({ id, password }) => {
    const profile = await authApi.login({ email: id, password });
    setCurrentUser(profile);
    return { ok: true };
  }, []);

  const signup = useCallback(async ({ key, name, position, id, password }) => {
    try {
      await authApi.signup({ inviteCode: key.trim(), name, position, email: id, password });
      return { ok: true };
    } catch (err) {
      if (err instanceof ApiError) {
        return { ok: false, field: 'key', message: err.message };
      }
      return { ok: false, field: 'key', message: '가입 처리 중 오류가 발생했습니다.' };
    }
  }, []);

  const logout = useCallback(async () => {
    await authApi.logout();
    setCurrentUser(null);
  }, []);

  // 새로고침해도 토큰이 남아있으면 프로필을 다시 불러와 로그인 상태를 복원한다.
  useEffect(() => {
    (async () => {
      if (isLoggedIn()) {
        try {
          const profile = await authApi.getMyProfile();
          setCurrentUser(profile);
        } catch {
          // 토큰 만료 등 - 로그인 화면으로
        }
      }
      setAuthChecked(true);
    })();
  }, []);

  // ── nav ──
  const [view, setView] = useState('dash');

  // ── dashboard ──
  const [dashboard, setDashboard] = useState(null);
  const [dashboardLoading, setDashboardLoading] = useState(false);

  const refreshDashboard = useCallback(async () => {
    setDashboardLoading(true);
    try {
      const data = await dashboardApi.getDashboard();
      setDashboard(data);
    } finally {
      setDashboardLoading(false);
    }
  }, []);

  // ── notices ──
  const [sentNotices, setSentNotices] = useState([]);
  const [noticesMeta, setNoticesMeta] = useState({ page: 1, size: 20, total: 0 });
  const [noticesLoading, setNoticesLoading] = useState(false);

  const loadNotices = useCallback(async ({ department, keyword, page = 1 } = {}) => {
    setNoticesLoading(true);
    try {
      const { items, meta } = await noticesApi.getSentNotices({ department, keyword, page });
      setSentNotices(items);
      setNoticesMeta(meta);
    } finally {
      setNoticesLoading(false);
    }
  }, []);

  const sendNotice = useCallback(async (form) => {
    const result = await noticesApi.createNotice(form);
    await loadNotices();
    await refreshDashboard();
    return result;
  }, [loadNotices, refreshDashboard]);

  const resendNotice = useCallback(async (noticeId) => {
    await noticesApi.resendNotice(noticeId);
    await loadNotices();
  }, [loadNotices]);

  const deleteNotice = useCallback(async (noticeId) => {
    await noticesApi.deleteNotice(noticeId);
    await loadNotices();
  }, [loadNotices]);

  // ── chat threads ──
  const [threads, setThreads] = useState([]);
  const [threadsLoading, setThreadsLoading] = useState(false);
  const [curThreadId, setCurThreadId] = useState(null);
  const [curThreadMessages, setCurThreadMessages] = useState([]);

  const refreshThreads = useCallback(async () => {
    setThreadsLoading(true);
    try {
      const data = await chatsApi.getMyThreads();
      setThreads(data);
    } finally {
      setThreadsLoading(false);
    }
  }, []);

  const openThread = useCallback(async (threadId) => {
    setCurThreadId(threadId);
    const { items } = await chatsApi.getThreadMessages(threadId);
    setCurThreadMessages(items.slice().reverse()); // 서버는 최신순 → 화면은 오래된 순
    await chatsApi.markThreadRead(threadId);
    setThreads((prev) => prev.map((t) => (t.threadId === threadId ? { ...t, unread: false } : t)));
  }, []);

  const sendChatMessage = useCallback(async (threadId, text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const message = await chatsApi.sendThreadMessage(threadId, trimmed);
    setCurThreadMessages((prev) => [...prev, message]);
    setThreads((prev) => prev.map((t) => (t.threadId === threadId
      ? { ...t, lastMessage: trimmed, lastMessageAt: message.createdAt }
      : t)));
  }, []);

  /** 아직 스레드가 없는 학생에게 담당자가 먼저 메시지를 보낼 때. */
  const startThreadWithStudent = useCallback(async (studentId, text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const { threadId } = await chatsApi.startThreadWithStudent(studentId, trimmed);
    await refreshThreads();
    setCurThreadId(threadId);
    const { items } = await chatsApi.getThreadMessages(threadId);
    setCurThreadMessages(items.slice().reverse());
  }, [refreshThreads]);

  const unreadThreadCount = useMemo(() => threads.filter((t) => t.unread).length, [threads]);

  // ── toast ──
  const [toast, setToast] = useState({ show: false, icon: '✓', text: '' });
  const toastTimer = useRef(null);

  const showToast = useCallback((text, icon = '✓') => {
    setToast({ show: true, icon, text });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => {
      setToast((t) => ({ ...t, show: false }));
    }, 2400);
  }, []);

  // 로그인되면 초기 데이터 로드
  useEffect(() => {
    if (!currentUser) return;
    refreshDashboard().catch(() => showToast('대시보드를 불러오지 못했습니다', '⚠️'));
    loadNotices().catch(() => showToast('공지 목록을 불러오지 못했습니다', '⚠️'));
    refreshThreads().catch(() => showToast('채팅 목록을 불러오지 못했습니다', '⚠️'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  const value = {
    currentUser, authChecked, login, signup, logout,
    view, setView,
    dashboard, dashboardLoading, refreshDashboard,
    sentNotices, noticesMeta, noticesLoading, loadNotices, sendNotice, resendNotice, deleteNotice,
    threads, threadsLoading, curThreadId, curThreadMessages, openThread, sendChatMessage,
    startThreadWithStudent, unreadThreadCount, refreshThreads,
    toast, showToast,
    depts,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within an AppProvider');
  return ctx;
}
