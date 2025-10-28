// src/controllers/orderController.js
const {
  order,
  users,
  payment,
  sequelize,
  Sequelize,
  user_address,
  order_item,
  cart_session,
  cart_item,
  product_inventory,
  product,
} = require('../models/mysql');
const logger = require('../utils/logger');
// const Stripe = require('stripe'); // ⛔️ TẮT STRIPE
const axios = require('axios');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');
const cookie = require('cookie'); // dùng cho testReadCookies manual parse
const Op = Sequelize.Op;

// ===== Config =====
const currency = 'usd';
const deliveryCharge = 1; // nếu có dùng
// const stripe = new Stripe(process.env.STRIPE_SECRET_KEY); // ⛔️ TẮT STRIPE

// Affiliate cookie key (đồng bộ hoá 1 tên duy nhất)
const AFFILIATE_COOKIE_KEY = 'affiliate_links'; // cookie lưu array các affiliate hits
// Hình dạng mỗi phần tử cookie: { linkId, productId, influencerId, clickTime }

// ===== Helpers =====
const createSignature = (rawData) =>
  crypto.createHmac('sha256', process.env.MOMO_SECRET_KEY).update(rawData).digest('hex');

const ensureNumber = (x, fallback = 0) => {
  const n = Number(x);
  return Number.isFinite(n) ? n : fallback;
};

// ---- Cart helpers ----
const getCartItems = async (userId, transaction) => {
  try {
    const session = await cart_session.findOne({
      where: { user_id: userId },
      order: [['modified_at', 'DESC']],
      transaction,
    });
    if (!session) return [];

    const items = await cart_item.findAll({
      where: { session_id: session.session_id },
      include: [
        {
          model: product_inventory,
          as: 'inventory',
          attributes: ['inventory_id', 'price', 'product_id', 'size'],
          include: [{ model: product, as: 'product', attributes: ['name', 'product_id', 'small_image'] }],
        },
      ],
      transaction,
    });

    return items.map((item) => {
      if (!item.inventory) {
        throw new Error(`Invalid inventory_id: ${item.inventory_id}`);
      }
      return {
        inventory_id: item.inventory_id,
        name: item.inventory.product?.name || `Product ${item.inventory_id}`,
        price: ensureNumber(item.inventory.price, 0),
        quantity: ensureNumber(item.quantity, 1),
        product_id: item.inventory.product_id,
        size: item.inventory.size,
      };
    });
  } catch (error) {
    logger.error(`Error fetching cart items for userId ${userId}: ${error.message}`, { stack: error.stack });
    throw error;
  }
};

const clearCart = async (userId, transaction) => {
  try {
    const userExists = await users.findByPk(userId, { transaction });
    if (!userExists) throw new Error(`User with user_id ${userId} does not exist`);

    const latestSession = await cart_session.findOne({
      where: { user_id: userId },
      order: [['modified_at', 'DESC']],
      transaction,
    });

    if (latestSession) {
      await cart_item.destroy({ where: { session_id: latestSession.session_id }, transaction });
      await cart_session.destroy({ where: { session_id: latestSession.session_id }, transaction });
    }
  } catch (error) {
    logger.error(`Error clearing cart for userId ${userId}: ${error.message}`, { stack: error.stack });
    throw error;
  }
};

const ensureUserAddress = async (userId, addressData, transaction) => {
  try {
    const { recipient_name, phone_num, address, city, country } = addressData;
    if (!recipient_name || !phone_num || !address) {
      throw new Error('Missing required address fields: recipient_name, phone_num, and address are required');
    }
    const userExists = await users.findByPk(userId, { transaction });
    if (!userExists) throw new Error(`User with user_id ${userId} does not exist`);

    // tìm theo 3 trường bắt buộc, các trường optional so khớp nếu có
    const where = { user_id: userId, recipient_name, phone_num, address };
    if (city) where.city = city;
    if (country) where.country = country;

    let userAddress = await user_address.findOne({ where, transaction });
    if (!userAddress) {
      userAddress = await user_address.create(
        {
          user_id: userId,
          recipient_name,
          phone_num,
          address,
          city: city || null,
          country: country || null,
          is_default: false,
          creation_at: new Date(),
          modified_at: new Date(),
        },
        { transaction }
      );
    }
    if (!userAddress.address_id) throw new Error('Failed to create or retrieve address_id');
    return userAddress.address_id;
  } catch (error) {
    logger.error(`Error in ensureUserAddress: ${error.message}`, { stack: error.stack });
    throw error;
  }
};

