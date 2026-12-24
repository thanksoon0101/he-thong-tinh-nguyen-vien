const express = require('express');
const db = require('../db');
const { requireRole } = require('../middleware/auth');
const { shiftInsideEvent } = require('../rules');

const router = express.Router();

// Danh sách sự kiện chưa kết thúc
router.get('/', async (req, res) => {
  const [rows] = await db.query(
    `SELECT e.id, e.name, e.location, e.start_at, e.end_at, e.organizer_id, u.full_name AS organizer
       FROM events e JOIN users u ON u.id = e.organizer_id
      WHERE e.end_at >= NOW()
      ORDER BY e.start_at`
  );
  res.json(rows);
});

// Chi tiết sự kiện + các ca + số chỗ còn lại (BR01) + trạng thái của người đang xem
router.get('/:id', async (req, res) => {
  const [events] = await db.query('SELECT * FROM events WHERE id = ?', [req.params.id]);
  if (!events.length) return res.status(404).json({ message: 'Không tìm thấy sự kiện' });
  const [shifts] = await db.query(
    `SELECT s.*,
            (SELECT COUNT(*) FROM registrations r
              WHERE r.shift_id = s.id AND r.status IN ('registered','completed')) AS registered,
            (SELECT r.status FROM registrations r
              WHERE r.shift_id = s.id AND r.user_id = ?) AS my_status
       FROM shifts s WHERE s.event_id = ? ORDER BY s.start_at`,
    [req.user.id, req.params.id]
  );
  res.json({
    ...events[0],
    shifts: shifts.map((s) => ({ ...s, remaining: s.capacity - s.registered })),
  });
});

// Ban tổ chức xem tổng hợp từng ca: đăng ký, đã vào, hoàn thành, vắng, tổng giờ
router.get('/:id/summary', requireRole('organizer', 'admin'), async (req, res) => {
  const [events] = await db.query('SELECT * FROM events WHERE id = ?', [req.params.id]);
  const event = events[0];
  if (!event) return res.status(404).json({ message: 'Không tìm thấy sự kiện' });
  if (event.organizer_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Bạn không phải Ban tổ chức của sự kiện này' });
  }
  const [shifts] = await db.query(
    `SELECT s.id, s.name, s.start_at, s.end_at, s.capacity,
            SUM(r.status IN ('registered','completed','absent')) AS registered,
            SUM(a.id IS NOT NULL)                              AS checked_in,
            SUM(r.status = 'completed')                         AS completed,
            SUM(r.status = 'absent')                            AS absent,
            COALESCE(SUM(a.hours), 0)                           AS total_hours
       FROM shifts s
       LEFT JOIN registrations r ON r.shift_id = s.id
       LEFT JOIN attendance a ON a.registration_id = r.id
      WHERE s.event_id = ?
      GROUP BY s.id
      ORDER BY s.start_at`, [event.id]
  );
  const rows = shifts.map((s) => ({
    ...s,
    registered: Number(s.registered || 0),
    checked_in: Number(s.checked_in || 0),
    completed: Number(s.completed || 0),
    absent: Number(s.absent || 0),
    total_hours: Number(s.total_hours),
  }));
  const total = (k) => rows.reduce((sum, s) => sum + s[k], 0);
  res.json({
    event: { id: event.id, name: event.name },
    shifts: rows,
    totals: {
      registered: total('registered'), checked_in: total('checked_in'),
      completed: total('completed'), absent: total('absent'),
      total_hours: Math.round(total('total_hours') * 100) / 100,
    },
  });
});

// Ban tổ chức tạo sự kiện
router.post('/', requireRole('organizer', 'admin'), async (req, res) => {
  const { name, location, description, startAt, endAt } = req.body;
  if (!name || !location || !startAt || !endAt) {
    return res.status(400).json({ message: 'Vui lòng nhập đủ tên, địa điểm và thời gian' });
  }
  if (new Date(endAt) <= new Date(startAt)) {
    return res.status(400).json({ message: 'Thời gian kết thúc phải sau thời gian bắt đầu' });
  }
  const [result] = await db.query(
    'INSERT INTO events (organizer_id, name, location, description, start_at, end_at) VALUES (?, ?, ?, ?, ?, ?)',
    [req.user.id, name, location, description || null, new Date(startAt), new Date(endAt)]
  );
  res.status(201).json({ id: result.insertId });
});

// Ban tổ chức thêm ca cho sự kiện của mình (BR01: số chỗ > 0)
router.post('/:id/shifts', requireRole('organizer', 'admin'), async (req, res) => {
  const { name, startAt, endAt, capacity } = req.body;
  const [events] = await db.query('SELECT * FROM events WHERE id = ?', [req.params.id]);
  const event = events[0];
  if (!event) return res.status(404).json({ message: 'Không tìm thấy sự kiện' });
  if (event.organizer_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Bạn không phải Ban tổ chức của sự kiện này' });
  }
  if (!name || !startAt || !endAt) {
    return res.status(400).json({ message: 'Vui lòng nhập đủ tên ca và thời gian' });
  }
  if (new Date(endAt) <= new Date(startAt)) {
    return res.status(400).json({ message: 'Giờ kết thúc phải sau giờ bắt đầu' });
  }
  if (!shiftInsideEvent(new Date(event.start_at), new Date(event.end_at), new Date(startAt), new Date(endAt))) {
    return res.status(400).json({ message: 'Ca phải nằm trong thời gian diễn ra sự kiện' });
  }
  if (!Number.isInteger(Number(capacity)) || Number(capacity) <= 0) {
    return res.status(400).json({ message: 'Số chỗ phải là số nguyên lớn hơn 0' });
  }
  const [result] = await db.query(
    'INSERT INTO shifts (event_id, name, start_at, end_at, capacity) VALUES (?, ?, ?, ?, ?)',
    [event.id, name, new Date(startAt), new Date(endAt), Number(capacity)]
  );
  res.status(201).json({ id: result.insertId });
});

module.exports = router;
