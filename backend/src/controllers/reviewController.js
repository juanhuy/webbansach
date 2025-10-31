// src/controllers/reviewController.js
const {
  review,
  users,
  product,
  Sequelize,
  sequelize,
} = require('../models/mysql');
const logger = require('../utils/logger');
const Op = Sequelize.Op;

/** Helpers */
const toInt = (v, def) => {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : def;
};

// Luôn lấy tên bảng dạng string (tránh trường hợp getTableName() trả object)
const getTableNameStr = (model) => {
  const tn = typeof model.getTableName === 'function' ? model.getTableName() : model.tableName;
  if (typeof tn === 'string') return tn;
  if (tn && typeof tn === 'object' && tn.tableName) return tn.tableName;
  return model.name || 'review';
};

// Map tên field sort từ API -> tên cột thật trong DB
const mapSortFieldToDb = (f) => (f === 'rate' ? 'rating' : f);

/* =========================
 * GET /api/reviews
 * ========================= */
exports.getReviews = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      status = 'all',
      product: productFilter = '',
      rating = 'all',
      sort_by = 'creation_at',
      sort_order = 'DESC',
    } = req.query;

    const pageNum = toInt(page, 1);
    const limitNum = toInt(limit, 10);
    const offset = (pageNum - 1) * limitNum;

    const whereConditions = {};

    // status filter
    if (status !== 'all') {
      whereConditions.status = status;
    }

    // rating 1..5 (model map 'rate' -> 'rating' bằng field, nên whereConditions.rate OK)
    if (rating !== 'all') {
      const r = Number(rating);
      if (Number.isInteger(r) && r >= 1 && r <= 5) {
        whereConditions.rate = r;
      }
    }

    // search theo users + content
    if (search) {
      const like = { [Op.like]: `%${search}%` };
      whereConditions[Op.or] = [
        { '$user.username$': like },
        { '$user.email$': like },
        { '$user.first_name$': like },
        { '$user.last_name$': like },
        { content: like },
      ];
    }

    // filter theo product.name
    const productWhere = {};
    if (productFilter) {
      productWhere.name = { [Op.like]: `%${productFilter}%` };
    }

    // ORDER BY
    const reviewTableName = getTableNameStr(review);
    const validSortFields = ['creation_at', 'rate', 'status'];
    const sortField = validSortFields.includes(sort_by) ? sort_by : 'creation_at';
    const sortDirection = (sort_order || 'DESC').toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    const dbSortCol = mapSortFieldToDb(sortField); // 🔑 rate -> rating
    const orderClause = [
      [Sequelize.literal(`\`${reviewTableName}\`.\`${dbSortCol}\``), sortDirection],
    ];

    // COUNT
    const primaryKey = review.primaryKeyField || 'review_id';
    const totalCount = await review.count({
      where: whereConditions,
      include: [
        {
          model: users,
          as: 'user',
          attributes: [],
          required: !!search, // chỉ JOIN khi có search theo user
        },
        {
          model: product,
          as: 'product',
          attributes: [],
          where: Object.keys(productWhere).length ? productWhere : undefined,
          required: !!productFilter, // chỉ JOIN khi có filter theo product
        },
      ],
      distinct: true,
      col: primaryKey,
      subQuery: false,
    });

    // FETCH rows
    const rows = await review.findAll({
      where: whereConditions,
      attributes: [
        'review_id',
        'user_id',
        'product_id',
        'rate',        // alias field -> DB cột 'rating'
        'content',
        'status',
        'creation_at',
        'modified_at',
      ],
      include: [
        {
          model: users,
          as: 'user',
          attributes: ['username', 'email', 'first_name', 'last_name'],
          required: !!search,
        },
        {
          model: product,
          as: 'product',
          attributes: ['product_id', 'name', 'sku', 'small_image'],
          where: Object.keys(productWhere).length ? productWhere : undefined,
          required: !!productFilter,
        },
      ],
      order: orderClause,
      limit: limitNum,
      offset,
      subQuery: false,
    });

    return res.status(200).json({
      success: true,
      reviews: rows,
      pagination: {
        total: totalCount,
        page: pageNum,
        limit: limitNum,
        pages: Math.max(1, Math.ceil(totalCount / limitNum)),
      },
    });
  } catch (error) {
    logger.error(`Error fetching reviews: ${error.message}`, { stack: error.stack });
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch reviews',
      error: error.message,
    });
  }
};

/* =========================
 * GET /api/reviews/:id
 * ========================= */
exports.getReviewById = async (req, res) => {
  try {
    const { id } = req.params;

    const data = await review.findByPk(id, {
      include: [
        {
          model: users,
          as: 'user',
          attributes: ['user_id', 'username', 'email', 'first_name', 'last_name'],
        },
        {
          model: product,
          as: 'product',
          attributes: ['product_id', 'name', 'sku', 'description', 'small_image'],
        },
      ],
      subQuery: false,
    });

    if (!data) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    return res.status(200).json({ success: true, data });
  } catch (error) {
    logger.error(`Error fetching review details: ${error.message}`, { stack: error.stack });
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch review details',
      error: error.message,
    });
  }
};