// ---- Affiliate helpers ----
const parseAffiliateCookieArray = (rawCookieString) => {
  try {
    const arr = JSON.parse(rawCookieString);
    if (!Array.isArray(arr)) return [];
    // lọc các phần tử hợp lệ
    return arr
      .filter((link) => link && link.linkId && link.productId && link.influencerId && link.clickTime)
      .map((link) => ({
        link_id: Number(link.linkId),
        product_id: Number(link.productId),
        influencer_id: Number(link.influencerId),
        clickTime: Number(link.clickTime), // timestamp
      }));
  } catch {
    return [];
  }
};

// Đọc affiliate từ cookie thống nhất key = AFFILIATE_COOKIE_KEY
const getAffiliateInfo = (req) => {
  try {
    if (!req.cookies || !req.cookies[AFFILIATE_COOKIE_KEY]) return null;
    const valid = parseAffiliateCookieArray(req.cookies[AFFILIATE_COOKIE_KEY]);
    return valid.length ? valid : null;
  } catch (error) {
    logger.warn(`getAffiliateInfo error: ${error.message}`);
    return null;
  }
};

// Xoá có chọn lọc các affiliate theo product đã dùng
const updateAffiliateInfoCookies = (req, res, usedProductIds) => {
  try {
    if (!req.cookies || !req.cookies[AFFILIATE_COOKIE_KEY]) return;
    const before = parseAffiliateCookieArray(req.cookies[AFFILIATE_COOKIE_KEY]);
    const after = before.filter((link) => !usedProductIds.has(Number(link.product_id)));
    const TWO_WEEKS = 14 * 24 * 60 * 60 * 1000;
    const cookieOptions = { maxAge: TWO_WEEKS, httpOnly: true, sameSite: 'lax', path: '/' };
    if (after.length) {
      res.cookie(AFFILIATE_COOKIE_KEY, JSON.stringify(after), cookieOptions);
    } else {
      res.cookie(AFFILIATE_COOKIE_KEY, '', { expires: new Date(0), path: '/' });
    }
  } catch (error) {
    logger.error(`Error updating affiliate cookies: ${error.message}`, { stack: error.stack });
  }
};

