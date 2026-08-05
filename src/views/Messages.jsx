import React, { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import StudentList from '../components/messages/StudentList.jsx';
import ChatPane from '../components/messages/ChatPane.jsx';

export default function Messages() {
  const { threads, curThreadId, curThreadMessages, openThread, sendChatMessage, startThreadWithStudent } = useApp();
  const [query, setQuery] = useState('');
  // 아직 스레드가 없는 학생을 검색해서 선택한 경우 (첫 메시지를 보내기 전까지 임시 상태)
  const [pendingStudent, setPendingStudent] = useState(null);

  const curThread = threads.find((t) => t.threadId === curThreadId) || null;

  function handleSelectThread(threadId) {
    setPendingStudent(null);
    openThread(threadId);
  }

  function handleSelectNewStudent(student) {
    setPendingStudent(student);
  }

  async function handleSend(text) {
    if (pendingStudent) {
      await startThreadWithStudent(pendingStudent.id, text);
      setPendingStudent(null);
      return;
    }
    if (curThreadId) {
      await sendChatMessage(curThreadId, text);
    }
  }

  return (
    <div className="msgLayout">
      <StudentList
        threads={threads}
        query={query}
        onQueryChange={setQuery}
        curThreadId={curThreadId}
        onSelectThread={handleSelectThread}
        onSelectNewStudent={handleSelectNewStudent}
      />
      <ChatPane
        thread={curThread}
        pendingStudent={pendingStudent}
        messages={pendingStudent ? [] : curThreadMessages}
        onSend={handleSend}
      />
    </div>
  );
}
