const express = require('express');
const crypto = require('crypto');
const db = require('../db');
const { requireRole } = require('../middleware/auth');
const { hasSeat, isLocked, applyNoShow, RULES } = require('../rules');

const router = express.Router();

// Sinh viên đăng ký ca: BR01 (còn chỗ), BR02 (trùng giờ), BR05 (bị khóa)
// Dùng transaction + khóa dòng ca (FOR UPDATE) để 2 người không cùng lấy chỗ cuối (NFR02)
router.post('/:id/register', requireRole('student'), async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [shifts] = await conn.query('SELECT * FROM shifts WHERE id = ? FOR UPDATE', [req.params.id]);
    const shift = shifts[0];
    if (!shift) return await fail(404, 'Không tìm thấy ca');
    const now = new Date();
    if (shift.start_at <= now) return await fail(400, 'Ca đã bắt đầu, không đăng ký được nữa');

    const [users] = await conn.query('SELECT locked_until FROM users WHERE id = ?', [req.user.id]);
    if (isLocked(users[0].locked_until, now)) {
      const until = new Date(users[0].locked_until).toLocaleDateString('vi-VN');
      return await fail(403, `Tài khoản bị khóa đăng ký đến ngày ${until} do vắng không báo`);
    }

    const [mine] = await conn.query(
      'SELECT * FROM registrations WHERE shift_id = ? AND user_id = ?', [shift.id, req.user.id]
    );
    if (mine[0] && ['registered', 'completed'].includes(mine[0].status)) {
      return await fail(409, 'Bạn đã đăng ký ca này');
    }

    const [[{ n }]] = await conn.query(
      `SELECT COUNT(*) AS n FROM registrations
        WHERE shift_id = ? AND status IN ('registered','completed')`, [shift.id]
    );
    if (!hasSeat(shift.capacity, n)) return await fail(409, 'Ca đã đủ người');

    // BR02: ca liền kề không tính là trùng (dùng < thay vì <=)
    const [clash] = await conn.query(
      `SELECT s.id FROM registrations r JOIN shifts s ON s.id = r.shift_id
        WHERE r.user_id = ? AND r.status = 'registered' AND s.id <> ?
          AND s.start_at < ? AND ? < s.end_at`,
      [req.user.id, shift.id, shift.end_at, shift.start_at]
    );
    if (clash.length) return await fail(409, 'Bạn đã có ca trùng giờ');

    if (mine[0]) {
      await conn.query(
        `UPDATE registrations SET status = 'registered', cancelled_at = NULL, created_at = NOW()
          WHERE id = ?`, [mine[0].id]
      );
    } else {
      await conn.query('INSERT INTO registrations (shift_id, user_id) VALUES (?, ?)', [shift.id, req.user.id]);
    }
    await conn.commit();
    res.status(201).json({ message: 'Đăng ký ca thành công' });
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }

  async function fail(status, message) {
    await conn.rollback();
    return res.status(status).json({ message });
  }
});

// Ban tổ chức kiểm tra mình có phải BTC của sự kiện chứa ca này không
async function loadOwnShift(req, res) {
  const [rows] = await db.query(
    `SELECT s.*, e.organizer_id FROM shifts s JOIN events e ON e.id = s.event_id WHERE s.id = ?`,
    [req.params.id]
  );
  const shift = rows[0];
  if (!shift) { res.status(404).json({ message: 'Không tìm thấy ca' }); return null; }
  if (shift.organizer_id !== req.user.id && req.user.role !== 'admin') {
    res.status(403).json({ message: 'Bạn không phải Ban tổ chức của sự kiện này' });
    return null;
  }
  return shift;
}

// Ban tổ chức mở mã QR vào/ra của ca (tạo nếu chưa có)
router.get('/:id/qr', requireRole('organizer', 'admin'), async (req, res) => {
  const shift = await loadOwnShift(req, res);
  if (!shift) return;
  for (const type of ['in', 'out']) {
    await db.query(
      'INSERT IGNORE INTO qr_tokens (shift_id, type, token) VALUES (?, ?, ?)',
      [shift.id, type, crypto.randomBytes(16).toString('hex')]
    );
  }
  const [tokens] = await db.query('SELECT type, token FROM qr_tokens WHERE shift_id = ?', [shift.id]);
  const start = new Date(shift.start_at);
  res.json({
    shift: { id: shift.id, name: shift.name, start_at: shift.start_at, end_at: shift.end_at },
    checkInOpens: new Date(start.getTime() - RULES.CHECKIN_BEFORE_MIN * 60000),
    checkInCloses: new Date(start.getTime() + RULES.CHECKIN_AFTER_MIN * 60000),
    tokens: Object.fromEntries(tokens.map((t) => [t.type, t.token])),
  });
});

// Ban tổ chức xem danh sách điểm danh của ca
router.get('/:id/attendance', requireRole('organizer', 'admin'), async (req, res) => {
  const shift = await loadOwnShift(req, res);
  if (!shift) return;
  const [rows] = await db.query(
    `SELECT r.id, r.status, u.full_name, u.student_code, a.check_in_at, a.check_out_at, a.hours
       FROM registrations r
       JOIN users u ON u.id = r.user_id
       LEFT JOIN attendance a ON a.registration_id = r.id
      WHERE r.shift_id = ? AND r.status <> 'cancelled'
      ORDER BY u.full_name`, [shift.id]
  );
  res.json({ shift, rows });
});

// BR05: sau khi ca kết thúc, ai đăng ký mà không điểm danh vào thì bị ghi vắng
router.post('/:id/close', requireRole('organizer', 'admin'), async (req, res) => {
  const shift = await loadOwnShift(req, res);
  if (!shift) return;
  const now = new Date();
  if (new Date(shift.end_at) > now) return res.status(400).json({ message: 'Ca chưa kết thúc' });

  const [absent] = await db.query(
    `SELECT r.id, r.user_id, u.no_show_count FROM registrations r
       JOIN users u ON u.id = r.user_id
       LEFT JOIN attendance a ON a.registration_id = r.id
      WHERE r.shift_id = ? AND r.status = 'registered' AND a.id IS NULL`, [shift.id]
  );
  for (const r of absent) {
    const { noShowCount, lockedUntil } = applyNoShow(r.no_show_count, now);
    await db.query(`UPDATE registrations SET status = 'absent' WHERE id = ?`, [r.id]);
    await db.query(
      'UPDATE users SET no_show_count = ?, locked_until = COALESCE(?, locked_until) WHERE id = ?',
      [noShowCount, lockedUntil, r.user_id]
    );
  }
  res.json({ message: `Đã ghi vắng ${absent.length} người` });
});

module.exports = router;
