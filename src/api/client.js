// 백엔드(Spring Boot) 공통 fetch 래퍼.
// - 백엔드 JSON은 전역 snake_case(Jackson SNAKE_CASE 전략)로 나가고 들어온다.
//   프론트 코드는 계속 camelCase로 짜기 위해 여기서 재귀적으로 변환한다.
// - 응답은 항상 { success, data, meta, error } 형태(ApiResponse<T>)로 온다.
// - access token 만료(401) 시 refresh token으로 한 번 재시도한다.

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

const ACCESS_TOKEN_KEY = 'hm_admin_access_token';
const REFRESH_TOKEN_KEY = 'hm_admin_refresh_token';

export const tokenStore = {
  get access() {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  },
  get refresh() {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  },
  set(accessToken, refreshToken) {
    if (accessToken) localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    if (refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  },
  clear() {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  },
};

export class ApiError extends Error {
  constructor(status, code, message) {
    super(message || '요청 처리 중 오류가 발생했습니다.');
    this.status = status;
    this.code = code;
  }
}

function camelToSnake(str) {
  return str.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);
}

function snakeToCamel(str) {
  return str.replace(/_([a-z0-9])/g, (_, c) => c.toUpperCase());
}

function transformKeys(value, transformer) {
  if (Array.isArray(value)) {
    return value.map((item) => transformKeys(item, transformer));
  }
  if (value && typeof value === 'object' && !(value instanceof File) && !(value instanceof Blob)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, v]) => [transformer(key), transformKeys(v, transformer)])
    );
  }
  return value;
}

let refreshPromise = null;

async function refreshTokens() {
  if (!tokenStore.refresh) {
    throw new ApiError(401, 'NO_REFRESH_TOKEN', '다시 로그인해 주세요.');
  }
  if (!refreshPromise) {
    refreshPromise = fetch(`${BASE_URL}/auth/staff/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: tokenStore.refresh }),
    })
      .then((res) => res.json())
      .then((json) => {
        if (!json.success) {
          throw new ApiError(401, json.error?.code, json.error?.message);
        }
        tokenStore.set(json.data.access_token, json.data.refresh_token);
        return json.data.access_token;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

/**
 * @param {string} path - "/admin/notices" 처럼 BASE_URL 뒤에 붙는 경로
 * @param {object} options
 * @param {"GET"|"POST"|"PATCH"|"DELETE"} [options.method]
 * @param {object} [options.body] - camelCase 객체. 내부에서 snake_case로 변환해 보낸다.
 * @param {boolean} [options.auth] - false면 Authorization 헤더를 붙이지 않는다 (로그인/회원가입 등).
 */
export async function apiRequest(path, { method = 'GET', body, auth = true, _retry = true } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth && tokenStore.access) {
    headers.Authorization = `Bearer ${tokenStore.access}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(transformKeys(body, camelToSnake)) : undefined,
  });

  if (res.status === 401 && auth && _retry) {
    try {
      await refreshTokens();
      return apiRequest(path, { method, body, auth, _retry: false });
    } catch (err) {
      tokenStore.clear();
      throw new ApiError(401, 'SESSION_EXPIRED', '세션이 만료되었습니다. 다시 로그인해 주세요.');
    }
  }

  const text = await res.text();
  const json = text ? JSON.parse(text) : { success: res.ok };

  if (!json.success) {
    throw new ApiError(res.status, json.error?.code, json.error?.message);
  }

  return {
    data: transformKeys(json.data, snakeToCamel),
    meta: transformKeys(json.meta, snakeToCamel),
  };
}

export const api = {
  get: (path) => apiRequest(path),
  post: (path, body, opts) => apiRequest(path, { method: 'POST', body, ...opts }),
  patch: (path, body) => apiRequest(path, { method: 'PATCH', body }),
  delete: (path) => apiRequest(path, { method: 'DELETE' }),
};
