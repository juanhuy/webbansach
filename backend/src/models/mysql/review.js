// models/review.js
const Sequelize = require('sequelize');

module.exports = function (sequelize, DataTypes) {
  return sequelize.define('review', {
    review_id: {
      autoIncrement: true,
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: { model: 'users', key: 'user_id' },
    },
    product_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: { model: 'product', key: 'product_id' },
    },
    order_item_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      references: { model: 'order_item', key: 'order_item_id' },
    },
    inventory_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
    },

    // chỉ giữ MỘT content đúng schema (VARCHAR 255)
    content: { type: DataTypes.STRING(255), allowNull: true, defaultValue: '' },

    status: {
      type: DataTypes.ENUM('pending', 'approved', 'rejected'),
      allowNull: true,
      defaultValue: 'pending',
    },

    // code dùng 'rate' nhưng DB là 'rating'
    rate: {
      type: DataTypes.TINYINT.UNSIGNED,
      allowNull: false,
      defaultValue: 5,
      validate: { min: 1, max: 5 },
      field: 'rating', // 🔑 map xuống cột 'rating'
    },

    rejection_reason: { type: DataTypes.STRING(255), allowNull: true },

    creation_at: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: Sequelize.Sequelize.literal('CURRENT_TIMESTAMP'),
    },
    modified_at: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: Sequelize.Sequelize.literal('CURRENT_TIMESTAMP'),
    },
  }, {
    sequelize,
    tableName: 'review',
    hasTrigger: true,
    timestamps: false, // DB tự cập nhật creation_at/modified_at
    indexes: [
      { name: 'PRIMARY', unique: true, using: 'BTREE', fields: [{ name: 'review_id' }] },
      { name: 'user_id', using: 'BTREE', fields: [{ name: 'user_id' }] },
      { name: 'product_id', using: 'BTREE', fields: [{ name: 'product_id' }] },
      // (tuỳ) thêm index nếu cần:
      // { name: 'order_item_id', using: 'BTREE', fields: [{ name: 'order_item_id' }] },
    ],
  });
};
