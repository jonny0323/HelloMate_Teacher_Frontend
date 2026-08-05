import React, { useEffect, useMemo, useState } from 'react';
import { CheckIcon } from '../icons.jsx';
import { searchStudents } from '../../api/students.js';

const TABS = [
  { key: 'all', label: '전체 학생' },
  { key: 'dept', label: '학과 · 국가별' },
  { key: 'ind', label: '개별 선택' },
];

export default function AudienceTabs({
  audTab, onAudTabChange,
  totalStudentCount,
  audiencePreview,
  targetGroups,
  selectedDeptTargets, onToggleDeptTarget,
  selectedStudents, onToggleStudent,
}) {
  return (
    <>
      <div className="audTabs">
        {TABS.map((t) => (
          <button
            key={t.key}
            className={`audTab${audTab === t.key ? ' on' : ''}`}
            onClick={() => onAudTabChange(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className={`audPane${audTab === 'all' ? ' on' : ''}`}>
        <div style={{ fontSize: 12.5, color: 'var(--ink-soft)', background: 'var(--bg)', padding: '12px 14px', borderRadius: 11 }}>
          전체 등록 유학생 <strong>{totalStudentCount}명</strong>에게 발송됩니다.
        </div>
      </div>

      <div className={`audPane${audTab === 'dept' ? ' on' : ''}`}>
        <div className="deptTargetGrid">
          {targetGroups.length === 0 && (
            <div style={{ fontSize: 12, color: 'var(--muted)' }}>불러오는 중…</div>
          )}
          {targetGroups.map((g) => {
            const on = !!selectedDeptTargets[g.groupKey];
            return (
              <div key={`${g.type}-${g.groupKey}`} className={`deptTargetCard${on ? ' on' : ''}`} onClick={() => onToggleDeptTarget(g)}>
                <div className="checkbox">{on && <CheckIcon />}</div>
                <div>
                  <div className="n">{g.label}</div>
                  <div className="c">{g.count}명</div>
                </div>
              </div>
            );
          })}
        </div>
        <AudiencePreviewBar preview={audiencePreview} />
      </div>

      <div className={`audPane${audTab === 'ind' ? ' on' : ''}`}>
        <StudentPicker selectedStudents={selectedStudents} onToggleStudent={onToggleStudent} />
        <AudiencePreviewBar preview={audiencePreview} />
      </div>
    </>
  );
}

function AudiencePreviewBar({ preview }) {
  if (!preview) return null;
  return (
    <div style={{ fontSize: 12.5, color: 'var(--ink-soft)', background: 'var(--bg)', padding: '10px 14px', borderRadius: 11, marginTop: 10 }}>
      {preview.audienceLabel ? `${preview.audienceLabel} · ` : ''}
      <strong>{preview.recipientCount}명</strong>에게 발송됩니다.
    </div>
  );
}

function StudentPicker({ selectedStudents, onToggleStudent }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const { items } = await searchStudents({ keyword: query || undefined, size: 30 });
        if (!cancelled) setResults(items);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 250);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [query]);

  const selectedList = useMemo(() => Object.values(selectedStudents), [selectedStudents]);

  return (
    <>
      <div className="stuPicker">
        <div className="stuPickerSearch">
          <input placeholder="이름으로 검색" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div className="stuPickerList">
          {loading && <div style={{ padding: 12, fontSize: 12, color: 'var(--muted)' }}>검색 중…</div>}
          {!loading && results.map((s) => {
            const on = !!selectedStudents[s.id];
            return (
              <div key={s.id} className={`stuPickRow${on ? ' on' : ''}`} onClick={() => onToggleStudent(s)}>
                <div className="checkbox">{on && <CheckIcon size={9} />}</div>
                <div className="stuPickAvi" style={{ background: 'var(--brand)' }}>{s.name.charAt(0)}</div>
                <div className="stuPickName">{s.name}</div>
                <div className="stuPickMeta">{s.country}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="chipsTray">
        {selectedList.length === 0 ? (
          <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>선택된 학생이 없습니다</div>
        ) : (
          selectedList.map((s) => (
            <div className="selChip" key={s.id}>
              <div className="miniAvi" style={{ background: 'var(--brand)' }}>{s.name.charAt(0)}</div>
              {s.name}
              <span style={{ cursor: 'pointer' }} onClick={() => onToggleStudent(s)}>✕</span>
            </div>
          ))
        )}
      </div>
    </>
  );
}