// ---- Order item creation (handles affiliate + inventory UPDATE) ----
const createOrderItems = async (
  orderId,
  items,
  orderStatus = 'pending', // giữ để tương thích, không dùng nữa
  transaction,
  req,
  res,
  affiliateInfoFromExtraData = null
) => {
  try {
    const orderExists = await order.findByPk(orderId, { transaction });
    if (!orderExists) throw new Error(`Order with order_id ${orderId} does not exist`);

    // 1) Lấy affiliate (từ extraData nếu có, không thì từ cookie)
    let affiliateLinks = null;
    if (affiliateInfoFromExtraData) {
      affiliateLinks = Array.isArray(affiliateInfoFromExtraData)
        ? affiliateInfoFromExtraData
        : [affiliateInfoFromExtraData];
      affiliateLinks = affiliateLinks
        .filter((l) => l && l.link_id && l.product_id && l.influencer_id)
        .map((l) => ({
          link_id: Number(l.link_id),
          product_id: Number(l.product_id),
          influencer_id: Number(l.influencer_id),
          clickTime: Number(l.clickTime || Date.now()),
        }));
    } else {
      affiliateLinks = getAffiliateInfo(req) || [];
    }

    const mostRecentByProduct = {};
    affiliateLinks.forEach((link) => {
      const pid = Number(link.product_id);
      if (!mostRecentByProduct[pid] || Number(link.clickTime) > Number(mostRecentByProduct[pid].clickTime)) {
        mostRecentByProduct[pid] = link;
      }
    });

    const usedAffiliateProductIds = new Set();

    // 2) Tạo order_items + trừ kho từng item (thay cho SP)
    for (const item of items) {
      const inv = await product_inventory.findByPk(item.inventory_id, { transaction, lock: transaction.LOCK.UPDATE });
      if (!inv) throw new Error(`Invalid inventory_id: ${item.inventory_id}`);

      const qty = ensureNumber(item.quantity, 1);
      if (ensureNumber(inv.quantity, 0) < qty) {
        throw new Error(`Insufficient inventory quantity for inventory_id=${item.inventory_id}`);
      }

      // Insert order_item (giữ nguyên link_id nếu có affiliate map theo product_id)
      const pid = Number(item.product_id);
      const matchingAffiliate = mostRecentByProduct[pid] || null;

      await order_item.create(
        {
          order_id: orderId,
          inventory_id: item.inventory_id,
          quantity: qty,
          link_id: matchingAffiliate ? matchingAffiliate.link_id : null,
        },
        { transaction }
      );

      // Trừ kho an toàn (điều kiện quantity >= qty để tránh âm)
      const [affected] = await product_inventory.update(
        { quantity: sequelize.literal(`quantity - ${qty}`) },
        {
          where: {
            inventory_id: item.inventory_id,
            quantity: { [Op.gte]: qty },
          },
          transaction,
        }
      );

      if (!affected) {
        // Phòng case race condition: nếu không update được => hết hàng
        throw new Error(`Insufficient inventory quantity for inventory_id=${item.inventory_id}`);
      }

      if (matchingAffiliate) usedAffiliateProductIds.add(pid);
    }

    // 3) Cập nhật/làm sạch cookie affiliate theo product đã dùng
    if (usedAffiliateProductIds.size > 0 && res) {
      updateAffiliateInfoCookies(req, res, usedAffiliateProductIds);
    }
  } catch (error) {
    logger.error(`Error in createOrderItems: ${error.message}`, { stack: error.stack });
    throw error;
  }
};

const createPayment = async (orderId, amount, paymentMethod, transaction) => {
  try {
    const exists = await order.findByPk(orderId, { transaction });
    if (!exists) throw new Error(`Order with order_id ${orderId} does not exist`);
    const status = paymentMethod === 'cod' ? 'pending' : 'completed';
    return await payment.create(
      { order_id: orderId, amount: ensureNumber(amount, 0), payment_method: paymentMethod, status },
      { transaction }
    );
  } catch (error) {
    logger.error(`Error in createPayment: ${error.message}`, { stack: error.stack });
    throw error;
  }
};

