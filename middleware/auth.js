const jwt = require('jsonwebtoken');

exports.auth = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ message: 'Không có token, truy cập bị từ chối' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // Nếu không có trường role, gán mặc định là user
    if (!decoded.role) decoded.role = 'user';
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Token không hợp lệ' });
  }
};

exports.isAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Chỉ admin mới được phép' });
  next();
};