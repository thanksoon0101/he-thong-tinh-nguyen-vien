const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { isSchoolEmail } = require('../rules');

const router = express.Router();
const domain = () => process.env.SCHOOL_EMAIL_DOMAIN || 'thanglong.edu.vn';

function signToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role, name: user.full_name },
    process.env.JWT_SECRET,
    { expiresIn: '8h' } // NFR03
  );
}

// Sinh viên tự tạo tài khoản bằng email trường
router.post('/register', async (req, res) => {
  const { fullName, studentCode, email, password } = req.body;
  if (!fullName || !email || !password) {
    return res.status(400).json({ message: 'Vui lòng nhập đủ họ tên, email và mật khẩu' });
  }
  if (!isSchoolEmail(email, domain())) {
    return res.status(400).json({ message: `Chỉ chấp nhận email trường (@${domain()})` });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Mật khẩu cần ít nhất 6 ký tự' });
  }
  const [exists] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
  if (exists.length) return res.status(409).json({ message: 'Email này đã có tài khoản' });

  const hash = await bcrypt.hash(password, 10);
  const [result] = await db.query(
    'INSERT INTO users (full_name, student_code, email, password_hash) VALUES (?, ?, ?, ?)',
    [fullName, studentCode || null, email, hash]
  );
  const user = { id: result.insertId, role: 'student', full_name: fullName };
  res.status(201).json({ token: signToken(user), user });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!isSchoolEmail(email, domain())) {
    return res.status(400).json({ message: `Chỉ chấp nhận email trường (@${domain()})` });
  }
  const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password || '', user.password_hash))) {
    return res.status(401).json({ message: 'Sai email hoặc mật khẩu' });
  }
  res.json({
    token: signToken(user),
    user: { id: user.id, role: user.role, full_name: user.full_name },
  });
});

module.exports = router;
