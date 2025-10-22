// src/controllers/orderController.js
const {
  order,
  order_item,
  users,
  user_address,
  product,
  product_inventory,
  payment,
  Sequelize,
  sequelize,
  influencer_affiliate_link,
} = require('../models/mysql');

const logger = require('../utils/logger');
const Op = Sequelize.Op;
const mongoose = require('mongoose');

// ===== Helpers =====
const toInt = (v, def) => {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : def;
};

const qualify = (model, field) => Sequelize.col(`${model.getTableName()}.${field}`);

// ===== GET /api/orders =====
const listOrders = async (req, res) => {
  try {
    const page = toInt(req.query.page, 1);
    const limit = toInt(req.query.limit, 10);
    const search = (req.query.search || '').trim();
    const { status, payment_status, start_date, end_date } = req.query;

    const sort_by = (req.query.sort_by || 'creation_at').trim();
    const sort_order = (req.query.sort_order || 'DESC').toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    const whereConditions = {};

    // Search: order_id (string compare) + user.username/email
    if (search) {
      whereConditions[Op.or] = [
        // nếu order_id là số, có thể dùng Op.eq khi search toàn số; để linh hoạt ta cast string
        { order_id: { [Op.like]: `%${search}%` } },
        { '$user.username$': { [Op.like]: `%${search}%` } },
        { '$user.email$': { [Op.like]: `%${search}%` } },
      ];
    }

    if (status && status !== 'All Statuses') {
      whereConditions.status = status.toLowerCase();
    }

    // Date range (inclusive)
    if (start_date || end_date) {
      const start = start_date ? new Date(`${start_date}T00:00:00`) : null;
      const end = end_date ? new Date(`${end_date}T23:59:59.999`) : null;
      whereConditions.creation_at = {};
      if (start) whereConditions.creation_at[Op.gte] = start;
      if (end) whereConditions.creation_at[Op.lte] = end;
    }

    const offset = (page - 1) * limit;

    // Count (join user để support $user...$)
    const totalOrdersCount = await order.count({
      where: whereConditions,
      include: [
        {
          model: users,
          as: 'user',
          attributes: [], // chỉ để filter
          required: !!search, // nếu có search theo user thì INNER JOIN
        },
      ],
      distinct: true,
      subQuery: false,
    });

    const validSortFields = ['order_id', 'creation_at', 'total', 'status'];
    const sortField = validSortFields.includes(sort_by) ? sort_by : 'creation_at';
    const orderClause = [[qualify(order, sortField), sort_order]];

    // Main query
    const rows = await order.findAll({
      where: whereConditions,
      attributes: ['order_id', 'total', 'status', 'creation_at', 'modified_at'],
      include: [
        {
          model: users,
          as: 'user',
          attributes: ['username', 'email', 'phone_num', 'first_name', 'last_name'],
          required: !!search,
        },
        {
          model: user_address,
          as: 'shipping_address',
          attributes: ['recipient_name', 'address', 'city', 'country'],
        },
        // Lấy payment mới nhất bằng separate: true + limit 1 + order
        {
          model: payment,
          as: 'payments',
          attributes: ['payment_method', 'status', 'amount', 'creation_at'],
          separate: true,
          limit: 1,
          order: [['creation_at', 'DESC']],
        },
      ],
      subQuery: false,
      order: orderClause,
      limit,
      offset,
    });

    // Filter theo payment_status (nếu cần) dựa vào latest payment
    const filtered = (payment_status && payment_status !== 'All Payment Statuses')
      ? rows.filter((o) => {
          const p = (o.payments && o.payments[0]) || null;
          return p && p.status && p.status.toLowerCase() === payment_status.toLowerCase();
        })
      : rows;

    const formattedOrders = filtered.map((o) => {
      const p0 = o.payments && o.payments[0];
      return {
        id: o.order_id,
        customer: {
          name: [o.user?.first_name, o.user?.last_name].filter(Boolean).join(' ') || o.user?.username || '',
          email: o.user?.email || '',
          phone: o.user?.phone_num || '',
        },
        shipping: o.shipping_address
          ? {
              recipient: o.shipping_address.recipient_name,
              address: o.shipping_address.address,
              city: o.shipping_address.city,
              country: o.shipping_address.country,
            }
          : null,
        total: Number(o.total),
        status: o.status,
        payment_status: p0?.status || 'pending',
        payment_method: p0?.payment_method || null,
        created_at: o.creation_at,
        updated_at: o.modified_at,
      };
    });

    res.status(200).json({
      success: true,
      orders: formattedOrders,
      pagination: {
        total: totalOrdersCount,
        page,
        limit,
        pages: Math.max(1, Math.ceil(totalOrdersCount / limit)),
      },
    });
  } catch (error) {
    logger.error(`Error listing orders: ${error.message}`, { stack: error.stack });
    res.status(500).json({
      success: false,
      message: 'Failed to fetch orders',
      error: error.message,
    });
  }
};

