// controllers/userController.js
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');
const {
  sequelize,
  users,
  roles,
  user_role,
  influencer,
  influencer_social_link,
} = require('../models/mysql');
const logger = require('../utils/logger');
const validator = require('validator');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key';

// -------------------- Helpers --------------------
const createToken = (payload) =>
  jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });

const getUserRoles = async (userId) => {
  const [rows] = await sequelize.query(
    `
    SELECT r.role_name
    FROM user_role ur
    JOIN roles r ON r.role_id = ur.role_id
    WHERE ur.user_id = ?
  `,
    { replacements: [userId] }
  );
  return rows.map((r) => r.role_name);
};

// -------------------- Controllers --------------------
const registerUser = async (req, res) => {
  try {
    const { first_name, last_name, phone_num, email, password } = req.body;

    if (!email || !password || !first_name || !last_name || !phone_num) {
      return res.status(400).json({
        success: false,
        message: 'first_name, last_name, phone_num, email, password là bắt buộc',
      });
    }
    if (!validator.isEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Email không hợp lệ',
      });
    }
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Mật khẩu tối thiểu 6 ký tự',
      });
    }

    const existingUser = await users.findOne({ where: { email } });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email đã tồn tại',
      });
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    const user = await users.create({
      username: email, // có thể đổi theo ý bạn
      first_name,
      last_name,
      phone_num,
      email,
      password_hash,
      status: 'active',
    });

    // gán role 'customer' mặc định nếu có
    const customerRole = await roles.findOne({ where: { role_name: 'customer' } });
    if (customerRole) {
      await user_role.create({
        user_id: user.user_id,
        role_id: customerRole.role_id,
      });
    }

    const rolesArr = await getUserRoles(user.user_id);
    const token = createToken({ id: user.user_id, email: user.email, roles: rolesArr });

    return res.json({
      success: true,
      token,
      user: {
        id: user.user_id,
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        roles: rolesArr,
      },
    });
  } catch (error) {
    logger.error(`Registration error: ${error.message}`, { stack: error.stack });
    return res.status(500).json({
      success: false,
      message: 'Registration failed. Please try again.',
    });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ success: false, message: 'Email và mật khẩu là bắt buộc' });

    const user = await users.findOne({ where: { email } });
    if (!user)
      return res.status(401).json({ success: false, message: 'Email hoặc mật khẩu sai' });

    if (user.status !== 'active')
      return res.status(403).json({ success: false, message: 'Tài khoản không hoạt động' });

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch)
      return res.status(401).json({ success: false, message: 'Email hoặc mật khẩu sai' });

    const rolesArr = await getUserRoles(user.user_id);
    const token = createToken({ id: user.user_id, email: user.email, roles: rolesArr });

    return res.json({
      success: true,
      token,
      user: {
        id: user.user_id,
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        roles: rolesArr,
      },
    });
  } catch (error) {
    logger.error(`Login error: ${error.message}`, { stack: error.stack });
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * Admin login CHỈ kiểm DB + role=admin (KHÔNG sử dụng ADMIN_EMAIL / ADMIN_PASSWORD từ .env)
 */
// controllers/userController.js (thay thế nguyên hàm adminLogin)
// controllers/userController.js
const adminLogin = async (req, res) => {
  try {
    // Chuẩn hoá input
    const email = (req.body.email || '').toString().trim().toLowerCase();
    const pwRaw = (req.body.password || '').toString();
    const pwTrim = pwRaw.trim();

    if (!email || !pwTrim) {
      return res.status(400).json({ success: false, message: 'Email và mật khẩu là bắt buộc' });
    }

    // Log chẩn đoán an toàn
    logger.info('[adminLogin] email=%s', email);
    logger.info('[adminLogin] passLen=%d passB64=%s',
      pwRaw.length, Buffer.from(pwRaw).toString('base64'));

    // Log DB đang kết nối (để chắc dùng đúng schema)
    const [dbRes] = await sequelize.query('SELECT DATABASE() AS db');
    logger.info('[adminLogin] DB=%s', dbRes?.[0]?.db);

    // Tìm user
    const user = await users.findOne({ where: { email } });
    logger.info('[adminLogin] found=%s id=%s status=%s', !!user, user?.user_id, user?.status);

    if (!user) {
      return res.status(401).json({ success: false, message: 'Email hoặc mật khẩu sai' });
    }
    if (user.status !== 'active') {
      return res.status(403).json({ success: false, message: 'Tài khoản không hoạt động' });
    }

    // So sánh: raw, trimmed và known 'admin123' để chốt hash trong DB
    const okRaw   = await bcrypt.compare(pwRaw,  user.password_hash);
    const okTrim  = await bcrypt.compare(pwTrim, user.password_hash);
    const okKnown = await bcrypt.compare('admin123', user.password_hash);

    logger.info('[adminLogin] bcryptRaw=%s bcryptTrim=%s okKnown(admin123)=%s',
      okRaw, okTrim, okKnown);

    if (!okRaw && !okTrim) {
      return res.status(401).json({ success: false, message: 'Mật khẩu sai' });
    }

    const rolesArr = await getUserRoles(user.user_id);
    logger.info('[adminLogin] roles=%j', rolesArr);
    if (!rolesArr.includes('admin')) {
      return res.status(403).json({ success: false, message: 'Bạn không có quyền admin' });
    }

    const token = createToken({ id: user.user_id, email: user.email, roles: rolesArr });
    return res.json({
      success: true,
      token,
      user: {
        id: user.user_id,
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        roles: rolesArr,
      },
    });
  } catch (error) {
    logger.error(`Admin login error: ${error.message}`, { stack: error.stack });
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};


const kolLogin = async (req, res) => {
  try {
    const { identifier, password } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        message: 'Thiếu identifier hoặc password',
      });
    }

    const user = await users.findOne({
      where: {
        [Op.or]: [{ username: identifier }, { email: identifier }, { phone_num: identifier }],
      },
      include: [
        {
          model: influencer,
          as: 'influencer',
          required: true,
        },
      ],
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Sai thông tin hoặc không phải tài khoản influencer',
      });
    }

    if (user.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: 'Tài khoản không hoạt động',
      });
    }

    if (!user.influencer || user.influencer.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: `Tài khoản influencer của bạn đang ở trạng thái: ${user.influencer?.status || 'unknown'}`,
      });
    }

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) {
      return res.status(401).json({
        success: false,
        message: 'Sai mật khẩu',
      });
    }

    const rolesArr = await getUserRoles(user.user_id);
    if (!rolesArr.includes('influencer')) {
      return res.status(403).json({
        success: false,
        message: 'Bạn chưa có vai trò influencer',
      });
    }

    const token = createToken({ id: user.user_id, email: user.email, roles: rolesArr });

    return res.json({
      success: true,
      token,
      user: {
        id: user.user_id,
        username: user.username,
        name: `${user.first_name} ${user.last_name}`,
        email: user.email,
        phone: user.phone_num,
        influencer_id: user.influencer.influencer_id,
        influencer_status: user.influencer.status,
        tier_id: user.influencer.tier_id,
        roles: rolesArr,
      },
    });
  } catch (error) {
    logger.error(`KOL Login error: ${error.message}`, { stack: error.stack });
    return res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

const getUser = async (req, res) => {
  try {
    const userId = req.user_id; // lấy từ middleware decode JWT
    const user = await users.findByPk(userId, {
      attributes: [
        'user_id',
        'username',
        'first_name',
        'last_name',
        'email',
        'phone_num',
        'status',
        'status_reason',
        'creation_at',
        'modified_at',
      ],
    });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const rolesArr = await getUserRoles(user.user_id);

    return res.json({
      success: true,
      user: {
        id: user.user_id,
        username: user.username,
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        phone_num: user.phone_num,
        status: user.status,
        status_reason: user.status_reason,
        creation_at: user.creation_at,
        modified_at: user.modified_at,
        roles: rolesArr,
      },
    });
  } catch (error) {
    logger.error(`Error getting user: ${error.message}`, { stack: error.stack });
    return res.status(500).json({ success: false, message: 'Failed to fetch user details' });
  }
};

const updateUser = async (req, res) => {
  try {
    const userId = req.user_id;
    const { first_name, last_name, phone_num, password } = req.body;

    if (!password) {
      return res.status(400).json({ success: false, message: 'Cần nhập mật khẩu hiện tại để cập nhật' });
    }

    const user = await users.findByPk(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ success: false, message: 'Mật khẩu hiện tại không đúng' });

    const updatedData = {};
    if (first_name) updatedData.first_name = first_name;
    if (last_name) updatedData.last_name = last_name;
    if (phone_num) {
      if (!validator.isMobilePhone(phone_num, 'any')) {
        return res.status(400).json({ success: false, message: 'Số điện thoại không hợp lệ' });
      }
      updatedData.phone_num = phone_num;
    }

    await users.update(updatedData, { where: { user_id: userId } });

    const updatedUser = await users.findByPk(userId);
    return res.json({
      success: true,
      message: 'Cập nhật thành công',
      user: {
        id: updatedUser.user_id,
        first_name: updatedUser.first_name,
        last_name: updatedUser.last_name,
        phone_num: updatedUser.phone_num,
        email: updatedUser.email,
      },
    });
  } catch (error) {
    logger.error(`Error updating user: ${error.message}`, { stack: error.stack });
    return res.status(500).json({ success: false, message: 'Failed to update profile' });
  }
};

