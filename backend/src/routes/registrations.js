const express = require('express');
const db = require('../db');
const { requireRole } = require('../middleware/auth');
const { canCancel, checkInStatus, checkOutStatus, hoursWorked } = require('../rules');

const router = express.Router();

// Lịch của tôi: các ca đã đăng ký kèm giờ điểm danh
router.get('/mine', requireRole('student'), async (req, res) => {
  const [rows] = await db.query(
    `SELECT r.id, r.status, s.id AS shift_id, s.name AS shift_name, s.start_at, s.end_at,
            e.name AS event_name, e.location, a.check_in_at, a.check_out_at, a.hours
       FROM registrations r
       JOIN shifts s ON s.id = r.shift_id
       JOIN events e ON e.id = s.event_id
       LEFT JOIN attendance a ON a.registration_id = r.id
      WHERE r.user_id = ? AND r.status <> 'cancelled'
      ORDER BY s.start_at DESC`, [req.user.id]
  );
  res.json(rows);
});

// BR06: tổng giờ chỉ tính ca có đủ điểm danh vào và ra
router.get('/hours', requireRole('student'), async (req, res) => {
  const [[row]] = await db.query(
    `SELECT COALESCE(SUM(a.hours), 0) AS total
       FROM attendance a JOIN registrations r ON r.id = a.registration_id
      WHERE r.user_id = ? AND a.check_out_at IS NOT NULL`, [req.user.id]
  );
  res.json({ totalHours: Number(row.total) });
});

// BR03: hủy ca khi còn từ 24 giờ trở lên
router.delete('/:id', requireRole('student'), async (req, res) => {
  const [rows] = await db.query(
    `SELECT r.*, s.start_at FROM registrations r JOIN shifts s ON s.id = r.shift_id
      WHERE r.id = ? AND r.user_id = ?`, [req.params.id, req.user.id]
  );
  const reg = rows[0];
  if (!reg || reg.status !== 'registered') {
    return res.status(404).json({ message: 'Không tìm thấy ca đã đăng ký' });
  }
  if (!canCancel(new Date(reg.start_at), new Date())) {
    return res.status(400).json({ message: 'Chỉ được hủy trước 24 giờ' });
  }
  await db.query(
    `UPDATE registrations SET status = 'cancelled', cancelled_at = NOW() WHERE id = ?`, [reg.id]
  );
  res.json({ message: 'Đã hủy ca' });
});

// Quét QR: mã vào (BR04) hoặc mã ra (BR06)
router.post('/scan', requireRole('student'), async (req, res) => {
  const { token } = req.body;
  const [qr] = await db.query(
    `SELECT q.type, s.* FROM qr_tokens q JOIN shifts s ON s.id = q.shift_id WHERE q.token = ?`,
    [token || '']
  );
  const shift = qr[0];
  if (!shift) return res.status(400).json({ message: 'Mã QR không hợp lệ' });

  const [regs] = await db.query(
    `SELECT r.id, a.id AS att_id, a.check_in_at, a.check_out_at
       FROM registrations r LEFT JOIN attendance a ON a.registration_id = r.id
      WHERE r.shift_id = ? AND r.user_id = ? AND r.status IN ('registered','completed')`,
    [shift.id, req.user.id]
  );
  const reg = regs[0];
  if (!reg) return res.status(403).json({ message: 'Bạn chưa đăng ký ca này' });

  const now = new Date();
  const start = new Date(shift.start_at);

  if (shift.type === 'in') {
    if (reg.att_id) return res.status(409).json({ message: 'Bạn đã điểm danh vào' });
    const status = checkInStatus(start, now);
    if (status === 'too_early') return res.status(400).json({ message: 'Chưa đến giờ điểm danh' });
    if (status === 'expired') return res.status(400).json({ message: 'Mã QR đã hết hạn' });
    await db.query('INSERT INTO attendance (registration_id, check_in_at) VALUES (?, ?)', [reg.id, now]);
    return res.json({ message: 'Điểm danh vào thành công', time: now });
  }

  // Mã ra
  if (!reg.att_id) return res.status(400).json({ message: 'Bạn chưa điểm danh vào' });
  if (reg.check_out_at) return res.status(409).json({ message: 'Bạn đã điểm danh ra' });
  const status = checkOutStatus(start, new Date(shift.end_at), now);
  if (status === 'too_early') return res.status(400).json({ message: 'Ca chưa bắt đầu' });
  if (status === 'expired') return res.status(400).json({ message: 'Mã QR đã hết hạn' });
  const hours = hoursWorked(reg.check_in_at, now);
  await db.query('UPDATE attendance SET check_out_at = ?, hours = ? WHERE id = ?', [now, hours, reg.att_id]);
  await db.query(`UPDATE registrations SET status = 'completed' WHERE id = ?`, [reg.id]);
  res.json({ message: `Điểm danh ra thành công, được cộng ${hours} giờ`, hours });
});

module.exports = router;