// ===== GET /api/orders/:id =====
const getOrderDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const o = await order.findByPk(id, {
      attributes: ['order_id', 'total', 'status', 'note', 'creation_at', 'modified_at'],
      include: [
        {
          model: users,
          as: 'user',
          attributes: ['username', 'email', 'phone_num', 'first_name', 'last_name'],
        },
        {
          model: user_address,
          as: 'shipping_address',
          attributes: ['recipient_name', 'address', 'city', 'country'],
        },
        {
          model: order_item,
          as: 'order_items',
          attributes: ['order_item_id', 'inventory_id', 'quantity'],
          include: [
            {
              model: product_inventory,
              as: 'inventory',
              attributes: ['inventory_id', 'product_id', 'size', 'price'],
              include: [
                {
                  model: product,
                  as: 'product',
                  attributes: ['product_id', 'name', 'sku'],
                },
              ],
            },
          ],
        },
        {
          model: payment,
          as: 'payments',
          attributes: ['payment_method', 'status', 'amount', 'creation_at'],
          separate: true,
          limit: 1,
          order: [['creation_at', 'DESC']],
        },
      ],
      subQuery: false,
    });

    if (!o) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const p0 = o.payments && o.payments[0];

    const formattedOrder = {
      order_id: o.order_id,
      user: {
        username: o.user?.username,
        email: o.user?.email,
        phone_num: o.user?.phone_num,
        full_name: [o.user?.first_name, o.user?.last_name].filter(Boolean).join(' ') || undefined,
      },
      shipping_address: o.shipping_address
        ? {
            recipient_name: o.shipping_address.recipient_name,
            address: o.shipping_address.address,
            city: o.shipping_address.city,
            country: o.shipping_address.country,
          }
        : null,
      items: (o.order_items || []).map((item) => ({
        id: item.order_item_id,
        product_name: item.inventory?.product?.name,
        sku: item.inventory?.product?.sku,
        size: item.inventory?.size,
        price: Number(item.inventory?.price || 0),
        quantity: item.quantity,
        total: Number(item.inventory?.price || 0) * item.quantity,
      })),
      total: Number(o.total),
      status: o.status,
      payment_method: p0?.payment_method || null,
      payment_status: p0?.status || 'pending',
      note: o.note || null,
      created_at: o.creation_at,
      updated_at: o.modified_at,
    };

    res.status(200).json({ success: true, order: formattedOrder });
  } catch (error) {
    logger.error(`Error getting order details: ${error.message}`, { stack: error.stack });
    res.status(500).json({
      success: false,
      message: 'Failed to fetch order details',
      error: error.message,
    });
  }
};

// ===== GET /api/orders/by-date =====
const getOrdersByDate = async (req, res) => {
  try {
    const date = (req.query.date || '').trim();
    const page = toInt(req.query.page, 1);
    const limit = toInt(req.query.limit, 10);
    const search = (req.query.search || '').trim();
    const { status, payment_status } = req.query;

    if (!date) {
      return res.status(400).json({ success: false, message: 'Date parameter is required' });
    }

    const start = new Date(`${date}T00:00:00`);
    const end = new Date(`${date}T23:59:59.999`);

    const whereConditions = {
      creation_at: { [Op.between]: [start, end] },
    };

    if (search) {
      whereConditions[Op.or] = [
        { order_id: { [Op.like]: `%${search}%` } },
        { '$user.username$': { [Op.like]: `%${search}%` } },
        { '$user.email$': { [Op.like]: `%${search}%` } },
      ];
    }

    if (status && status !== 'All Statuses') {
      whereConditions.status = status.toLowerCase();
    }

    const offset = (page - 1) * limit;

    const totalOrdersCount = await order.count({
      where: whereConditions,
      include: [{ model: users, as: 'user', attributes: [], required: !!search }],
      distinct: true,
      subQuery: false,
    });

    const rows = await order.findAll({
      where: whereConditions,
      attributes: ['order_id', 'total', 'status', 'creation_at', 'modified_at'],
      include: [
        {
          model: users,
          as: 'user',
          attributes: ['username', 'email', 'phone_num', 'first_name', 'last_name'],
          required: !!search,
        },
        {
          model: user_address,
          as: 'shipping_address',
          attributes: ['recipient_name', 'address', 'city', 'country'],
        },
        {
          model: payment,
          as: 'payments',
          attributes: ['payment_method', 'status', 'amount', 'creation_at'],
          separate: true,
          limit: 1,
          order: [['creation_at', 'DESC']],
        },
      ],
      subQuery: false,
      order: [[qualify(order, 'creation_at'), 'DESC']],
      limit,
      offset,
    });

    // filter theo payment_status nếu cần
    const filtered = (payment_status && payment_status !== 'All Payment Statuses')
      ? rows.filter((o) => o.payments[0]?.status?.toLowerCase() === payment_status.toLowerCase())
      : rows;

    const formatted = filtered.map((o) => {
      const p0 = o.payments && o.payments[0];
      return {
        id: o.order_id,
        customer: {
          name: [o.user?.first_name, o.user?.last_name].filter(Boolean).join(' ') || o.user?.username || '',
          email: o.user?.email,
          phone: o.user?.phone_num,
        },
        shipping: o.shipping_address
          ? {
              recipient: o.shipping_address.recipient_name,
              address: o.shipping_address.address,
              city: o.shipping_address.city,
              country: o.shipping_address.country,
            }
          : null,
        total: Number(o.total),
        status: o.status,
        payment_status: p0?.status || 'pending',
        payment_method: p0?.payment_method || null,
        created_at: o.creation_at,
        updated_at: o.modified_at,
      };
    });

    res.status(200).json({
      success: true,
      orders: formatted,
      pagination: {
        total: totalOrdersCount,
        page,
        limit,
        pages: Math.max(1, Math.ceil(totalOrdersCount / limit)),
      },
    });
  } catch (error) {
    logger.error(`Error getting orders by date: ${error.message}`, { stack: error.stack });
    res.status(500).json({
      success: false,
      message: 'Failed to fetch orders',
      error: error.message,
    });
  }
};

