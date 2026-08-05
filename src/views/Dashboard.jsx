import React from 'react';
import { useApp } from '../context/AppContext.jsx';
import { colorFromString, initialOf } from '../utils/color.js';

export default function Dashboard() {
  const { dashboard, dashboardLoading, setView, threads, openThread } = useApp();

  if (dashboardLoading && !dashboard) {
    return <div style={{ padding: 40, color: 'var(--muted)', fontSize: 13 }}>불러오는 중…</div>;
  }
  if (!dashboard) return null;

  const { stats, recentNotices, unansweredThreads } = dashboard;

  return (
    <div>
      <div className="statGrid">
        <StatCard bg="var(--brand-tint)" icon="📋" num={stats.sentNoticeCount} label="발송한 공지" />
        <StatCard bg="var(--green-tint)" icon="👀" num={`${Math.round(stats.averageReadRate * 100)}%`} label="평균 열람률" />
        <StatCard bg="#EDE8F8" icon="🎓" num={stats.activeStudentCount} label="등록 유학생" />
        <StatCard bg="var(--coral-tint)" icon="💬" num={stats.pendingReplyCount} numColor="var(--coral)" label="답변 대기 메시지" />
      </div>

      <div className="dashRow">
        <div className="card">
          <div className="sectionHead">
            <div className="sectionTitle">최근 발송한 공지</div>
            <button className="link" onClick={() => setView('sent')}>전체 보기</button>
          </div>
          <div>
            {recentNotices.length === 0 && (
              <div style={{ padding: '24px 20px', color: 'var(--muted)', fontSize: 12.5 }}>
                아직 발송한 공지가 없습니다
              </div>
            )}
            {recentNotices.map((n) => {
              const pct = Math.round(n.readRate * 100);
              const color = colorFromString(n.title);
              return (
                <div className="miniNotice" key={n.id} onClick={() => setView('sent')}>
                  <div className="stuAvi" style={{ background: color, width: 32, height: 32, fontSize: 12 }}>
                    {initialOf(n.title)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div className="miniTitle">{n.title}</div>
                    <div className="readBarWrap">
                      <div className="readBar"><div className="readBarFill" style={{ width: `${pct}%` }} /></div>
                      <div className="readTxt">{pct}%</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <div className="sectionHead">
            <div className="sectionTitle">답변이 필요한 학생</div>
            <button className="link" onClick={() => setView('messages')}>전체 보기</button>
          </div>
          <div>
            {unansweredThreads.length === 0 && (
              <div style={{ padding: '24px 20px', color: 'var(--muted)', fontSize: 12.5 }}>
                답변이 필요한 메시지가 없습니다
              </div>
            )}
            {unansweredThreads.map((s) => {
              const thread = threads.find((t) => t.counterpartId === s.studentId);
              return (
                <div
                  className="miniStu"
                  key={s.studentId}
                  onClick={() => {
                    setView('messages');
                    if (thread) openThread(thread.threadId);
                  }}
                >
                  <div className="stuAvi" style={{ background: colorFromString(s.studentName) }}>
                    {initialOf(s.studentName)}
                  </div>
                  <div>
                    <div className="stuName">{s.studentName}</div>
                    <div className="stuMeta">
                      {(s.lastMessage || '').slice(0, 24)}{(s.lastMessage || '').length > 24 ? '…' : ''}
                    </div>
                  </div>
                  <div className="unreadDot" />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ bg, icon, num, numColor, label }) {
  return (
    <div className="card statCard">
      <div className="statTop">
        <div className="statIcon" style={{ background: bg }}>{icon}</div>
      </div>
      <div className="statNum" style={numColor ? { color: numColor } : undefined}>{num}</div>
      <div className="statLbl">{label}</div>
    </div>
  );
}
