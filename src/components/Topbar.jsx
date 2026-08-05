import React from 'react';
import { useApp } from '../context/AppContext.jsx';
import { PlusIcon } from './icons.jsx';

const TITLES = {
  dash: ['대시보드', '오늘의 공지 발송 현황과 학생 메시지를 한눈에 확인하세요'],
  compose: ['새 공지 작성', '학생 화면에 실제로 어떻게 보이는지 확인하며 작성하세요'],
  sent: ['발송함', '지금까지 발송한 공지사항과 열람 현황을 확인하세요'],
  messages: ['개별 메시지', '학생과 1:1로 대화하고 문의에 답변하세요'],
};

export default function Topbar() {
  const { view, setView } = useApp();
  const [title, subtitle] = TITLES[view];

  return (
    <div className="topbar">
      <div>
        <div className="pageTitle">{title}</div>
        <div className="pageSub">{subtitle}</div>
      </div>
      <button className="btn btnPri" onClick={() => setView('compose')}>
        <PlusIcon />
        새 공지 작성
      </button>
    </div>
  );
}
