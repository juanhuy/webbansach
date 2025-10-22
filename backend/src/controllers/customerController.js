// src/controllers/customerController.js
const db = require('../models/mysql');
const logger = require('../utils/logger');
const { Op } = require('sequelize');

// helper: parse số an toàn
const toInt = (v, def) => {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : def;
};

// ===== GET /api/customers =====
exports.listCustomers = async (req, res) => {
  try {
    const page = toInt(req.query.page, 1);
    const limit = toInt(req.query.limit, 10);
    const search = (req.query.search || '').trim();
    const { status, start_date, end_date } = req.query;
    const sort_by = (req.query.sort_by || 'creation_at').trim();
    const sort_order =
      (req.query.sort_order || 'DESC').toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    // Điều kiện where
    const whereConditions = {};
    if (search) {
      const esc = (s) => s.replace(/[\\%_]/g, (c) => '\\' + c);
      const term = esc(search);
      whereConditions[Op.or] = [
        { username: { [Op.like]: `%${term}%` } },
        { first_name: { [Op.like]: `%${term}%` } },
        { last_name: { [Op.like]: `%${term}%` } },
        { email: { [Op.like]: `%${term}%` } },
        { phone_num: { [Op.like]: `%${term}%` } },
      ];
    }
    if (status && status !== 'all') whereConditions.status = status;

    if (start_date || end_date) {
      const start = start_date ? new Date(`${start_date}T00:00:00`) : null;
      const end = end_date ? new Date(`${end_date}T23:59:59.999`) : null;
      whereConditions.creation_at = {};
      if (start) whereConditions.creation_at[Op.gte] = start;
      if (end) whereConditions.creation_at[Op.lte] = end;
    }

    // Sort an toàn
    const validSortFields = ['username', 'email', 'status', 'creation_at', 'modified_at'];
    const sortField = validSortFields.includes(sort_by) ? sort_by : 'creation_at';

    const offset = (page - 1) * limit;
    const userTable = db.users.getTableName();
    const order = [[db.sequelize.col(`${userTable}.${sortField}`), sort_order]];

    // JOIN phẳng theo đúng thứ tự nhờ subQuery:false
    const { count, rows } = await db.users.findAndCountAll({
      where: whereConditions,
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
      include: [
        {
          model: db.user_role,
          as: 'user_roles',
          required: true,
          attributes: [], // ẩn cột bảng trung gian
          include: [
            {
              model: db.roles,
              as: 'role',
              required: true,
              attributes: [], // chỉ dùng để lọc
              where: { role_name: 'customer' },
            },
          ],
        },
      ],
      subQuery: false, // ⭐ fix lỗi Unknown column do subquery sắp xếp JOIN sai
      order,
      limit,
      offset,
      distinct: true,
    });

    const customers = rows.map((u) => ({
      user_id: u.user_id,
      username: u.username,
      first_name: u.first_name,
      last_name: u.last_name,
      email: u.email,
      phone_num: u.phone_num,
      status: u.status,
      status_reason: u.status_reason,
      creation_at: u.creation_at,
      modified_at: u.modified_at,
    }));

    return res.status(200).json({
      success: true,
      customers,
      pagination: {
        total: count,
        page,
        limit,
        pages: Math.max(1, Math.ceil(count / limit)),
      },
    });
  } catch (error) {
    logger.error(`Error listing customers: ${error.message}`, { stack: error.stack });
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch customers',
      error: error.message,
    });
  }
};

// ===== GET /api/customers/:id =====
exports.getCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = Number(id);
    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({ success: false, message: 'Customer ID is required' });
    }

    const customer = await db.users.findByPk(userId, {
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
      include: [
        {
          model: db.user_role,
          as: 'user_roles',
          include: [
            {
              model: db.roles,
              as: 'role',
              attributes: ['role_id', 'role_name', 'description'],
            },
          ],
        },
        {
          model: db.user_address,
          as: 'user_addresses',
          attributes: [
            'address_id',
            'recipient_name',
            'phone_num',
            'address',
            'city',
            'country',
            'is_default',
            'creation_at',
            'modified_at',
          ],
        },
        {
          model: db.order,
          as: 'orders',
          attributes: ['order_id', 'total', 'status', 'creation_at', 'modified_at'],
          separate: true,
          limit: 10,
          order: [['creation_at', 'DESC']],
        },
      ],
    });

    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    const formatted = {
      user_id: customer.user_id,
      username: customer.username,
      first_name: customer.first_name,
      last_name: customer.last_name,
      email: customer.email,
      phone_num: customer.phone_num,
      status: customer.status,
      status_reason: customer.status_reason,
      creation_at: customer.creation_at,
      modified_at: customer.modified_at,
      roles: (customer.user_roles || []).map((ur) => ({
        role_id: ur.role?.role_id,
        role_name: ur.role?.role_name,
        description: ur.role?.description,
      })),
      addresses: customer.user_addresses || [],
      orders: customer.orders || [],
    };

    return res.status(200).json({ success: true, customer: formatted });
  } catch (error) {
    logger.error(`Error getting customer: ${error.message}`, { stack: error.stack });
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch customer details',
      error: error.message,
    });
  }
};