// ====== Place Order (COD) ======
const placeOrder = async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const userId = req.user_id;
    const { address, amount } = req.body;

    if (!userId || !address) {
      await transaction.rollback();
      return res.status(400).json({ success: false, message: 'Missing required fields: userId and address' });
    }
    if (!address.recipient_name || !address.phone_num || !address.address) {
      await transaction.rollback();
      return res.status(400).json({ success: false, message: 'Missing required address fields' });
    }
    if (!amount || ensureNumber(amount) <= 0) {
      await transaction.rollback();
      return res.status(400).json({ success: false, message: 'Invalid amount' });
    }

    const items = await getCartItems(userId, transaction);
    if (items.length === 0) {
      await transaction.rollback();
      return res.status(400).json({ success: false, message: 'Cart is empty' });
    }

    const shippingAddressId = await ensureUserAddress(userId, address, transaction);

    const newOrder = await order.create(
      { user_id: userId, total: ensureNumber(amount), status: 'pending', shipping_address_id: shippingAddressId },
      { transaction }
    );

    await createOrderItems(newOrder.order_id, items, 'pending', transaction, req, res);
    await createPayment(newOrder.order_id, amount, 'cod', transaction);
    await clearCart(userId, transaction);

    await transaction.commit();
    return res.status(200).json({ success: true, message: 'Order placed successfully', order_id: newOrder.order_id });
  } catch (error) {
    await transaction.rollback();
    logger.error(`Error placing COD order: ${error.message}`, { stack: error.stack, request: { userId: req.user_id } });

    const msg = error.message || 'Failed to place order';
    if (/Invalid inventory_id/i.test(msg)) {
      return res.status(400).json({ success: false, message: 'Invalid inventory ID in cart items', error: msg });
    }
    if (/Insufficient inventory quantity/i.test(msg)) {
      return res.status(400).json({ success: false, message: 'Not enough stock available', error: msg });
    }
    if (/Invalid order status/i.test(msg)) {
      return res.status(400).json({ success: false, message: 'Invalid order status', error: msg });
    }
    if (/Missing required address fields|User with user_id|Order with order_id/i.test(msg)) {
      return res.status(400).json({ success: false, message: msg });
    }
    return res.status(500).json({ success: false, message: 'Failed to place order', error: msg });
  }
};

// ====== Stripe (DISABLED) ======
const placeOrderStripe = async (req, res) => {
  return res.status(501).json({
    success: false,
    message: 'Stripe is temporarily disabled on this server.',
  });
};

const verifyStripe = async (req, res) => {
  return res.status(501).json({
    success: false,
    message: 'Stripe verification is temporarily disabled on this server.',
  });
};

// ====== MoMo ======
const placeOrderMomo = async (req, res) => {
  try {
    const userId = req.user_id;
    const { address, amount } = req.body;

    if (!userId || !address || amount === undefined) {
      return res.status(400).json({ success: false, message: 'Missing required fields: userId, address, amount' });
    }
    if (!address.recipient_name || !address.phone_num || !address.address) {
      return res.status(400).json({ success: false, message: 'Missing required address fields' });
    }

    const items = await getCartItems(userId);
    if (!items.length) return res.status(400).json({ success: false, message: 'Cart is empty' });

    const amountInUSD = Math.round(ensureNumber(amount));
    const minimumAmountUSD = 0.5;
    if (amountInUSD < minimumAmountUSD) {
      return res.status(400).json({ success: false, message: `Total must be ≥ ${minimumAmountUSD} USD` });
    }

    const EXCHANGE_RATE = ensureNumber(process.env.EXCHANGE_RATE, 25000);
    const amountInVND = amountInUSD * EXCHANGE_RATE;

    const partnerCode = process.env.MOMO_PARTNER_CODE;
    const orderId = `MOMO-${userId}-${uuidv4()}`;
    const requestId = `${partnerCode}-${uuidv4()}`;
    const orderInfo = `Payment for order ${orderId}`;

    const affiliateInfo = getAffiliateInfo(req);
    const extraDataObj = { userId, affiliate_info: affiliateInfo ? JSON.stringify(affiliateInfo) : '' };
    const extraData = Buffer.from(JSON.stringify(extraDataObj)).toString('base64');

    const requestType = 'payWithMethod';
    const autoCapture = true;
    const lang = 'vi';

    const rawSignature = `accessKey=${process.env.MOMO_ACCESS_KEY}&amount=${amountInVND}&extraData=${extraData}&ipnUrl=${process.env.MOMO_NOTIFY_URL}&orderId=${orderId}&orderInfo=${orderInfo}&partnerCode=${partnerCode}&redirectUrl=${process.env.MOMO_RETURN_URL}&requestId=${requestId}&requestType=${requestType}`;
    const signature = createSignature(rawSignature);

    const requestBody = {
      partnerCode,
      partnerName: 'Test',
      storeId: 'MomoTestStore',
      requestId,
      amount: amountInVND,
      orderId,
      orderInfo,
      redirectUrl: process.env.MOMO_RETURN_URL,
      ipnUrl: process.env.MOMO_NOTIFY_URL,
      lang,
      requestType,
      autoCapture,
      extraData,
      orderGroupId: '',
      signature,
    };

    const response = await axios.post('https://test-payment.momo.vn/v2/gateway/api/create', requestBody, {
      headers: { 'Content-Type': 'application/json' },
    });

    if (response.data.resultCode === 0) {
      return res.status(200).json({ success: true, paymentUrl: response.data.payUrl, orderId, requestId });
    }
    logger.error(`Error creating MoMo order: ${response.data.message}`);
    return res.status(500).json({ success: false, message: 'Failed to create MoMo order', error: response.data.message });
  } catch (error) {
    logger.error(`Error placing MoMo order: ${error.message}`, { stack: error.stack });
    return res.status(500).json({ success: false, message: 'Failed to place order with MoMo', error: error.message });
  }
};

