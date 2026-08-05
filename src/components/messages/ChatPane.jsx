import React, { useEffect, useRef, useState } from 'react';
import { colorFromString, initialOf } from '../../utils/color.js';

function formatTime(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
}

export default function ChatPane({ thread, pendingStudent, messages, onSend }) {
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const bodyRef = useRef(null);

  const counterpartId = thread?.counterpartId ?? pendingStudent?.id ?? null;
  const counterpartName = thread?.counterpartName ?? pendingStudent?.name ?? null;

  useEffect(() => {
    setText('');
  }, [counterpartId]);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [messages?.length]);

  if (!counterpartId) {
    return (
      <div className="chatPane">
        <div className="emptyChat">
          💬
          <div>왼쪽 목록에서 학생을 선택하거나<br />검색해서 대화를 시작하세요</div>
        </div>
      </div>
    );
  }

  async function handleSend() {
    const trimmed = text.trim();
    if (!trimmed || sending) return;
    setSending(true);
    try {
      await onSend(trimmed);
      setText('');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="chatPane">
      <div className="chatHead">
        <div className="stuAvi" style={{ background: colorFromString(counterpartName) }}>{initialOf(counterpartName)}</div>
        <div>
          <div className="chatHeadName">{counterpartName}</div>
          {pendingStudent && (
            <div className="chatHeadMeta">{pendingStudent.country} · {pendingStudent.major || ''} {pendingStudent.grade || ''}</div>
          )}
        </div>
      </div>

      <div className="chatBody" ref={bodyRef}>
        {pendingStudent && messages.length === 0 && (
          <div style={{ padding: '16px 20px', color: 'var(--muted)', fontSize: 12.5, textAlign: 'center' }}>
            아직 나눈 대화가 없습니다. 첫 메시지를 보내면 대화가 시작됩니다.
          </div>
        )}
        {messages.map((m) => (
          <div className={`mrow2${m.senderType === 'teacher' ? ' me' : ''}`} key={m.id}>
            <div>
              <div className="bubble2">{m.content}</div>
              <div className="btime2">{formatTime(m.createdAt)}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="chatInputBar">
        <textarea
          placeholder="메시지를 입력하세요"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
        />
        <button className="sendCircle" onClick={handleSend} disabled={sending}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M2 8h11M8 3l5 5-5 5" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}
