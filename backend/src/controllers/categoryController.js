// src/controllers/categoryController.js
const { category, Sequelize } = require('../models/mysql');
const logger = require('../utils/logger');
const Op = Sequelize.Op;

// helper: parse ID an toàn
const toId = (v) => {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : null;
};

// ========== GET /api/categories ==========
exports.getAllCategories = async (req, res) => {
  try {
    const parentCategories = await category.findAll({
      where: { parent_category_id: null },
      attributes: ['category_id', 'display_text', 'description'],
      order: [['display_text', 'ASC']],
    });

    return res.status(200).json({ success: true, data: parentCategories });
  } catch (error) {
    logger.error('Error fetching categories:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch categories',
      code: 'CATEGORY_FETCH_FAILED',
    });
  }
};

// ========== GET /api/categories/:parentId/subcategories ==========
exports.getSubCategories = async (req, res) => {
  try {
    const parentId = toId(req.params.parentId);
    if (!parentId) {
      return res.status(400).json({
        success: false,
        message: 'Invalid parent category id',
        code: 'INVALID_PARENT_ID',
      });
    }

    const parentExists = await category.findByPk(parentId, {
      attributes: ['category_id', 'display_text'],
    });
    if (!parentExists) {
      return res.status(404).json({
        success: false,
        message: 'Parent category not found',
        code: 'PARENT_NOT_FOUND',
      });
    }

    const subCategories = await category.findAll({
      where: { parent_category_id: parentId },
      attributes: ['category_id', 'display_text', 'description'],
      order: [['display_text', 'ASC']],
    });

    return res.status(200).json({ success: true, data: subCategories });
  } catch (error) {
    logger.error('Error fetching subcategories:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch subcategories',
      code: 'SUBCATEGORY_FETCH_FAILED',
    });
  }
};

// ========== GET /api/categories/subcategories ==========
exports.getAllSubCategories = async (req, res) => {
  try {
    const subCategories = await category.findAll({
      where: { parent_category_id: { [Op.not]: null } },
      attributes: ['category_id', 'display_text', 'description', 'parent_category_id'],
      include: [
        {
          model: category,
          as: 'parent_category',
          attributes: ['category_id', 'display_text'],
        },
      ],
      order: [
        [{ model: category, as: 'parent_category' }, 'display_text', 'ASC'],
        ['display_text', 'ASC'],
      ],
    });

    return res.status(200).json({ success: true, data: subCategories });
  } catch (error) {
    logger.error('Error fetching all subcategories:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch all subcategories',
      code: 'ALL_SUBCATEGORY_FETCH_FAILED',
    });
  }
};

// ========== POST /api/categories ==========
exports.createCategory = async (req, res) => {
  try {
    const { display_text, description } = req.body;

    if (!display_text || !display_text.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Category name (display_text) is required',
        code: 'DISPLAY_TEXT_REQUIRED',
      });
    }

    const existingCategory = await category.findOne({
      where: { display_text: display_text.trim(), parent_category_id: null },
    });

    if (existingCategory) {
      return res.status(409).json({
        success: false,
        message: 'A category with this name already exists',
        code: 'CATEGORY_EXISTS',
      });
    }

    const newCategory = await category.create({
      display_text: display_text.trim(),
      description: description?.trim() || null,
      parent_category_id: null,
    });

    return res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: newCategory,
    });
  } catch (error) {
    logger.error('Error creating category:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create category',
      code: 'CATEGORY_CREATE_FAILED',
    });
  }
};

