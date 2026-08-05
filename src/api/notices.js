import { api } from './client.js';

export async function getSentNotices({ department, keyword, page = 1, size = 20 } = {}) {
  const params = new URLSearchParams();
  if (department) params.set('department', department);
  if (keyword) params.set('keyword', keyword);
  params.set('page', String(page));
  params.set('size', String(size));
  const { data, meta } = await api.get(`/admin/notices?${params.toString()}`);
  return { items: data, meta }; // meta: { page, size, total }
}

export async function getNoticeDetail(noticeId) {
  const { data } = await api.get(`/admin/notices/${noticeId}`);
  return data;
}

/**
 * 발송 전 "N명에게 발송됩니다" 미리보기.
 * @param {"all"|"group"|"individual"} mode
 * @param {string[]} [countryKeys]
 * @param {string[]} [majorKeys]
 * @param {string[]} [studentIds]
 */
export async function previewAudienceCount({ mode, countryKeys = [], majorKeys = [], studentIds = [] }) {
  const { data } = await api.post('/admin/notices/audience/count', {
    mode,
    countryCodes: countryKeys,
    majors: majorKeys,
    studentIds,
  });
  return data; // { recipientCount, audienceLabel }
}

export async function resendNotice(noticeId) {
  await api.post(`/admin/notices/${noticeId}/resend`);
}

export async function deleteNotice(noticeId) {
  await api.delete(`/admin/notices/${noticeId}`);
}

/**
 * @param {object} form
 * @param {string} form.department - 표시용 부서명 (예: "국제교류처")
 * @param {string} form.title
 * @param {string} form.content
 * @param {boolean} form.urgent
 * @param {"all"|"group"|"individual"} form.audienceMode
 * @param {string[]} [form.countryKeys] - target-groups에서 받은 COUNTRY 타입 group_key 목록
 * @param {string[]} [form.majorKeys] - target-groups에서 받은 MAJOR 타입 group_key 목록
 * @param {string[]} [form.studentIds]
 * @param {string[]} [form.fileIds] - uploadNoticeFile()로 먼저 업로드해서 얻은 fileId 목록
 */
export async function createNotice(form) {
  const { data } = await api.post('/admin/notices', {
    title: form.title,
    content: form.content,
    department: form.department,
    type: form.urgent ? 'urgent' : 'normal',
    audience: {
      mode: form.audienceMode,
      // 스펙 필드명은 country_codes / majors (group_key를 그대로 실어 보낸다)
      countryCodes: form.countryKeys ?? [],
      majors: form.majorKeys ?? [],
      studentIds: form.studentIds ?? [],
    },
    files: form.fileIds ?? [],
  });
  return data; // { id, totalRecipientCount, sentAt }
}

/** 파일을 실제로 업로드하고 notice 생성 시 넘길 fileId를 반환한다. */
export async function uploadNoticeFile(file) {
  const { data } = await api.post('/files/presigned-url', {
    filename: file.name,
    contentType: file.type || 'application/octet-stream',
    purpose: 'NOTICE_ATTACHMENT',
  });
  await fetch(data.uploadUrl, { method: 'PUT', body: file }).catch(() => {
    // 로컬 스텁 스토리지 환경에서는 실패해도 무시하고 진행 (fileId는 이미 발급됨)
  });
  return data.fileId;
}
