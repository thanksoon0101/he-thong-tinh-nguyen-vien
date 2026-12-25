// Chế độ demo: giả lập API ngay trong trình duyệt, lưu dữ liệu ở localStorage.
// Dùng khi không có backend (ví dụ chạy trong Figma hoặc mở bản demo trên mạng).
// Các quy tắc BR01–BR06 dùng chung file rules.js nên hành vi giống backend thật.
import {
  hasSeat, canCancel, checkInStatus, checkOutStatus, isLocked, applyNoShow,
  hoursWorked, RULES,
} from './rules.js';

const KEY = 'demo-db-v2';
const PASSWORD = '123456';

const day = (offset, h = 0, m = 0) => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  d.setHours(h, m, 0, 0);
  return d.toISOString();
};
const fromNow = (min) => new Date(Date.now() + min * 60000).toISOString();

function seed() {
  const users = [
    { id: 1, full_name: 'Ban tổ chức Đoàn trường', student_code: null, email: 'btc@thanglong.edu.vn', role: 'organizer', no_show_count: 0, locked_until: null },
    { id: 2, full_name: 'Nguyễn Văn An', student_code: 'SV001', email: 'an@thanglong.edu.vn', role: 'student', no_show_count: 0, locked_until: null },
    { id: 3, full_name: 'Trần Thị Bình', student_code: 'SV002', email: 'binh@thanglong.edu.vn', role: 'student', no_show_count: 0, locked_until: null },
    { id: 4, full_name: 'Lê Minh Châu', student_code: 'SV003', email: 'chau@thanglong.edu.vn', role: 'student', no_show_count: 0, locked_until: null },
    { id: 5, full_name: 'Phạm Quốc Dũng', student_code: 'SV004', email: 'dung@thanglong.edu.vn', role: 'student', no_show_count: 1, locked_until: null },
    { id: 6, full_name: 'Hoàng Gia Hân', student_code: 'SV005', email: 'han@thanglong.edu.vn', role: 'student', no_show_count: 0, locked_until: null },
  ];
  const events = [
    { id: 1, organizer_id: 1, name: 'Ngày hội hiến máu', location: 'Hội trường A', description: 'Hỗ trợ đón tiếp và hướng dẫn người hiến máu', start_at: day(3, 7), end_at: day(3, 17) },
    { id: 2, organizer_id: 1, name: 'Chủ nhật xanh', location: 'Khuôn viên trường', description: 'Dọn vệ sinh, trồng cây quanh khu ký túc xá', start_at: day(5, 6), end_at: day(5, 11) },
    { id: 3, organizer_id: 1, name: 'Đón tân sinh viên', location: 'Sảnh nhà B', description: 'Ca bắt đầu sau ít phút nữa, dùng để thử điểm danh QR', start_at: fromNow(5), end_at: fromNow(125) },
    { id: 4, organizer_id: 1, name: 'Tiếp sức mùa thi', location: 'Cổng trường', description: 'Hướng dẫn thí sinh và phụ huynh', start_at: day(-10, 7), end_at: day(-10, 15) },
  ];
  const shifts = [
    { id: 1, event_id: 1, name: 'Ca sáng', start_at: day(3, 7), end_at: day(3, 11), capacity: 20 },
    { id: 2, event_id: 1, name: 'Ca chiều', start_at: day(3, 13), end_at: day(3, 17), capacity: 1 },
    { id: 3, event_id: 2, name: 'Ca 1', start_at: day(5, 6), end_at: day(5, 8, 30), capacity: 30 },
    { id: 4, event_id: 2, name: 'Ca 2', start_at: day(5, 8, 30), end_at: day(5, 11), capacity: 30 },
    { id: 5, event_id: 3, name: 'Ca đón tiếp', start_at: fromNow(5), end_at: fromNow(125), capacity: 15 },
    { id: 6, event_id: 4, name: 'Ca sáng', start_at: day(-10, 7), end_at: day(-10, 11), capacity: 10 },
    { id: 7, event_id: 4, name: 'Ca chiều', start_at: day(-10, 11), end_at: day(-10, 15), capacity: 10 },
  ];
  const r = (id, shift_id, user_id, status) => ({ id, shift_id, user_id, status, created_at: day(-12), cancelled_at: null });
  const registrations = [
    r(1, 6, 2, 'completed'), r(2, 7, 2, 'registered'), r(3, 6, 4, 'completed'), r(4, 6, 5, 'absent'), r(5, 6, 6, 'completed'),
    r(6, 1, 2, 'registered'), r(7, 1, 4, 'registered'), r(8, 1, 5, 'registered'), r(9, 3, 4, 'registered'),
    r(10, 5, 2, 'registered'), r(11, 5, 4, 'registered'),
  ];
  const attendance = [
    { id: 1, registration_id: 1, check_in_at: day(-10, 6, 52), check_out_at: day(-10, 11, 5), hours: 4.22 },
    { id: 2, registration_id: 2, check_in_at: day(-10, 11, 5), check_out_at: null, hours: null },
    { id: 3, registration_id: 3, check_in_at: day(-10, 7), check_out_at: day(-10, 11), hours: 4 },
    { id: 4, registration_id: 5, check_in_at: day(-10, 7, 10), check_out_at: day(-10, 11), hours: 3.83 },
  ];
  return { users, events, shifts, registrations, attendance, qr_tokens: [] };
}

