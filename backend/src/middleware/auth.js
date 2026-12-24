const jwt = require('jsonwebtoken');

// Bắt buộc đăng nhập: đọc token từ header "Authorization: Bearer <token>"
function requireLogin(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Bạn cần đăng nhập' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ message: 'Phiên đăng nhập đã hết hạn' });
  }
}

// Chỉ cho các vai trò được liệt kê
function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Bạn không có quyền làm việc này' });
    }
    next();
  };
}

module.exports = { requireLogin, requireRole };
