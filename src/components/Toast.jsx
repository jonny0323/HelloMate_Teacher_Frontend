import React from 'react';
import { useApp } from '../context/AppContext.jsx';

export default function Toast() {
  const { toast } = useApp();
  return (
    <div className={`toast${toast.show ? ' show' : ''}`}>
      <span>{toast.icon}</span>
      <span>{toast.text}</span>
    </div>
  );
}
