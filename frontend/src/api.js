// Gọi API backend, tự gắn token đăng nhập.
// Nếu không có backend (mở trong Figma hoặc bản demo), tự chuyển sang chế độ demo ở mockApi.js.
import { mockApi } from './mockApi.js';

export function getUser() {
  try {
    return JSON.parse(localStorage.getItem('user'));
  } catch {
    return null;
  }
}

export function saveLogin({ token, user }) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
}

export function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

// Về trang chủ và tải lại để thanh trên cùng cập nhật người dùng
export function goHome() {
  window.location.hash = '#/';
  window.location.reload();
}

// Kiểm tra một lần xem backend có chạy không
let modePromise = null;
export function isDemo() {
  if (!modePromise) {
    modePromise = (async () => {
      if (import.meta.env.VITE_DEMO === 'true') return true;
      try {
        const res = await fetch('/api/health');
        const data = await res.json();
        return !data.ok;
      } catch {
        return true;
      }
    })();
  }
  return modePromise;
}

export async function api(method, path, body) {
  if (await isDemo()) return mockApi(method, path, body);

  const token = localStorage.getItem('token');
  const res = await fetch('/api' + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== '/auth/login') {
    logout();
    window.location.hash = '#/login';
  }
  if (!res.ok) throw new Error(data.message || 'Có lỗi xảy ra');
  return data;
}

export const fmt = (d) =>
  new Date(d).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });

const pad = (n) => String(n).padStart(2, '0');
export const hm = (d) => { const x = new Date(d); return `${pad(x.getHours())}:${pad(x.getMinutes())}`; };
export const dmy = (d) => new Date(d).toLocaleDateString('vi-VN');
export const timeRange = (a, b) => `${hm(a)} – ${hm(b)}`;
export const badge = (d) => { const x = new Date(d); return { day: pad(x.getDate()), month: `Th${x.getMonth() + 1}` }; };
