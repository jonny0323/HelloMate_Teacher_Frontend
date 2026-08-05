import React, { useEffect, useState } from 'react';
import { SearchIcon } from '../icons.jsx';
import { searchStudents } from '../../api/students.js';
import { colorFromString, initialOf } from '../../utils/color.js';

function formatTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  return sameDay
    ? d.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
    : `${d.getMonth() + 1}.${d.getDate()}`;
}

export default function StudentList({ threads, query, onQueryChange, curThreadId, onSelectThread, onSelectNewStudent }) {
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const isSearching = query.trim().length > 0;

  useEffect(() => {
    if (!isSearching) {
      setSearchResults([]);
      return undefined;
    }
    let cancelled = false;
    setSearching(true);
    const timer = setTimeout(async () => {
      try {
        const { items } = await searchStudents({ keyword: query, size: 30 });
        if (!cancelled) setSearchResults(items);
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 250);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [query, isSearching]);

  const threadByStudentId = new Map(threads.map((t) => [t.counterpartId, t]));

  return (
    <div className="stuListPane">
      <div className="stuListSearch">
        <div className="searchBox">
          <SearchIcon />
          <input placeholder="학생 이름 검색" value={query} onChange={(e) => onQueryChange(e.target.value)} />
        </div>
      </div>
      <div className="stuListItems">
        {!isSearching && threads.map((t) => (
          <div
            key={t.threadId}
            className={`stuListRow${curThreadId === t.threadId ? ' active' : ''}`}
            onClick={() => onSelectThread(t.threadId)}
          >
            <div className="stuAvi" style={{ background: colorFromString(t.counterpartName) }}>
              {initialOf(t.counterpartName)}
            </div>
            <div className="stuListInfo">
              <div className="stuListName">
                {t.counterpartName}
                {t.unread && <span className="unreadDot" style={{ marginLeft: 2 }} />}
              </div>
              <div className="stuListMsg">{t.lastMessage || '대화를 시작해 보세요'}</div>
            </div>
            <div className="stuListTime">{formatTime(t.lastMessageAt)}</div>
          </div>
        ))}

        {isSearching && searching && (
          <div style={{ padding: 16, fontSize: 12, color: 'var(--muted)' }}>검색 중…</div>
        )}
        {isSearching && !searching && searchResults.map((s) => {
          const existingThread = threadByStudentId.get(s.id);
          return (
            <div
              key={s.id}
              className={`stuListRow${existingThread && curThreadId === existingThread.threadId ? ' active' : ''}`}
              onClick={() => (existingThread ? onSelectThread(existingThread.threadId) : onSelectNewStudent(s))}
            >
              <div className="stuAvi" style={{ background: colorFromString(s.name) }}>{initialOf(s.name)}</div>
              <div className="stuListInfo">
                <div className="stuListName">{s.name}</div>
                <div className="stuListMsg">{existingThread ? (existingThread.lastMessage || '') : `${s.country} · ${s.major || ''}`}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