const verifyMomo = async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const userId = req.user_id;
    const { orderId, address, amount } = req.body;
    if (!userId || !orderId || !address || amount === undefined) {
      await transaction.rollback();
      return res.status(400).json({ success: false, message: 'Missing required fields: userId, orderId, address, amount' });
    }
    if (!address.recipient_name || !address.phone_num || !address.address) {
      await transaction.rollback();
      return res.status(400).json({ success: false, message: 'Missing required address fields' });
    }

    const items = await getCartItems(userId, transaction);
    if (!items.length) {
      await transaction.rollback();
      return res.status(400).json({ success: false, message: 'Cart is empty' });
    }

    const amountInUSD = Math.round(ensureNumber(amount));
    const newRequestId = `${orderId}-${Date.now()}`;
    const rawSignature = `accessKey=${process.env.MOMO_ACCESS_KEY}&orderId=${orderId}&partnerCode=${process.env.MOMO_PARTNER_CODE}&requestId=${newRequestId}`;
    const signature = createSignature(rawSignature);

    const checkStatusBody = {
      partnerCode: process.env.MOMO_PARTNER_CODE,
      requestId: newRequestId,
      orderId,
      lang: 'vi',
      signature,
    };

    const response = await axios.post('https://test-payment.momo.vn/v2/gateway/api/query', checkStatusBody, {
      headers: { 'Content-Type': 'application/json' },
    });

    const orderInfo = response.data;
    // Chỉ kiểm tra resultCode === 0 để tránh phụ thuộc message tiếng Việt/Anh
    if (orderInfo.resultCode !== 0) {
      await transaction.rollback();
      return res.status(400).json({ success: false, message: `Payment failed: ${orderInfo.message}` });
    }

    const EXCHANGE_RATE = ensureNumber(process.env.EXCHANGE_RATE, 25000);
    const amountInVND = amountInUSD * EXCHANGE_RATE;
    if (Math.abs(amountInVND - ensureNumber(orderInfo.amount)) > 100) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: `Provided amount ${amountInUSD} USD does not match MoMo amount ${ensureNumber(orderInfo.amount) / EXCHANGE_RATE} USD`,
      });
    }

    let extraDataObj = {};
    try {
      extraDataObj = JSON.parse(Buffer.from(orderInfo.extraData || '', 'base64').toString());
    } catch (e) {
      await transaction.rollback();
      return res.status(400).json({ success: false, message: 'Invalid extraData format', error: e.message });
    }

    if (String(extraDataObj.userId) !== String(userId)) {
      await transaction.rollback();
      return res.status(403).json({ success: false, message: 'Invalid user: userId does not match' });
    }

    const shippingAddressId = await ensureUserAddress(userId, address, transaction);
    const newOrder = await order.create(
      { user_id: userId, total: amountInUSD, status: 'processing', shipping_address_id: shippingAddressId },
      { transaction }
    );

    // Truyền affiliate info lấy từ extraData vào createOrderItems
    let affiliateInfo = null;
    if (extraDataObj.affiliate_info) {
      try {
        affiliateInfo = JSON.parse(extraDataObj.affiliate_info);
      } catch (e) {
        logger.error(`Error processing affiliate info from MoMo: ${e.message}`);
      }
    }

    await createOrderItems(newOrder.order_id, items, 'processing', transaction, req, res, affiliateInfo);
    await createPayment(newOrder.order_id, amountInUSD, 'momo', transaction);
    await clearCart(userId, transaction);

    await transaction.commit();
    return res.status(200).json({ success: true, message: 'Payment successful', order_id: newOrder.order_id });
  } catch (error) {
    await transaction.rollback();
    logger.error(`Error verifying MoMo payment: ${error.message}`, { stack: error.stack });
    if (/Insufficient inventory quantity/i.test(error.message)) {
      return res.status(400).json({ success: false, message: 'Not enough stock available', error: error.message });
    }
    return res.status(500).json({ success: false, message: 'Failed to verify payment', error: error.message });
  }
};

