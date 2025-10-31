// src/middlewares/auth.js
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');
const { users, roles, user_role } = require('../models/mysql');

// ===== Helpers =====
const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key';

const extractToken = (req) => {
  // ƯU TIÊN: Authorization: Bearer <jwt>
  const bearer = req.headers?.authorization;
  if (bearer && typeof bearer === 'string' && bearer.startsWith('Bearer ')) {
    return bearer.slice(7);
  }
  // PHỤ: custom header 'token'
  if (req.headers?.token && typeof req.headers.token === 'string') {
    return req.headers.token;
  }
  // COOKIE: 'token' (nếu bạn đăng nhập bằng cookie JWT)
  if (req.cookies?.token && typeof req.cookies.token === 'string') {
    return req.cookies.token;
  }
  return null;
};

const fetchUserAndRoles = async (userId) => {
  const user = await users.findByPk(userId);
  if (!user) return { user: null, roleNames: [], roleList: [] };

  const urs = await user_role.findAll({ where: { user_id: user.user_id } });
  const roleIds = urs.map((ur) => ur.role_id);
  const roleList = roleIds.length
    ? await roles.findAll({ where: { role_id: { [Op.in]: roleIds } } })
    : [];
  const roleNames = roleList.map((r) => r.role_name);

  return { user, roleNames, roleList };
};

const unauthorized = (res, code = 'UNAUTHORIZED', message = 'Unauthorized') =>
  res.status(401).json({ success: false, code, message });

const forbidden = (res, code = 'FORBIDDEN', message = 'Forbidden') =>
  res.status(403).json({ success: false, code, message });

// ===== AUTH CỨNG: bắt buộc có token hợp lệ, sai là 401
const auth = async (req, res, next) => {
  try {
    const token = extractToken(req);
    if (!token) return unauthorized(res, 'TOKEN_MISSING', 'Missing token');

    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (e) {
      const code = e?.name === 'TokenExpiredError' ? 'TOKEN_EXPIRED' : 'TOKEN_INVALID';
      return unauthorized(res, code, 'Invalid or expired token');
    }

    const userId = decoded.user_id || decoded.id || decoded.sub;
    if (!userId) return unauthorized(res, 'TOKEN_PAYLOAD_INVALID', 'Invalid token payload');

    const { user, roleNames, roleList } = await fetchUserAndRoles(userId);
    if (!user) return unauthorized(res, 'INVALID_USER', 'User not found');
    if (user.status && user.status !== 'active')
      return unauthorized(res, 'USER_INACTIVE', 'User is inactive');

    req.user = user;            // gắn toàn bộ bản ghi user (Sequelize)
    req.user_id = user.user_id; // tiện lợi cho các route
    req.roles = roleList;
    req.roleNames = roleNames;

    return next();
  } catch (_err) {
    return unauthorized(res, 'AUTH_ERROR', 'Auth error');
  }
};

// ===== AUTH MỀM: cố gắng gắn req.user nhưng KHÔNG BAO GIỜ 401
const optionalAuth = async (req, _res, next) => {
  try {
    const token = extractToken(req);
    if (!token) return next();

    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (_e) {
      // Token hỏng/hết hạn => bỏ qua để không chặn request
      return next();
    }

    const userId = decoded.user_id || decoded.id || decoded.sub;
    if (!userId) return next();

    const { user, roleNames, roleList } = await fetchUserAndRoles(userId);
    if (!user) return next();
    if (user.status && user.status !== 'active') return next();

    req.user = user;
    req.user_id = user.user_id;
    req.roles = roleList;
    req.roleNames = roleNames;
  } catch (_err) {
    // nuốt lỗi để luôn cho qua
  }
  return next();
};

// ===== Role guards =====
const requireRole = (...allowed) => (req, res, next) => {
  const names = req.roleNames || [];
  const ok = names.some((r) => allowed.includes(r));
  if (!ok) return forbidden(res, 'FORBIDDEN', 'Insufficient role');
  return next();
};

const adminOnly = requireRole('admin');
const customerOnly = requireRole('customer');

// Composite: admin OR customer
const customerOrAdminAuth = (req, res, next) => {
  auth(req, res, () => {
    const names = req.roleNames || [];
    if (names.includes('admin') || names.includes('customer')) return next();
    return forbidden(res, 'FORBIDDEN', 'Access denied: Must be admin or customer');
  });
};

const customerAuth = (req, res, next) => {
  auth(req, res, () => {
    const names = req.roleNames || [];
    if (!names.includes('customer')) return forbidden(res, 'FORBIDDEN', 'Customer only');
    return next();
  });
};

const adminAuth = (req, res, next) => {
  auth(req, res, () => {
    const names = req.roleNames || [];
    if (!names.includes('admin')) return forbidden(res, 'FORBIDDEN', 'Admin only');
    return next();
  });
};

module.exports = {
  auth,             // dùng cho route cần bảo vệ cứng
  optionalAuth,     // dùng cho /api/events để không 401
  requireRole,
  adminOnly,
  customerOnly,
  customerOrAdminAuth,
  customerAuth,
  adminAuth,
};
