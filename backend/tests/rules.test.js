// Chạy: npm test
// Kiểm thử các ca biên của BR01–BR06 (khớp TC trong bảng 5.1)
const test = require('node:test');
const assert = require('node:assert');
const r = require('../src/rules');

const at = (s) => new Date(s);
const start = at('2026-12-26T07:00:00+07:00');
const end = at('2026-12-26T11:00:00+07:00');
const minutes = (m) => new Date(start.getTime() + m * 60000);

test('BR01: còn chỗ / hết chỗ (TC08, TC09)', () => {
  assert.equal(r.hasSeat(20, 19), true);
  assert.equal(r.hasSeat(20, 20), false);
});

test('BR02: trùng giờ, ca liền kề không tính trùng (TC11, TC12)', () => {
  assert.equal(r.overlaps(start, end, at('2026-12-26T08:00:00+07:00'), at('2026-12-26T10:00:00+07:00')), true);
  assert.equal(r.overlaps(start, end, end, at('2026-12-26T13:00:00+07:00')), false);
});

test('BR03: hủy khi còn 25 giờ, đúng 24 giờ, 23 giờ 59 phút (TC14–TC16)', () => {
  const H = 3600000;
  assert.equal(r.canCancel(start, new Date(start - 25 * H)), true);
  assert.equal(r.canCancel(start, new Date(start - 24 * H)), true);
  assert.equal(r.canCancel(start, new Date(start - 24 * H + 60000)), false);
});

test('BR04: khung quét vào (TC17–TC20)', () => {
  assert.equal(r.checkInStatus(start, minutes(-16)), 'too_early');
  assert.equal(r.checkInStatus(start, minutes(-15)), 'ok');
  assert.equal(r.checkInStatus(start, minutes(30)), 'ok');
  assert.equal(r.checkInStatus(start, minutes(31)), 'expired');
});

test('BR05: vắng lần 1 chưa khóa, lần 2 khóa 30 ngày (TC26–TC28)', () => {
  const now = at('2026-12-26T12:00:00+07:00');
  const first = r.applyNoShow(0, now);
  assert.equal(first.lockedUntil, null);
  const second = r.applyNoShow(first.noShowCount, now);
  assert.equal(second.lockedUntil.getTime() - now.getTime(), 30 * 86400000);
  assert.equal(r.isLocked(second.lockedUntil, new Date(now.getTime() + 29 * 86400000)), true);
  assert.equal(r.isLocked(second.lockedUntil, new Date(now.getTime() + 31 * 86400000)), false);
});

test('BR06: chỉ cộng giờ khi có đủ vào và ra (TC24, TC25)', () => {
  assert.equal(r.hoursWorked(start, end), 4);
  assert.equal(r.hoursWorked(start, null), null);
});

test('Email trường (TC01, TC02)', () => {
  assert.equal(r.isSchoolEmail('an@thanglong.edu.vn', 'thanglong.edu.vn'), true);
  assert.equal(r.isSchoolEmail('an@gmail.com', 'thanglong.edu.vn'), false);
});

test('Ca phải nằm trong thời gian sự kiện', () => {
  const eStart = new Date('2026-12-26T07:00:00'), eEnd = new Date('2026-12-26T17:00:00');
  const at = (h) => new Date(`2026-12-26T${h}:00`);
  assert.equal(r.shiftInsideEvent(eStart, eEnd, at('07:00'), at('11:00')), true);  // trùng giờ bắt đầu sự kiện
  assert.equal(r.shiftInsideEvent(eStart, eEnd, at('13:00'), at('17:00')), true);  // trùng giờ kết thúc
  assert.equal(r.shiftInsideEvent(eStart, eEnd, at('06:30'), at('09:00')), false); // bắt đầu trước sự kiện
  assert.equal(r.shiftInsideEvent(eStart, eEnd, at('16:00'), at('17:30')), false); // kết thúc sau sự kiện
});
