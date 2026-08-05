import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { SearchIcon, ResendIcon, TrashIcon } from '../components/icons.jsx';
import { colorFromString, initialOf } from '../utils/color.js';

const DEPT_OPTIONS = ['전체 부서', '국제교류처', '장학처', '학생처', '기숙사'];

function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
}

export default function SentList() {
  const { sentNotices, noticesLoading, loadNotices, resendNotice, deleteNotice, showToast } = useApp();
  const [query, setQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('전체 부서');

  useEffect(() => {
    const timer = setTimeout(() => {
      loadNotices({
        department: deptFilter === '전체 부서' ? undefined : deptFilter,
        keyword: query || undefined,
      });
    }, 250);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, deptFilter]);

  async function handleResend(id) {
    try {
      await resendNotice(id);
      showToast('재발송 되었습니다', '📨');
    } catch (e) {
      showToast(e.message || '재발송에 실패했습니다', '⚠️');
    }
  }

  async function handleDelete(id) {
    try {
      await deleteNotice(id);
      showToast('삭제되었습니다', '🗑️');
    } catch (e) {
      showToast(e.message || '삭제에 실패했습니다', '⚠️');
    }
  }

  return (
    <div>
      <div className="sentToolbar">
        <div className="searchBox">
          <SearchIcon />
          <input
            placeholder="발송한 공지 검색"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select className="filterSel" value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
          {DEPT_OPTIONS.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>

      <div className="card">
        {noticesLoading && sentNotices.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)', fontSize: 13 }}>
            불러오는 중…
          </div>
        ) : sentNotices.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)', fontSize: 13 }}>
            해당하는 공지가 없습니다
          </div>
        ) : (
          sentNotices.map((n) => {
            const pct = Math.round(n.readRate * 100);
            const color = colorFromString(n.department || n.title);
            return (
              <div className="sentRow" key={n.id}>
                <div className="sentIcon" style={{ background: `${color}22` }}>{initialOf(n.department)}</div>
                <div className="sentMain">
                  <div className="sentTitle">
                    {n.type === 'urgent' && (
                      <span className="pill" style={{ background: 'var(--coral-tint)', color: 'var(--coral)', marginRight: 6 }}>
                        긴급
                      </span>
                    )}
                    {n.title}
                  </div>
                  <div className="sentMeta">
                    <span>{n.department}</span>·<span>{formatDate(n.sentAt)}</span>·<span>{n.totalRecipientCount}명 대상</span>
                  </div>
                </div>
                <div className="sentStat">
                  <div className="readBarWrap">
                    <div className="readBar"><div className="readBarFill" style={{ width: `${pct}%` }} /></div>
                    <div className="readTxt">{pct}% ({n.readCount}/{n.totalRecipientCount})</div>
                  </div>
                </div>
                <div className="sentActions">
                  <button className="iconBtn" title="다시 보내기" onClick={() => handleResend(n.id)}>
                    <ResendIcon />
                  </button>
                  <button className="iconBtn" title="삭제" onClick={() => handleDelete(n.id)}>
                    <TrashIcon />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