// ===== Admin/User queries =====
const allOrders = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      status,
      payment_status,
      start_date,
      end_date,
      sort_by = 'creation_at',
      sort_order = 'DESC',
    } = req.query;

    const whereConditions = {};
    if (search) {
      whereConditions[Op.or] = [
        { order_id: { [Op.like]: `%${search}%` } },
        { '$user.username$': { [Op.like]: `%${search}%` } },
        { '$user.email$': { [Op.like]: `%${search}%` } },
      ];
    }
    if (status && status !== 'All Statuses') whereConditions.status = String(status).toLowerCase();
    if (payment_status && payment_status !== 'All Payment Statuses')
      whereConditions.payment_status = String(payment_status).toLowerCase();
    if (start_date && end_date) {
      whereConditions.creation_at = { [Op.between]: [new Date(start_date), new Date(end_date)] };
    }

    const offset = (page - 1) * limit;
    const totalOrdersCount = await order.count({
      where: whereConditions,
      include: [{ model: users, as: 'user', attributes: ['username', 'email'] }],
    });

    const validSortFields = ['order_id', 'creation_at', 'total', 'status'];
    const sortField = validSortFields.includes(sort_by) ? sort_by : 'creation_at';
    const sortDirection = String(sort_order).toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    const ordersList = await order.findAll({
      where: whereConditions,
      include: [
        { model: users, as: 'user', attributes: ['username', 'email', 'phone_num'] },
        // lấy payment mới nhất đúng cách với hasMany
        {
          model: payment,
          as: 'payments',
          attributes: ['payment_method', 'status', 'amount', 'creation_at'],
          separate: true,
          limit: 1,
          order: [['creation_at', 'DESC']],
        },
      ],
      order: [[sortField, sortDirection]],
      limit: parseInt(limit, 10),
      offset,
    });

    const formatted = ordersList.map((o) => ({
      id: o.order_id,
      customer: { name: o.user.username, email: o.user.email, phone: o.user.phone_num },
      total: ensureNumber(o.total),
      status: o.status,
      payment_status: o.payments?.[0]?.status || 'pending',
      payment_method: o.payments?.[0]?.payment_method,
      created_at: o.creation_at,
      updated_at: o.modified_at,
    }));

    return res.status(200).json({
      success: true,
      orders: formatted,
      pagination: { total: totalOrdersCount, page: parseInt(page, 10), limit: parseInt(limit, 10), pages: Math.ceil(totalOrdersCount / limit) },
    });
  } catch (error) {
    logger.error(`Error listing all orders: ${error.message}`, { stack: error.stack });
    return res.status(500).json({ success: false, message: 'Failed to fetch orders', error: error.message });
  }
};