// Ca "Đón tân sinh viên" (id 5) luôn bắt đầu sau ít phút, để lúc nào mở demo cũng thử quét QR được.
// Chỉ dời giờ khi chưa ai điểm danh ca này.
function keepDemoShiftFresh(db) {
  const shift = db.shifts.find((s) => s.id === 5);
  const event = db.events.find((e) => e.id === 3);
  if (!shift || !event) return;
  const regIds = db.registrations.filter((r) => r.shift_id === 5).map((r) => r.id);
  const used = db.attendance.some((a) => regIds.includes(a.registration_id));
  const windowClosed = Date.now() > new Date(shift.start_at).getTime() + RULES.CHECKIN_AFTER_MIN * 60000;
  if (!used && windowClosed) {
    shift.start_at = event.start_at = fromNow(5);
    shift.end_at = event.end_at = fromNow(125);
    save(db);
  }
}

function load() {
  try {
    const db = JSON.parse(localStorage.getItem(KEY));
    if (db) { keepDemoShiftFresh(db); return db; }
  } catch { /* dữ liệu hỏng thì tạo lại */ }
  const db = seed();
  save(db);
  return db;
}
function save(db) {
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* bỏ qua */ }
}
export function resetDemo() {
  localStorage.removeItem(KEY);
}

const nextId = (rows) => rows.reduce((m, x) => Math.max(m, x.id), 0) + 1;
const fail = (message) => { throw new Error(message); };
const me = () => { try { return JSON.parse(localStorage.getItem('user')); } catch { return null; } };
const isOrganizer = (u) => u && (u.role === 'organizer' || u.role === 'admin');
const active = (s) => s === 'registered' || s === 'completed';
const token = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');

function requireOwnShift(db, user, shiftId) {
  if (!isOrganizer(user)) fail('Bạn không có quyền làm việc này');
  const shift = db.shifts.find((s) => s.id === shiftId) || fail('Không tìm thấy ca');
  const event = db.events.find((e) => e.id === shift.event_id);
  if (event.organizer_id !== user.id && user.role !== 'admin') fail('Bạn không phải Ban tổ chức của sự kiện này');
  return shift;
}

