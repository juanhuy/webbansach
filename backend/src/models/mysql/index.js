// src/models/mysql/index.js
'use strict';

const { Sequelize } = require('sequelize');
const logger = require('../../utils/logger');
const { mysqlConfig } = require('../../config/database');
const initModels = require('./init-models'); // file sinh model

// Create Sequelize instance
const sequelize = new Sequelize(
  mysqlConfig.database,
  mysqlConfig.username,
  mysqlConfig.password,
  {
    host: mysqlConfig.host,
    port: mysqlConfig.port,
    dialect: mysqlConfig.dialect,
    logging: mysqlConfig.logging,
    pool: mysqlConfig.pool,
    timezone: mysqlConfig.timezone,
  }
);

// Initialize models
const models = initModels(sequelize);

// -------------------- Associations (QUAN TRỌNG) --------------------
const { users, roles, user_role } = models;

// users <-> user_role
if (!users.associations.user_roles) {
  users.hasMany(user_role, { as: 'user_roles', foreignKey: 'user_id' });
}
if (!user_role.associations.user) {
  user_role.belongsTo(users, { as: 'user', foreignKey: 'user_id' });
}

// user_role <-> roles
if (!user_role.associations.role) {
  user_role.belongsTo(roles, {
    as: 'role',
    foreignKey: 'role_id',
    targetKey: 'role_id', // nếu PK của roles là role_id
  });
}
if (!roles.associations.user_roles) {
  roles.hasMany(user_role, {
    as: 'user_roles',
    foreignKey: 'role_id',
    sourceKey: 'role_id',
  });
}

// (Tùy chọn) Nếu muốn cũng có belongsToMany song song:
// users.belongsToMany(roles, { through: user_role, as: 'roles', foreignKey: 'user_id', otherKey: 'role_id' });
// roles.belongsToMany(users, { through: user_role, as: 'users', foreignKey: 'role_id', otherKey: 'user_id' });
// -------------------------------------------------------------------

const testConnection = async () => {
  try {
    await sequelize.authenticate();
    logger.info('MySQL connection established successfully.');
    return true;
  } catch (error) {
    logger.error('Unable to connect to MySQL database:', error);
    throw error;
  }
};

module.exports = { ...models, sequelize, Sequelize, testConnection };