const changePassword = async (req, res) => {
  try {
    const userId = req.user_id;
    const { current_password, new_password } = req.body;

    if (!current_password || !new_password) {
      return res.status(400).json({ success: false, message: 'Thiếu current_password hoặc new_password' });
    }
    if (new_password.length < 6) {
      return res.status(400).json({ success: false, message: 'Mật khẩu mới tối thiểu 6 ký tự' });
    }

    const user = await users.findByPk(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const ok = await bcrypt.compare(current_password, user.password_hash);
    if (!ok) return res.status(401).json({ success: false, message: 'Mật khẩu hiện tại không đúng' });

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(new_password, salt);

    await users.update({ password_hash: hashed }, { where: { user_id: userId } });

    return res.json({ success: true, message: 'Đổi mật khẩu thành công' });
  } catch (error) {
    logger.error(`Error changing password: ${error.message}`, { stack: error.stack });
    return res.status(500).json({ success: false, message: 'Failed to change password' });
  }
};

const registerInfluencer = async (req, res) => {
  try {
    const { user_id, status, status_reason, tier_id, social_link } = req.body;

    if (!user_id || !tier_id || !social_link?.platform || !social_link?.profile_link) {
      return res.status(400).json({ success: false, message: 'Thiếu dữ liệu bắt buộc' });
    }

    const existed = await influencer.findOne({ where: { user_id } });
    if (existed) return res.status(409).json({ success: false, message: 'Bạn đã đăng ký KOL rồi' });

    const user = await users.findByPk(user_id);
    if (!user) return res.status(404).json({ success: false, message: 'Người dùng không tồn tại' });

    const newInf = await influencer.create({
      user_id,
      status: status || 'pending',
      status_reason: status_reason || null,
      tier_id,
      modified_at: new Date(),
    });

    await influencer_social_link.create({
      influencer_id: newInf.influencer_id,
      platform: social_link.platform,
      profile_link: social_link.profile_link,
    });

    return res.json({ success: true, message: 'Đăng ký KOL thành công! Vui lòng chờ xét duyệt.' });
  } catch (error) {
    logger.error('Lỗi khi đăng ký KOL:', error);
    return res.status(500).json({ success: false, message: 'Lỗi hệ thống' });
  }
};

const assignRole = async (req, res) => {
  try {
    const { user_id, role_id } = req.body;
    if (!user_id || !role_id)
      return res.status(400).json({ success: false, message: 'Thiếu user_id hoặc role_id' });

    const u = await users.findByPk(user_id);
    if (!u) return res.status(404).json({ success: false, message: 'User không tồn tại' });

    const existed = await user_role.findOne({ where: { user_id, role_id } });
    if (existed) return res.status(409).json({ success: false, message: 'Vai trò đã được gán' });

    await user_role.create({ user_id, role_id });
    return res.json({ success: true, message: 'Gán vai trò thành công' });
  } catch (error) {
    logger.error('Lỗi khi gán vai trò:', error);
    return res.status(500).json({ success: false, message: 'Lỗi hệ thống' });
  }
};

const checkUserRole = async (req, res) => {
  try {
    const { user_id, role_id } = req.query;
    if (!user_id || !role_id)
      return res.status(400).json({ success: false, message: 'Thiếu user_id hoặc role_id' });

    const uid = parseInt(user_id, 10);
    const rid = parseInt(role_id, 10);
    if (Number.isNaN(uid) || Number.isNaN(rid))
      return res.status(400).json({ success: false, message: 'user_id/role_id không hợp lệ' });

    const rec = await user_role.findOne({ where: { user_id: uid, role_id: rid } });
    return res.json({ success: true, hasRole: !!rec });
  } catch (error) {
    logger.error('Error checking user role:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// -------------------- Exports --------------------
module.exports = {
  registerUser,
  loginUser,
  adminLogin,
  kolLogin,
  getUser,
  updateUser,
  changePassword,
  registerInfluencer,
  assignRole,
  checkUserRole,
};