/* =========================
 * PATCH /api/reviews/:id/status
 * ========================= */
exports.updateReviewStatus = async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const { id } = req.params;
    const { status, rejection_reason } = req.body;

    const valid = ['pending', 'approved', 'rejected'];
    if (!valid.includes(status)) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be pending, approved, or rejected.',
      });
    }

    const r = await review.findByPk(id, { transaction });
    if (!r) {
      await transaction.rollback();
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    if (status === 'rejected' && (!rejection_reason || !rejection_reason.trim())) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: 'Rejection reason is required when rejecting a review',
      });
    }

    const updateData = { status, modified_at: new Date() };
    if (rejection_reason) updateData.rejection_reason = rejection_reason;

    await r.update(updateData, { transaction });

    // Cập nhật reviews_count của product khi status approved thay đổi
    if (status === 'approved' || r.status === 'approved') {
      const productId = r.product_id;
      const approvedCount = await review.count({
        where: { product_id: productId, status: 'approved' },
        transaction,
      });
      await product.update(
        { reviews_count: approvedCount },
        { where: { product_id: productId }, transaction }
      );
    }

    const updated = await review.findByPk(id, {
      include: [
        { model: users, as: 'user', attributes: ['user_id', 'username', 'email'] },
        { model: product, as: 'product', attributes: ['product_id', 'name', 'sku'] },
      ],
      transaction,
    });

    await transaction.commit();
    return res.status(200).json({
      success: true,
      message: `Review has been ${status} successfully`,
      data: updated,
    });
  } catch (error) {
    await transaction.rollback();
    logger.error(`Error updating review status: ${error.message}`, { stack: error.stack });
    return res.status(500).json({
      success: false,
      message: 'Failed to update review status',
      error: error.message,
    });
  }
};

/* =========================
 * GET /api/reviews/statistics
 * ========================= */
exports.getReviewStatistics = async (_req, res) => {
  try {
    // Đếm theo status
    const statusCounts = await review.findAll({
      attributes: ['status', [Sequelize.fn('count', Sequelize.col('review_id')), 'count']],
      group: ['status'],
    });

    // Đếm theo rating thật trong DB, alias về 'rate' cho output cũ
    const ratingCounts = await review.findAll({
      attributes: [
        [Sequelize.col('rating'), 'rate'], // 🔑 dùng cột thật
        [Sequelize.fn('count', Sequelize.col('review_id')), 'count'],
      ],
      group: [Sequelize.col('rating')],
      order: [[Sequelize.col('rating'), 'DESC']],
    });

    // Top products: avg rating dùng cột thật
    const topProducts = await review.findAll({
      attributes: [
        'product_id',
        [Sequelize.fn('count', Sequelize.col('review_id')), 'review_count'],
        [Sequelize.fn('avg', Sequelize.col('rating')), 'average_rating'],
      ],
      include: [{ model: product, as: 'product', attributes: ['name', 'sku', 'small_image'] }],
      group: ['product_id'],
      order: [[Sequelize.literal('review_count'), 'DESC']],
      limit: 5,
    });

    return res.status(200).json({
      success: true,
      data: {
        statusCounts: statusCounts.reduce((acc, item) => {
          acc[item.status] = parseInt(item.get('count'), 10);
          return acc;
        }, {}),
        ratingCounts: ratingCounts.map((item) => ({
          rating: item.get('rate'), // alias 'rate'
          count: parseInt(item.get('count'), 10),
        })),
        topProducts: topProducts.map((item) => ({
          product_id: item.product_id,
          name: item.product.name,
          sku: item.product.sku,
          image: item.product.small_image,
          review_count: parseInt(item.get('review_count'), 10),
          average_rating: Number(item.get('average_rating')).toFixed(1),
        })),
      },
    });
  } catch (error) {
    logger.error(`Error fetching review statistics: ${error.message}`, { stack: error.stack });
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch review statistics',
      error: error.message,
    });
  }
};

/* =========================
 * DELETE /api/reviews/:id
 * ========================= */
exports.deleteReview = async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const { id } = req.params;

    const r = await review.findByPk(id, { transaction });
    if (!r) {
      await transaction.rollback();
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    const productId = r.product_id;
    const wasApproved = r.status === 'approved';

    await r.destroy({ transaction });

    if (wasApproved) {
      const approvedCount = await review.count({
        where: { product_id: productId, status: 'approved' },
        transaction,
      });
      await product.update(
        { reviews_count: approvedCount },
        { where: { product_id: productId }, transaction }
      );
    }

    await transaction.commit();
    return res.status(200).json({ success: true, message: 'Review deleted successfully' });
  } catch (error) {
    await transaction.rollback();
    logger.error(`Error deleting review: ${error.message}`, { stack: error.stack });
    return res.status(500).json({
      success: false,
      message: 'Failed to delete review',
      error: error.message,
    });
  }
};

