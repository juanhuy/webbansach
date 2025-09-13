require('dotenv').config(); 
const { Sequelize } = require('sequelize');
const mongoose = require('mongoose');
const logger = require('../utils/logger');

// MySQL configuration
const mysqlConfig = {
    host: process.env.MYSQL_HOST,
    port: process.env.MYSQL_PORT,
    username: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
    dialect: 'mysql',
    logging: process.env.NODE_ENV === 'development' ? (msg) => logger.debug(msg) : false,
    pool: {
        max: 10,
        min: 0,
        acquire: 30000,
        idle: 10000
    },
    timezone: '+07:00',
    dialectOptions: {
        timezone: '+07:00',
        dateStrings: true,
        typeCast: true,
    },
};

// MongoDB configuration
// MongoDB configuration
const mongoConfig = {
    uri: process.env.MONGO_URI || 'mongodb+srv://huyjuan2004:19082004@cluster0.2crk4g8.mongodb.net/kol_stats?retryWrites=true&w=majority&appName=Cluster0',
    options: {
        useNewUrlParser: true,
        useUnifiedTopology: true
    }
};


module.exports = {
    mysqlConfig,
    mongoConfig
};