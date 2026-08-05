import React from 'react';

export function CheckIcon({ size = 10, color = '#fff' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 10 10">
      <path d="M1.5 5l2.3 2.5L8.5 2.5" stroke={color} strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function SearchIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <circle cx="6" cy="6" r="4.3" stroke="#93AEC3" strokeWidth="1.3" />
      <path d="M9.2 9.2L12 12" stroke="#93AEC3" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function PlusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path d="M7 2v10M2 7h10" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function SendIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M2 8h11M8 3l5 5-5 5" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ArrowSendIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path d="M2 7h9M7 3l4 4-4 4" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ResendIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path d="M2 7a5 5 0 019-3M12 7a5 5 0 01-9 3" stroke="#4C6E89" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function TrashIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path d="M3 4h8M5.5 4V2.8h3V4M4 4l.6 8h4.8L10 4" stroke="#4C6E89" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function DashboardIcon() {
  return (
    <svg className="ico" viewBox="0 0 20 20" fill="none">
      <rect x="3" y="3" width="6" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
      <rect x="11" y="3" width="6" height="4" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
      <rect x="11" y="9" width="6" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
      <rect x="3" y="12" width="6" height="5" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export function ComposeIcon() {
  return (
    <svg className="ico" viewBox="0 0 20 20" fill="none">
      <path d="M11 3.5l5.5 5.5-8 8H3v-5.5l8-8z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}

export function SentIcon() {
  return (
    <svg className="ico" viewBox="0 0 20 20" fill="none">
      <path d="M3 5h14M3 10h14M3 15h9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function MessagesIcon() {
  return (
    <svg className="ico" viewBox="0 0 20 20" fill="none">
      <path d="M3 5.5A2.5 2.5 0 015.5 3h9A2.5 2.5 0 0117 5.5v6A2.5 2.5 0 0114.5 14H8l-4 3v-3H5.5A2.5 2.5 0 013 11.5v-6z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}