// ===== PUT /api/customers/:id =====
exports.updateCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = Number(id);
    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({ success: false, message: 'Customer ID is required' });
    }

    const { first_name, last_name, email, phone_num, status, status_reason } = req.body;

    const customer = await db.users.findByPk(userId);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    // Email unique
    if (email && email !== customer.email) {
      const existingEmail = await db.users.findOne({
        where: { email, user_id: { [Op.ne]: userId } },
      });
      if (existingEmail) {
        return res
          .status(400)
          .json({ success: false, message: 'Email already in use by another account' });
      }
    }

    // Status & reason
    if (status && status !== 'active' && !status_reason) {
      return res.status(400).json({
        success: false,
        message: 'Status reason is required when status is not active',
      });
    }

    const updateData = {};
    if (first_name !== undefined) updateData.first_name = first_name;
    if (last_name !== undefined) updateData.last_name = last_name;
    if (email !== undefined) updateData.email = email;
    if (phone_num !== undefined) updateData.phone_num = phone_num;
    if (status !== undefined) updateData.status = status;
    if (status_reason !== undefined) updateData.status_reason = status_reason;
    updateData.modified_at = new Date();

    await db.users.update(updateData, { where: { user_id: userId } });

    const updated = await db.users.findByPk(userId, { attributes: { exclude: ['password_hash'] } });
    return res.status(200).json({ success: true, customer: updated });
  } catch (error) {
    logger.error(`Error updating customer: ${error.message}`, { stack: error.stack });
    return res.status(500).json({
      success: false,
      message: 'Failed to update customer',
      error: error.message,
    });
  }
};

// ===== PATCH /api/customers/:id/status =====
exports.changeCustomerStatus = async (req, res) => {
  try {
    const userId = Number(req.params.id);
    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({ success: false, message: 'Customer ID is required' });
    }

    const { status, reason } = req.body;
    const allowed = ['active', 'suspended', 'banned'];
    if (!status || !allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Valid status is required (active, suspended, or banned)',
      });
    }
    if (status !== 'active' && !reason) {
      return res.status(400).json({
        success: false,
        message: 'Reason is required when suspending or banning a customer',
      });
    }

    const [affected] = await db.users.update(
      {
        status,
        status_reason: status === 'active' ? null : reason,
        modified_at: new Date(),
      },
      { where: { user_id: userId } }
    );

    if (affected === 0) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    return res
      .status(200)
      .json({ success: true, message: `Customer status changed to ${status} successfully` });
  } catch (error) {
    logger.error(`Error changing customer status: ${error.message}`, { stack: error.stack });
    return res.status(500).json({
      success: false,
      message: 'Failed to change customer status',
      error: error.message,
    });
  }
};

// ===== DELETE /api/customers/:id =====
exports.deleteCustomer = async (req, res) => {
  try {
    const userId = Number(req.params.id);
    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({ success: false, message: 'Customer ID is required' });
    }

    await db.sequelize.transaction(async (t) => {
      const customer = await db.users.findByPk(userId, { transaction: t });
      if (!customer) throw new Error('Customer not found');

      await db.user_role.destroy({ where: { user_id: userId }, transaction: t });
      await db.user_address.destroy({ where: { user_id: userId }, transaction: t });
      // NOTE: Nếu có phụ thuộc khác (orders, reviews, …) hãy xử lý theo business logic

      await customer.destroy({ transaction: t });
    });

    return res.status(200).json({ success: true, message: 'Customer account deleted successfully' });
  } catch (error) {
    if (error.message === 'Customer not found') {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }
    if (error.original?.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({
        success: false,
        message: 'Cannot delete: customer has related records (orders, etc.)',
      });
    }
    logger.error(`Error deleting customer: ${error.message}`, { stack: error.stack });
    return res.status(500).json({
      success: false,
      message: 'Failed to delete customer account',
      error: error.message,
    });
  }
};
