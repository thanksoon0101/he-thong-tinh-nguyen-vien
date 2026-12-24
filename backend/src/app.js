const express = require('express');
const cors = require('cors');
const { requireLogin } = require('./middleware/auth');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/events', requireLogin, require('./routes/events'));
app.use('/api/shifts', requireLogin, require('./routes/shifts'));
app.use('/api/registrations', requireLogin, require('./routes/registrations'));

// Lỗi chưa xử lý (Express 5 tự chuyển lỗi của hàm async về đây)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Lỗi máy chủ' });
});

module.exports = app;
