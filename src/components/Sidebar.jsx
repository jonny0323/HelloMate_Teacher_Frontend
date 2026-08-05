import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { DashboardIcon, ComposeIcon, SentIcon, MessagesIcon } from './icons.jsx';

const NAV_ITEMS = [
  { key: 'dash', label: '대시보드', group: null, Icon: DashboardIcon },
  { key: 'compose', label: '새 공지 작성', group: '공지사항', Icon: ComposeIcon },
  { key: 'sent', label: '발송함', group: '공지사항', Icon: SentIcon },
  { key: 'messages', label: '개별 메시지', group: '학생', Icon: MessagesIcon, badge: true },
];

export default function Sidebar() {
  const { view, setView, currentUser, logout, unreadThreadCount } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  let lastGroup = null;

  return (
    <div className="sidebar">
      <div className="brand">
        <div className="brandMark">H</div>
        <div>
          <div className="brandTxt">HelloMate</div>
          <div className="brandSub">직원 관리자 콘솔</div>
        </div>
      </div>

      {NAV_ITEMS.map((item) => {
        const showGroupLabel = item.group && item.group !== lastGroup;
        lastGroup = item.group;
        return (
          <div className="navGroup" key={item.key}>
            {showGroupLabel && <div className="navLbl">{item.group}</div>}
            <button
              className={`navBtn${view === item.key ? ' on' : ''}`}
              onClick={() => setView(item.key)}
            >
              <item.Icon />
              {item.label}
              {item.badge && unreadThreadCount > 0 && <span className="navBadge">{unreadThreadCount}</span>}
            </button>
          </div>
        );
      })}

      <div className="userMenu" ref={menuRef}>
        <div className={`userMenuPop${menuOpen ? ' show' : ''}`}>
          <div className="userMenuItem danger" onClick={logout}>로그아웃</div>
        </div>
        <div className="sideFoot" style={{ cursor: 'pointer' }} onClick={() => setMenuOpen((v) => !v)}>
          <div className="meAvi">{currentUser?.name?.charAt(0)}</div>
          <div>
            <div className="meName">{currentUser?.name}</div>
            <div className="meRole">{currentUser?.position}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