const userOrders = async (req, res) => {
  try {
    const userId = req.user_id;
    if (!userId) return res.status(400).json({ success: false, message: 'Missing userId' });

    const ordersList = await order.findAll({
      where: { user_id: userId },
      include: [
        { model: users, as: 'user', attributes: ['username', 'email', 'phone_num'] },
        {
          model: payment,
          as: 'payments',
          attributes: ['payment_method', 'status', 'amount', 'creation_at'],
          separate: true,
          limit: 1,
          order: [['creation_at', 'DESC']],
        },
      ],
      order: [['creation_at', 'DESC']],
    });

    const formatted = ordersList.map((o) => ({
      id: o.order_id,
      customer: { name: o.user.username, email: o.user.email, phone: o.user.phone_num },
      total: ensureNumber(o.total),
      status: o.status,
      payment_status: o.payments?.[0]?.status || 'pending',
      payment_method: o.payments?.[0]?.payment_method,
      created_at: o.creation_at,
      updated_at: o.modified_at,
    }));

    return res.status(200).json({ success: true, orders: formatted });
  } catch (error) {
    logger.error(`Error fetching user orders: ${error.message}`, { stack: error.stack });
    return res.status(500).json({ success: false, message: 'Failed to fetch user orders', error: error.message });
  }
};

const updateStatus = async (req, res) => {
  try {
    const { orderId, status } = req.body;
    if (!orderId || !status) return res.status(400).json({ success: false, message: 'Missing orderId or status' });

    const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'];
    if (!validStatuses.includes(status)) return res.status(400).json({ success: false, message: 'Invalid order status' });

    const orderDetails = await order.findByPk(orderId);
    if (!orderDetails) return res.status(404).json({ success: false, message: 'Order not found' });

    await orderDetails.update({ status, modified_at: new Date() });
    return res.status(200).json({ success: true, message: 'Order status updated successfully' });
  } catch (error) {
    logger.error(`Error updating order status: ${error.message}`, { stack: error.stack });
    return res.status(500).json({ success: false, message: 'Failed to update order status', error: error.message });
  }
};
const getOrderItems = async (req, res) => {
  try {
    // Chấp nhận :orderId hoặc :id cho linh hoạt
    const raw = req.params.orderId ?? req.params.id ?? '';
    const orderId = Number(raw);
    if (!Number.isFinite(orderId)) {
      return res.status(400).json({ success: false, message: 'INVALID_ORDER_ID' });
    }

    // (tùy) kiểm tra order có tồn tại để trả [] thay vì 404
    const existed = await order.findByPk(orderId, { attributes: ['order_id'] });
    if (!existed) {
      return res.status(200).json({ success: true, items: [] });
    }

    const rows = await order_item.findAll({
      where: { order_id: orderId },
      attributes: ['order_item_id', 'order_id', 'inventory_id', 'quantity'], // tránh ambiguous
      include: [
        {
          model: product_inventory,
          as: 'inventory', // PHẢI trùng với association
          attributes: ['inventory_id', 'product_id', 'size', 'price', 'quantity'],
          include: [
            {
              model: product,
              as: 'product', // PHẢI trùng với association
              attributes: ['product_id', 'name', 'small_image', 'sku'],
            },
          ],
          required: true, // bắt buộc có inventory; nếu muốn “left join” thì đặt false
        },
      ],
      order: [['order_item_id', 'DESC']],
    });

    // Trả [] thay vì 404 để FE dễ xử lý
    if (!rows.length) {
      return res.status(200).json({ success: true, items: [] });
    }

    const items = rows.map((it) => {
      const inv = it.inventory;
      const prod = inv?.product;
      return {
        order_item_id: it.order_item_id,
        product_id: prod?.product_id ?? inv?.product_id,
        name: prod?.name ?? `Product ${inv?.product_id ?? 'N/A'}`,
        image: prod?.small_image ? [prod.small_image] : [],
        price: ensureNumber(inv?.price, 0),
        quantity: ensureNumber(it.quantity, 1),
        size: inv?.size ?? null,
        inventory_id: it.inventory_id,
      };
    });

    return res.status(200).json({ success: true, items });
  } catch (err) {
    // log chi tiết SQL gốc để bắt “Unknown column/Alias”
    logger.error('[getOrderItems] error', {
      message: err.message,
      name: err.name,
      original: err.original?.sqlMessage || err.parent?.sqlMessage,
      sql: err.sql || err.original?.sql,
      stack: err.stack,
    });
    return res.status(500).json({ success: false, message: 'Failed to fetch order items', error: err.message });
  }
};