export async function mockApi(method, path, body = {}) {
  await new Promise((r) => setTimeout(r, 150)); // giống mạng thật một chút
  const db = load();
  const user = me();
  const now = new Date();
  let m;

  // Đăng nhập, đăng ký tài khoản
  if (method === 'POST' && path === '/auth/login') {
    if (!/@thanglong\.edu\.vn$/i.test(body.email || '')) fail('Chỉ chấp nhận email trường (@thanglong.edu.vn)');
    const u = db.users.find((x) => x.email === body.email);
    if (!u || body.password !== PASSWORD) fail('Sai email hoặc mật khẩu');
    return { token: 'demo', user: { id: u.id, role: u.role, full_name: u.full_name } };
  }
  if (method === 'POST' && path === '/auth/register') {
    if (!body.fullName || !body.email || !body.password) fail('Vui lòng nhập đủ họ tên, email và mật khẩu');
    if (!/@thanglong\.edu\.vn$/i.test(body.email)) fail('Chỉ chấp nhận email trường (@thanglong.edu.vn)');
    if (db.users.some((x) => x.email === body.email)) fail('Email này đã có tài khoản');
    const u = { id: nextId(db.users), full_name: body.fullName, student_code: body.studentCode || null, email: body.email, role: 'student', no_show_count: 0, locked_until: null };
    db.users.push(u); save(db);
    return { token: 'demo', user: { id: u.id, role: u.role, full_name: u.full_name } };
  }
  if (!user) fail('Bạn cần đăng nhập');

  const countActive = (shiftId) => db.registrations.filter((r) => r.shift_id === shiftId && active(r.status)).length;

  // Sự kiện
  if (method === 'GET' && path === '/events') {
    return db.events
      .filter((e) => new Date(e.end_at) >= now)
      .sort((a, b) => new Date(a.start_at) - new Date(b.start_at))
      .map((e) => ({ ...e, organizer: db.users.find((u) => u.id === e.organizer_id).full_name }));
  }
  if (method === 'GET' && (m = path.match(/^\/events\/(\d+)$/))) {
    const e = db.events.find((x) => x.id === Number(m[1])) || fail('Không tìm thấy sự kiện');
    const shifts = db.shifts.filter((s) => s.event_id === e.id)
      .sort((a, b) => new Date(a.start_at) - new Date(b.start_at))
      .map((s) => {
        const registered = countActive(s.id);
        const mine = db.registrations.find((r) => r.shift_id === s.id && r.user_id === user.id);
        return { ...s, registered, remaining: s.capacity - registered, my_status: mine ? mine.status : null };
      });
    return { ...e, shifts };
  }
  if (method === 'POST' && path === '/events') {
    if (!isOrganizer(user)) fail('Bạn không có quyền làm việc này');
    if (!body.name || !body.location || !body.startAt || !body.endAt) fail('Vui lòng nhập đủ tên, địa điểm và thời gian');
    if (new Date(body.endAt) <= new Date(body.startAt)) fail('Thời gian kết thúc phải sau thời gian bắt đầu');
    const e = { id: nextId(db.events), organizer_id: user.id, name: body.name, location: body.location, description: body.description || null, start_at: new Date(body.startAt).toISOString(), end_at: new Date(body.endAt).toISOString() };
    db.events.push(e); save(db);
    return { id: e.id };
  }
  if (method === 'POST' && (m = path.match(/^\/events\/(\d+)\/shifts$/))) {
    if (!isOrganizer(user)) fail('Bạn không có quyền làm việc này');
    const e = db.events.find((x) => x.id === Number(m[1])) || fail('Không tìm thấy sự kiện');
    if (e.organizer_id !== user.id && user.role !== 'admin') fail('Bạn không phải Ban tổ chức của sự kiện này');
    if (!body.name || !body.startAt || !body.endAt) fail('Vui lòng nhập đủ tên ca và thời gian');
    if (new Date(body.endAt) <= new Date(body.startAt)) fail('Giờ kết thúc phải sau giờ bắt đầu');
    const cap = Number(body.capacity);
    if (!Number.isInteger(cap) || cap <= 0) fail('Số chỗ phải là số nguyên lớn hơn 0');
    const s = { id: nextId(db.shifts), event_id: e.id, name: body.name, start_at: new Date(body.startAt).toISOString(), end_at: new Date(body.endAt).toISOString(), capacity: cap };
    db.shifts.push(s); save(db);
    return { id: s.id };
  }

  // Ca: đăng ký (BR01, BR02, BR05)
  if (method === 'POST' && (m = path.match(/^\/shifts\/(\d+)\/register$/))) {
    if (user.role !== 'student') fail('Bạn không có quyền làm việc này');
    const shift = db.shifts.find((s) => s.id === Number(m[1])) || fail('Không tìm thấy ca');
    if (new Date(shift.start_at) <= now) fail('Ca đã bắt đầu, không đăng ký được nữa');
    const u = db.users.find((x) => x.id === user.id);
    if (isLocked(u.locked_until, now)) fail(`Tài khoản bị khóa đăng ký đến ngày ${new Date(u.locked_until).toLocaleDateString('vi-VN')} do vắng không báo`);
    const mine = db.registrations.find((r) => r.shift_id === shift.id && r.user_id === user.id);
    if (mine && active(mine.status)) fail('Bạn đã đăng ký ca này');
    if (!hasSeat(shift.capacity, countActive(shift.id))) fail('Ca đã đủ người');
    const clash = db.registrations.some((r) => {
      if (r.user_id !== user.id || r.status !== 'registered' || r.shift_id === shift.id) return false;
      const o = db.shifts.find((s) => s.id === r.shift_id);
      return new Date(o.start_at) < new Date(shift.end_at) && new Date(shift.start_at) < new Date(o.end_at);
    });
    if (clash) fail('Bạn đã có ca trùng giờ');
    if (mine) Object.assign(mine, { status: 'registered', cancelled_at: null, created_at: now.toISOString() });
    else db.registrations.push({ id: nextId(db.registrations), shift_id: shift.id, user_id: user.id, status: 'registered', created_at: now.toISOString(), cancelled_at: null });
    save(db);
    return { message: 'Đăng ký ca thành công' };
  }
  if (method === 'GET' && (m = path.match(/^\/shifts\/(\d+)\/qr$/))) {
    const shift = requireOwnShift(db, user, Number(m[1]));
    for (const type of ['in', 'out']) {
      if (!db.qr_tokens.some((q) => q.shift_id === shift.id && q.type === type)) {
        db.qr_tokens.push({ id: nextId(db.qr_tokens), shift_id: shift.id, type, token: token() });
      }
    }
    save(db);
    const start = new Date(shift.start_at).getTime();
    const tokens = Object.fromEntries(db.qr_tokens.filter((q) => q.shift_id === shift.id).map((q) => [q.type, q.token]));
    return {
      shift: { id: shift.id, name: shift.name, start_at: shift.start_at, end_at: shift.end_at },
      checkInOpens: new Date(start - RULES.CHECKIN_BEFORE_MIN * 60000).toISOString(),
      checkInCloses: new Date(start + RULES.CHECKIN_AFTER_MIN * 60000).toISOString(),
      tokens,
    };
  }
  if (method === 'GET' && (m = path.match(/^\/shifts\/(\d+)\/attendance$/))) {
    const shift = requireOwnShift(db, user, Number(m[1]));
    const rows = db.registrations
      .filter((r) => r.shift_id === shift.id && r.status !== 'cancelled')
      .map((r) => {
        const u = db.users.find((x) => x.id === r.user_id);
        const a = db.attendance.find((x) => x.registration_id === r.id) || {};
        return { id: r.id, status: r.status, full_name: u.full_name, student_code: u.student_code, check_in_at: a.check_in_at || null, check_out_at: a.check_out_at || null, hours: a.hours ?? null };
      })
      .sort((a, b) => a.full_name.localeCompare(b.full_name, 'vi'));
    return { shift, rows };
  }
  if (method === 'POST' && (m = path.match(/^\/shifts\/(\d+)\/close$/))) {
    const shift = requireOwnShift(db, user, Number(m[1]));
    if (new Date(shift.end_at) > now) fail('Ca chưa kết thúc');
    const absent = db.registrations.filter((r) => r.shift_id === shift.id && r.status === 'registered' && !db.attendance.some((a) => a.registration_id === r.id));
    for (const r of absent) {
      const u = db.users.find((x) => x.id === r.user_id);
      const { noShowCount, lockedUntil } = applyNoShow(u.no_show_count, now);
      r.status = 'absent';
      u.no_show_count = noShowCount;
      if (lockedUntil) u.locked_until = lockedUntil.toISOString();
    }
    save(db);
    return { message: `Đã ghi vắng ${absent.length} người` };
  }

  // Đăng ký của tôi, giờ tình nguyện, hủy ca, quét QR
  if (method === 'GET' && path === '/registrations/mine') {
    return db.registrations
      .filter((r) => r.user_id === user.id && r.status !== 'cancelled')
      .map((r) => {
        const s = db.shifts.find((x) => x.id === r.shift_id);
        const e = db.events.find((x) => x.id === s.event_id);
        const a = db.attendance.find((x) => x.registration_id === r.id) || {};
        return { id: r.id, status: r.status, shift_id: s.id, shift_name: s.name, start_at: s.start_at, end_at: s.end_at, event_name: e.name, location: e.location, check_in_at: a.check_in_at || null, check_out_at: a.check_out_at || null, hours: a.hours ?? null };
      })
      .sort((a, b) => new Date(b.start_at) - new Date(a.start_at));
  }
  if (method === 'GET' && path === '/registrations/hours') {
    const total = db.attendance
      .filter((a) => a.check_out_at && db.registrations.find((r) => r.id === a.registration_id)?.user_id === user.id)
      .reduce((sum, a) => sum + Number(a.hours), 0);
    return { totalHours: Math.round(total * 100) / 100 };
  }
  if (method === 'DELETE' && (m = path.match(/^\/registrations\/(\d+)$/))) {
    const r = db.registrations.find((x) => x.id === Number(m[1]) && x.user_id === user.id);
    if (!r || r.status !== 'registered') fail('Không tìm thấy ca đã đăng ký');
    const s = db.shifts.find((x) => x.id === r.shift_id);
    if (!canCancel(new Date(s.start_at), now)) fail('Chỉ được hủy trước 24 giờ');
    r.status = 'cancelled'; r.cancelled_at = now.toISOString();
    save(db);
    return { message: 'Đã hủy ca' };
  }
  if (method === 'POST' && path === '/registrations/scan') {
    const q = db.qr_tokens.find((x) => x.token === (body.token || '').trim()) || fail('Mã QR không hợp lệ');
    const shift = db.shifts.find((s) => s.id === q.shift_id);
    const reg = db.registrations.find((r) => r.shift_id === shift.id && r.user_id === user.id && active(r.status));
    if (!reg) fail('Bạn chưa đăng ký ca này');
    const att = db.attendance.find((a) => a.registration_id === reg.id);
    const start = new Date(shift.start_at);
    if (q.type === 'in') {
      if (att) fail('Bạn đã điểm danh vào');
      const st = checkInStatus(start, now);
      if (st === 'too_early') fail('Chưa đến giờ điểm danh');
      if (st === 'expired') fail('Mã QR đã hết hạn');
      db.attendance.push({ id: nextId(db.attendance), registration_id: reg.id, check_in_at: now.toISOString(), check_out_at: null, hours: null });
      save(db);
      return { message: 'Điểm danh vào thành công', time: now };
    }
    if (!att) fail('Bạn chưa điểm danh vào');
    if (att.check_out_at) fail('Bạn đã điểm danh ra');
    const st = checkOutStatus(start, new Date(shift.end_at), now);
    if (st === 'too_early') fail('Ca chưa bắt đầu');
    if (st === 'expired') fail('Mã QR đã hết hạn');
    att.check_out_at = now.toISOString();
    att.hours = hoursWorked(att.check_in_at, now);
    reg.status = 'completed';
    save(db);
    return { message: `Điểm danh ra thành công, được cộng ${att.hours} giờ`, hours: att.hours };
  }

  // Chỉ dùng trong chế độ demo: lấy mã QR của một ca để bấm thử mà không cần camera
  if (method === 'GET' && (m = path.match(/^\/demo\/qr\/(\d+)$/))) {
    const shiftId = Number(m[1]);
    for (const type of ['in', 'out']) {
      if (!db.qr_tokens.some((x) => x.shift_id === shiftId && x.type === type)) {
        db.qr_tokens.push({ id: nextId(db.qr_tokens), shift_id: shiftId, type, token: token() });
      }
    }
    save(db);
    return Object.fromEntries(db.qr_tokens.filter((x) => x.shift_id === shiftId).map((x) => [x.type, x.token]));
  }

  fail('Không tìm thấy chức năng ' + method + ' ' + path);
}
