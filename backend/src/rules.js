// Các quy tắc nghiệp vụ BR01–BR06, viết thành hàm thuần để dễ test.
// Mọi thời gian là đối tượng Date.

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const RULES = {
  CANCEL_BEFORE_HOURS: 24,      // BR03
  CHECKIN_BEFORE_MIN: 15,       // BR04
  CHECKIN_AFTER_MIN: 30,        // BR04
  CHECKOUT_AFTER_END_MIN: 60,   // tạm đặt, cần chốt khi phỏng vấn
  NO_SHOW_LIMIT: 2,             // BR05
  LOCK_DAYS: 30,                // BR05
};

// BR01: ca còn chỗ không
function hasSeat(capacity, registeredCount) {
  return registeredCount < capacity;
}

// BR02: hai ca có trùng giờ không. Ca liền kề (11h kết thúc, 11h bắt đầu) không tính là trùng.
function overlaps(aStart, aEnd, bStart, bEnd) {
  return aStart < bEnd && bStart < aEnd;
}

// BR03: còn từ 24 giờ trở lên trước giờ bắt đầu thì được hủy
function canCancel(shiftStart, now) {
  return shiftStart - now >= RULES.CANCEL_BEFORE_HOURS * HOUR;
}

// BR04: khung quét QR vào. Trả về 'ok' | 'too_early' | 'expired'
function checkInStatus(shiftStart, now) {
  const opens = shiftStart.getTime() - RULES.CHECKIN_BEFORE_MIN * MINUTE;
  const closes = shiftStart.getTime() + RULES.CHECKIN_AFTER_MIN * MINUTE;
  if (now.getTime() < opens) return 'too_early';
  if (now.getTime() > closes) return 'expired';
  return 'ok';
}

// Khung quét QR ra (chưa có trong BR, đang tạm đặt)
function checkOutStatus(shiftStart, shiftEnd, now) {
  if (now < shiftStart) return 'too_early';
  if (now.getTime() > shiftEnd.getTime() + RULES.CHECKOUT_AFTER_END_MIN * MINUTE) return 'expired';
  return 'ok';
}

// BR05: tài khoản đang bị khóa không
function isLocked(lockedUntil, now) {
  return lockedUntil != null && new Date(lockedUntil) > now;
}

// BR05: sau một lần vắng, trả về số lần vắng mới và thời điểm khóa (nếu có)
function applyNoShow(currentCount, now) {
  const count = currentCount + 1;
  if (count >= RULES.NO_SHOW_LIMIT) {
    return { noShowCount: 0, lockedUntil: new Date(now.getTime() + RULES.LOCK_DAYS * DAY) };
  }
  return { noShowCount: count, lockedUntil: null };
}

// BR06: số giờ của một ca, chỉ tính khi có đủ vào và ra
function hoursWorked(checkIn, checkOut) {
  if (!checkIn || !checkOut) return null;
  const h = (new Date(checkOut) - new Date(checkIn)) / HOUR;
  return Math.max(0, Math.round(h * 100) / 100);
}

// Đăng nhập bằng email trường
function isSchoolEmail(email, domain) {
  return typeof email === 'string' && email.toLowerCase().endsWith('@' + domain.toLowerCase());
}

// Ca phải nằm trọn trong thời gian của sự kiện (được phép trùng đúng giờ bắt đầu hoặc kết thúc)
function shiftInsideEvent(eventStart, eventEnd, shiftStart, shiftEnd) {
  return shiftStart >= eventStart && shiftEnd <= eventEnd && shiftEnd > shiftStart;
}

module.exports = {
  RULES, hasSeat, overlaps, canCancel, checkInStatus, checkOutStatus,
  isLocked, applyNoShow, hoursWorked, isSchoolEmail, shiftInsideEvent,
};