/* =========================
 * GET /api/reviews/user
 * ========================= */
exports.getUserReviews = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      product_id = '',
      rating = 'all',
      sort_by = 'creation_at',
      sort_order = 'DESC',
    } = req.query;

    const pageNum = toInt(page, 1);
    const limitNum = toInt(limit, 10);
    const offset = (pageNum - 1) * limitNum;

    const whereConditions = { status: 'approved' };

    if (rating !== 'all') {
      const r = Number(rating);
      if (Number.isInteger(r) && r >= 1 && r <= 5) {
        whereConditions.rate = r; // map -> 'rating'
      }
    }

    if (product_id) {
      const pid = Number(product_id);
      if (!Number.isInteger(pid) || pid <= 0) {
        logger.warn(`Invalid product_id: ${product_id}`);
        return res.status(400).json({
          success: false,
          message: 'product_id không hợp lệ.',
        });
      }
      whereConditions.product_id = pid;
    }

    // ORDER BY
    const reviewTableName = getTableNameStr(review);
    const validSortFields = ['creation_at', 'rate', 'status'];
    const sortField = validSortFields.includes(sort_by) ? sort_by : 'creation_at';
    const sortDirection = (sort_order || 'DESC').toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    const dbSortCol = mapSortFieldToDb(sortField); // 🔑 rate -> rating
    const orderClause = [
      [Sequelize.literal(`\`${reviewTableName}\`.\`${dbSortCol}\``), sortDirection],
    ];

    const total = await review.count({ where: whereConditions });

    const rows = await review.findAll({
      where: whereConditions,
      attributes: [
        'review_id',
        'user_id',
        'product_id',
        'rate',       // alias field -> DB cột 'rating'
        'content',
        'status',
        'creation_at',
        'modified_at',
      ],
      order: orderClause,
      limit: limitNum,
      offset,
    });

    return res.status(200).json({
      success: true,
      reviews: rows,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.max(1, Math.ceil(total / limitNum)),
      },
    });
  } catch (error) {
    logger.error(`Lỗi khi lấy danh sách đánh giá: ${error.message}`, { stack: error.stack });
    return res.status(500).json({
      success: false,
      message: 'Không thể lấy danh sách đánh giá.',
      error: error.message,
    });
  }
};

/* =========================
 * POST /api/reviews/add
 * ========================= */
exports.addReview = async (req, res) => {
  try {
    const userId = req.user_id; // từ middleware
    const { product_id, rate, status, content, order_item_id, inventory_id } = req.body;

    if (!product_id || !rate /* order_item_id có thể NULL nếu bạn muốn */) {
      return res.status(400).json({
        success: false,
        message: 'Product ID and rating are required',
      });
    }

    const r = Number(rate);
    if (!Number.isInteger(r) || r < 1 || r > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5',
      });
    }

    // Kiểm tra đã review order_item này chưa (cho user hiện tại)
    if (order_item_id) {
      const existing = await review.findOne({
        where: { order_item_id, user_id: userId },
      });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: 'You have already reviewed this item',
        });
      }
    }

    const newReview = await review.create({
      user_id: userId,
      product_id,
      rate: r,                 // map -> DB cột 'rating'
      content,
      order_item_id: order_item_id ?? null,
      inventory_id: inventory_id ?? null,
      status: status || 'pending',
    });

    return res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      review: newReview,
    });
  } catch (error) {
    logger.error(`Error adding review: ${error.message}`, { stack: error.stack });
    return res.status(500).json({
      success: false,
      message: 'Failed to submit review',
      error: error.message,
    });
  }
};

/* =========================
 * GET /api/reviews/check/:orderItemId
 * ========================= */
exports.checkReviewExists = async (req, res) => {
  try {
    const { orderItemId } = req.params;
    const userId = req.user_id;

    const oi = Number(orderItemId);
    if (!Number.isInteger(oi) || oi <= 0) {
      return res.status(400).json({
        success: false,
        message: 'orderItemId không hợp lệ',
      });
    }

    const existing = await review.findOne({
      where: {
        order_item_id: oi,
        user_id: userId,
        status: { [Op.in]: ['pending', 'approved'] },
      },
    });

    return res.status(200).json({
      success: true,
      hasReview: !!existing,
    });
  } catch (error) {
    logger.error(`Error checking review existence: ${error.message}`, { stack: error.stack });
    return res.status(500).json({
      success: false,
      message: 'Failed to check review status',
      error: error.message,
    });
  }
};