// ========== POST /api/categories/subcategory ==========
exports.createSubCategory = async (req, res) => {
  try {
    const { display_text, description, parent_category_id } = req.body;
    const parentId = toId(parent_category_id);

    if (!display_text || !display_text.trim() || !parentId) {
      return res.status(400).json({
        success: false,
        message:
          'Subcategory name (display_text) and a valid parent_category_id are required',
        code: 'SUBCATEGORY_FIELDS_REQUIRED',
      });
    }

    const parentCategory = await category.findByPk(parentId, {
      attributes: ['category_id', 'display_text'],
    });
    if (!parentCategory) {
      return res.status(404).json({
        success: false,
        message: 'Parent category not found',
        code: 'PARENT_NOT_FOUND',
      });
    }

    const existingSubCategory = await category.findOne({
      where: { display_text: display_text.trim(), parent_category_id: parentId },
    });

    if (existingSubCategory) {
      return res.status(409).json({
        success: false,
        message:
          'A subcategory with this name already exists under the selected parent category',
        code: 'SUBCATEGORY_EXISTS',
      });
    }

    const newSubCategory = await category.create({
      display_text: display_text.trim(),
      description: description?.trim() || null,
      parent_category_id: parentId,
    });

    return res.status(201).json({
      success: true,
      message: 'Subcategory created successfully',
      data: newSubCategory,
    });
  } catch (error) {
    logger.error('Error creating subcategory:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create subcategory',
      code: 'SUBCATEGORY_CREATE_FAILED',
    });
  }
};

// ========== DELETE /api/categories/:id ==========
exports.deleteCategory = async (req, res) => {
  try {
    const id = toId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category id',
        code: 'INVALID_ID',
      });
    }

    const categoryToDelete = await category.findByPk(id);
    if (!categoryToDelete) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
        code: 'CATEGORY_NOT_FOUND',
      });
    }

    // Chặn xoá nếu còn subcategory
    const hasSubCategories = await category.findOne({
      where: { parent_category_id: id },
      attributes: ['category_id'],
    });
    if (hasSubCategories) {
      return res.status(400).json({
        success: false,
        message:
          'Cannot delete category with existing subcategories. Please delete all subcategories first.',
        code: 'HAS_CHILDREN',
      });
    }

    // Chặn xoá nếu còn products (nếu association có mặt)
    if (typeof categoryToDelete.getProducts === 'function') {
      const products = await categoryToDelete.getProducts({ attributes: ['product_id'], limit: 1 });
      if (products && products.length > 0) {
        return res.status(400).json({
          success: false,
          message:
            'Cannot delete category with existing products. Please reassign or delete the products first.',
          code: 'HAS_PRODUCTS',
        });
      }
    }

    await categoryToDelete.destroy();

    return res.status(200).json({ success: true, message: 'Category deleted successfully' });
  } catch (error) {
    logger.error('Error deleting category:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete category',
      code: 'CATEGORY_DELETE_FAILED',
    });
  }
};

// ========== DELETE /api/categories/subcategory/:id ==========
exports.deleteSubCategory = async (req, res) => {
  try {
    const id = toId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Invalid subcategory id',
        code: 'INVALID_ID',
      });
    }

    const subCategoryToDelete = await category.findByPk(id);
    if (!subCategoryToDelete) {
      return res.status(404).json({
        success: false,
        message: 'Subcategory not found',
        code: 'SUBCATEGORY_NOT_FOUND',
      });
    }

    if (!subCategoryToDelete.parent_category_id) {
      return res.status(400).json({
        success: false,
        message: 'Specified ID is for a parent category, not a subcategory',
        code: 'NOT_A_SUBCATEGORY',
      });
    }

    // Chặn xoá nếu còn products (nếu association có mặt)
    if (typeof subCategoryToDelete.getProducts === 'function') {
      const products = await subCategoryToDelete.getProducts({ attributes: ['product_id'], limit: 1 });
      if (products && products.length > 0) {
        return res.status(400).json({
          success: false,
          message:
            'Cannot delete subcategory with existing products. Please reassign or delete the products first.',
          code: 'HAS_PRODUCTS',
        });
      }
    }

    await subCategoryToDelete.destroy();

    return res.status(200).json({ success: true, message: 'Subcategory deleted successfully' });
  } catch (error) {
    logger.error('Error deleting subcategory:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete subcategory',
      code: 'SUBCATEGORY_DELETE_FAILED',
    });
  }
};
