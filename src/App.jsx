import React from 'react';
import { useApp } from './context/AppContext.jsx';
import AuthScreen from './components/auth/AuthScreen.jsx';
import Sidebar from './components/Sidebar.jsx';
import Topbar from './components/Topbar.jsx';
import Toast from './components/Toast.jsx';
import Dashboard from './views/Dashboard.jsx';
import Compose from './views/Compose.jsx';
import SentList from './views/SentList.jsx';
import Messages from './views/Messages.jsx';

const VIEWS = {
  dash: Dashboard,
  compose: Compose,
  sent: SentList,
  messages: Messages,
};

export default function App() {
  const { currentUser, authChecked, view } = useApp();

  if (!authChecked) {
    return <div className="appBootLoading">불러오는 중…</div>;
  }

  if (!currentUser) {
    return (
      <>
        <AuthScreen />
        <Toast />
      </>
    );
  }

  const ActiveView = VIEWS[view] ?? Dashboard;

  return (
    <div className="app">
      <Sidebar />
      <div className="main">
        <Topbar />
        <div className="content">
          <ActiveView />
        </div>
      </div>
      <Toast />
    </div>
  );
}