// ===== PATCH /api/orders/:id/status =====
const updateOrderStatus = async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!id || !status) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: orderId and status are required',
      });
    }

    const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'];
    if (!validStatuses.includes(status)) {
      await transaction.rollback();
      return res.status(400).json({ success: false, message: 'Invalid order status' });
    }

    const o = await order.findByPk(id, { transaction });
    if (!o) {
      await transaction.rollback();
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const previousStatus = o.status;
    const isReturnOrCancel = ['cancelled', 'returned'].includes(status);
    const wasReturnOrCancel = ['cancelled', 'returned'].includes(previousStatus);

    // Nếu chuyển sang cancelled/returned lần đầu -> trả hàng về tồn
    if (isReturnOrCancel && !wasReturnOrCancel) {
      logger.info(`Order ${id} is being ${status}, updating inventory quantities`);

      const items = await order_item.findAll({
        where: { order_id: id },
        include: [{ model: product_inventory, as: 'inventory' }],
        transaction,
      });

      for (const item of items) {
        if (item.inventory) {
          // increment quantity back
          await product_inventory.increment('quantity', {
            by: item.quantity,
            where: { inventory_id: item.inventory_id },
            transaction,
          });

          logger.info(`Returned ${item.quantity} units to inventory_id ${item.inventory_id}`);

          // nếu có tồn > 0 thì mở khóa out_of_stock của product
          const inv = await product_inventory.findByPk(item.inventory_id, { transaction });
          if (inv) {
            const positiveCount = await product_inventory.count({
              where: { product_id: inv.product_id, quantity: { [Op.gt]: 0 } },
              transaction,
            });
            if (positiveCount > 0) {
              await product.update(
                { out_of_stock: false },
                { where: { product_id: inv.product_id }, transaction }
              );
              logger.info(`Updated out_of_stock=false for product_id ${inv.product_id}`);
            }
          }
        }
      }
    }
    // Nếu chuyển từ cancelled/returned sang trạng thái khác -> trừ tồn lại
    else if (!isReturnOrCancel && wasReturnOrCancel) {
      logger.info(`Order ${id} changing from ${previousStatus} to ${status}, adjusting inventory`);
      // NOTE: yêu cầu stored procedure tồn tại trong DB
      await sequelize.query('CALL update_inventory_on_order(:orderId, :status)', {
        replacements: { orderId: id, status },
        transaction,
      });
    }

    await o.update({ status, modified_at: new Date() }, { transaction });

    // Khi delivered lần đầu -> cộng KOL stats
    if (status === 'delivered' && previousStatus !== 'delivered') {
      logger.info(`Order ${id} delivered, incrementing KOL stats`);
      const items = await order_item.findAll({
        where: { order_id: id, link_id: { [Op.ne]: null } },
        transaction,
      });

      for (const it of items) {
        if (it.link_id) {
          const link = await influencer_affiliate_link.findByPk(it.link_id, {
            attributes: ['influencer_id', 'product_id'],
            transaction,
          });
          if (link?.influencer_id && link?.product_id) {
            await updateKolStats(link.influencer_id, link.product_id);
            logger.info(
              `Incremented KOL stats for order ${id}: influencer ${link.influencer_id}, product ${link.product_id}`
            );
          }
        }
      }
    }

    await transaction.commit();
    res.status(200).json({ success: true, message: 'Order status updated successfully' });
  } catch (error) {
    await transaction.rollback();
    logger.error(`Error updating order status: ${error.message}`, { stack: error.stack });
    res.status(500).json({
      success: false,
      message: 'Failed to update order status',
      error: error.message,
    });
  }
};

const updateKolStats = async (influencerId, productId) => {
  try {
    if (!influencerId || !productId) return;
    const KolAffiliateStats = mongoose.model('KolAffiliateStats');

    const today = new Date(); today.setHours(0, 0, 0, 0);
    await KolAffiliateStats.updateOne(
      {
        kol_id: influencerId,
        product_id: productId,
        date: { $gte: today, $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000) },
      },
      { $inc: { successful_purchases: 1 } },
      { upsert: true }
    );
  } catch (error) {
    logger.error(`Error updating KOL stats: ${error.message}`, { stack: error.stack });
  }
};

module.exports = { listOrders, getOrderDetails, updateOrderStatus, getOrdersByDate };