// Demo đọc cookie
const testReadCookies = (req, res, next) => {
  console.log('===== TEST COOKIES DEMO =====');
  console.log('cookies prop exists:', 'cookies' in req, 'type:', typeof req.cookies, 'value:', req.cookies);

  const cookieHeader = req.headers.cookie;
  console.log('Cookie header exists:', !!cookieHeader);

  if (cookieHeader) {
    const parsed = cookie.parse(cookieHeader);
    console.log('Parsed cookies:', parsed);

    if (parsed[AFFILIATE_COOKIE_KEY]) {
      const decoded = parsed[AFFILIATE_COOKIE_KEY];
      console.log('Decoded affiliate cookie raw:', decoded);
      const arr = parseAffiliateCookieArray(decoded);
      console.log('Parsed affiliate array:', arr);
      if (arr.length) {
        const f = arr[0];
        console.log('First affiliate item:', f);
        if (f.link_id && f.product_id && f.influencer_id) {
          console.log('SUCCESS: Valid affiliate info found!');
        } else {
          console.log('ERROR: Missing fields in affiliate info');
        }
      } else {
        console.log('ERROR: Affiliate info empty/invalid');
      }
    }
  }
  console.log('===== END TEST COOKIES DEMO =====');
  next();
};

const cancelOrder = async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const { orderId } = req.body;
    const userId = req.user_id;

    if (!orderId) return res.status(400).json({ success: false, message: 'Missing orderId' });
    if (!userId) return res.status(400).json({ success: false, message: 'Missing userId' });

    const orderData = await order.findOne({ where: { order_id: orderId, user_id: userId }, transaction });
    if (!orderData) {
      await transaction.rollback();
      return res.status(404).json({ success: false, message: 'Order not found or no permission' });
    }
    if (orderData.status !== 'pending') {
      await transaction.rollback();
      return res.status(400).json({ success: false, message: 'Only pending orders can be canceled' });
    }

    const orderItems = await order_item.findAll({ where: { order_id: orderId }, transaction });
    if (!orderItems.length) {
      await transaction.rollback();
      return res.status(404).json({ success: false, message: 'No items found for this order' });
    }

    for (const item of orderItems) {
      const inventory = await product_inventory.findOne({ where: { inventory_id: item.inventory_id }, transaction });
      if (!inventory) {
        await transaction.rollback();
        return res.status(404).json({ success: false, message: `Inventory not found for ${item.inventory_id}` });
      }
      await inventory.update({ quantity: ensureNumber(inventory.quantity) + ensureNumber(item.quantity, 1) }, { transaction });
    }

    await orderData.update({ status: 'cancelled' }, { transaction });
    await transaction.commit();
    return res.status(200).json({ success: true, message: 'Order canceled successfully, inventory updated' });
  } catch (error) {
    await transaction.rollback();
    logger.error('Error canceling order:', error);
    return res.status(500).json({ success: false, message: 'Failed to cancel order', error: error.message });
  }
};

module.exports = {
  placeOrder,
  placeOrderStripe,  
  verifyStripe,       
  placeOrderMomo,
  verifyMomo,
  allOrders,
  userOrders,
  updateStatus,
  getOrderItems,
  testReadCookies,
  cancelOrder,
};
