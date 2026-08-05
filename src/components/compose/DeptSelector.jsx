import React from 'react';
import { depts } from '../../data/mockData.js';

export default function DeptSelector({ curDept, onChange }) {
  return (
    <div className="deptRow">
      {depts.map((d) => (
        <button
          key={d.key}
          className={`deptChip${d.key === curDept ? ' on' : ''}`}
          onClick={() => onChange(d.key)}
        >
          {d.name}
        </button>
      ))}
    </div>
  );
}
