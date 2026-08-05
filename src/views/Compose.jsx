import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import DeptSelector from '../components/compose/DeptSelector.jsx';
import AudienceTabs from '../components/compose/AudienceTabs.jsx';
import PreviewPhone from '../components/compose/PreviewPhone.jsx';
import { SendIcon } from '../components/icons.jsx';
import { depts } from '../data/mockData.js';
import { getTargetGroups } from '../api/students.js';
import { uploadNoticeFile, previewAudienceCount } from '../api/notices.js';

const EMPTY_FORM = {
  curDept: 'international',
  title: '',
  body: '',
  urgent: false,
  file: null,
  audTab: 'all',
  selectedDeptTargets: {}, // { [groupKey]: { groupKey, label, type, count } }
  selectedStudents: {}, // { [studentId]: { id, name, country } }
};

export default function Compose() {
  const { sendNotice, showToast, setView, dashboard } = useApp();
  const [form, setForm] = useState(EMPTY_FORM);
  const [targetGroups, setTargetGroups] = useState([]);
  const [sending, setSending] = useState(false);
  const fileInputRef = useRef(null);

  const totalStudentCount = dashboard?.stats?.activeStudentCount ?? 0;
  const dept = depts.find((d) => d.key === form.curDept);
  const [audiencePreview, setAudiencePreview] = useState(null); // { recipientCount, audienceLabel }

  useEffect(() => {
    getTargetGroups().then(setTargetGroups).catch(() => showToast('대상 그룹을 불러오지 못했습니다', '⚠️'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 대상 선택이 바뀔 때마다 실제 수신자 수를 미리 조회한다.
  useEffect(() => {
    if (form.audTab === 'all') {
      setAudiencePreview(null);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        if (form.audTab === 'ind') {
          const studentIds = Object.keys(form.selectedStudents);
          if (!studentIds.length) { setAudiencePreview(null); return; }
          const preview = await previewAudienceCount({ mode: 'individual', studentIds });
          if (!cancelled) setAudiencePreview(preview);
        } else if (form.audTab === 'dept') {
          const groups = Object.values(form.selectedDeptTargets);
          if (!groups.length) { setAudiencePreview(null); return; }
          const countryKeys = groups.filter((g) => g.type === 'COUNTRY').map((g) => g.groupKey);
          const majorKeys = groups.filter((g) => g.type === 'MAJOR').map((g) => g.groupKey);
          const preview = await previewAudienceCount({ mode: 'group', countryKeys, majorKeys });
          if (!cancelled) setAudiencePreview(preview);
        }
      } catch {
        if (!cancelled) setAudiencePreview(null);
      }
    }, 300);

    return () => { cancelled = true; clearTimeout(timer); };
  }, [form.audTab, form.selectedDeptTargets, form.selectedStudents]);

  function update(patch) {
    setForm((f) => ({ ...f, ...patch }));
  }

  function toggleDeptTarget(group) {
    setForm((f) => {
      const next = { ...f.selectedDeptTargets };
      if (next[group.groupKey]) delete next[group.groupKey];
      else next[group.groupKey] = group;
      return { ...f, selectedDeptTargets: next };
    });
  }

  function toggleStudent(student) {
    setForm((f) => {
      const next = { ...f.selectedStudents };
      if (next[student.id]) delete next[student.id];
      else next[student.id] = student;
      return { ...f, selectedStudents: next };
    });
  }

  function resetCompose() {
    setForm(EMPTY_FORM);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  async function handleSend() {
    const title = form.title.trim();
    const body = form.body.trim();
    if (!title || !body) {
      showToast('제목과 내용을 입력해 주세요', '⚠️');
      return;
    }

    let audienceMode = 'all';
    let countryKeys = [];
    let majorKeys = [];
    let studentIds = [];

    if (form.audTab === 'ind') {
      studentIds = Object.keys(form.selectedStudents);
      if (!studentIds.length) {
        showToast('받는 학생을 선택해 주세요', '⚠️');
        return;
      }
      audienceMode = 'individual';
    } else if (form.audTab === 'dept') {
      const groups = Object.values(form.selectedDeptTargets);
      if (!groups.length) {
        showToast('대상 그룹을 선택해 주세요', '⚠️');
        return;
      }
      countryKeys = groups.filter((g) => g.type === 'COUNTRY').map((g) => g.groupKey);
      majorKeys = groups.filter((g) => g.type === 'MAJOR').map((g) => g.groupKey);
      audienceMode = 'group';
    }

    setSending(true);
    try {
      let fileIds = [];
      if (form.file) {
        const fileId = await uploadNoticeFile(form.file);
        fileIds = [fileId];
      }

      await sendNotice({
        department: dept.name,
        title,
        content: body,
        urgent: form.urgent,
        audienceMode,
        countryKeys,
        majorKeys,
        studentIds,
        fileIds,
      });

      showToast('공지가 발송되었습니다', '✅');
      resetCompose();
      setTimeout(() => setView('sent'), 700);
    } catch (e) {
      showToast(e.message || '공지 발송에 실패했습니다', '⚠️');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="composeGrid">
      <div className="card formCard">
        <div className="fLabel">보내는 부서</div>
        <DeptSelector curDept={form.curDept} onChange={(key) => update({ curDept: key })} />

        <div className="fLabel">제목</div>
        <input
          className="inp"
          placeholder="예: 2026년 1학기 외국인 학생 건강보험 신청 안내"
          value={form.title}
          onChange={(e) => update({ title: e.target.value })}
        />

        <div className="fLabel">내용</div>
        <textarea
          className="inp"
          placeholder="학생에게 전달할 내용을 입력하세요. 문장은 명확하고 간결하게 작성해 주세요."
          value={form.body}
          onChange={(e) => update({ body: e.target.value })}
        />

        <div className="fLabel">
          긴급 공지<span className="fHint">중요 공지는 학생 화면 상단에 강조 표시됩니다</span>
        </div>
        <div className="urgentRow">
          <div className={`toggle${form.urgent ? ' on' : ''}`} onClick={() => update({ urgent: !form.urgent })}>
            <div className="kn" />
          </div>
          <div style={{ fontSize: 12.5, color: 'var(--ink-soft)' }}>이 공지를 긴급 공지로 표시</div>
        </div>

        <div className="fLabel">첨부파일</div>
        <input
          ref={fileInputRef}
          type="file"
          style={{ display: 'none' }}
          onChange={(e) => update({ file: e.target.files?.[0] ?? null })}
        />
        <div className="attachBox" onClick={() => fileInputRef.current?.click()}>
          {form.file ? (
            <>📄 첨부됨: {form.file.name} <span style={{ color: 'var(--brand-dark)', fontWeight: 600 }}>(변경)</span></>
          ) : (
            '📎 클릭하여 파일 첨부 (PDF, DOCX, 이미지)'
          )}
        </div>

        <div className="fLabel">받는 사람</div>
        <AudienceTabs
          audTab={form.audTab}
          onAudTabChange={(t) => update({ audTab: t })}
          totalStudentCount={totalStudentCount}
          audiencePreview={audiencePreview}
          targetGroups={targetGroups}
          selectedDeptTargets={form.selectedDeptTargets}
          onToggleDeptTarget={toggleDeptTarget}
          selectedStudents={form.selectedStudents}
          onToggleStudent={toggleStudent}
        />

        <div className="formFoot">
          <button className="btn btnLine" onClick={resetCompose} disabled={sending}>초기화</button>
          <button className="btn btnGhost" onClick={() => showToast('임시저장 되었습니다', '💾')} disabled={sending}>임시저장</button>
          <button className="btn btnPri" onClick={handleSend} disabled={sending}>
            <SendIcon />
            {sending ? '발송 중…' : '공지 발송하기'}
          </button>
        </div>
      </div>

      <PreviewPhone title={form.title} body={form.body} dept={dept} urgent={form.urgent} />
    </div>
  );
}
