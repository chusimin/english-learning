const { Sequelize } = require('sequelize');
const dotenv = require('dotenv');

dotenv.config();

// 数据库配置
const sequelize = new Sequelize({
  dialect: process.env.DB_TYPE || 'sqlite',
  storage: process.env.DB_TYPE === 'sqlite' ? './database.sqlite' : undefined,
  host: process.env.DB_HOST,
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  logging: process.env.NODE_ENV === 'development' ? console.log : false
});

// 测试数据库连接
async function testConnection() {
  try {
    await sequelize.authenticate();
    console.log('Database connection has been established successfully.');
  } catch (error) {
    console.error('Unable to connect to the database:', error);
  }
}

testConnection();

module.exports = sequelize;