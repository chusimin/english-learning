const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// 加载环境变量
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 路由
const authRoutes = require('./routes/auth');
const wordRoutes = require('./routes/words');
const battleRoutes = require('./routes/battle');
const scoreRoutes = require('./routes/score');
const userRoutes = require('./routes/users');

app.use('/api/auth', authRoutes);
app.use('/api/words', wordRoutes);
app.use('/api/battle', battleRoutes);
app.use('/api/score', scoreRoutes);
app.use('/api/users', userRoutes);

// 健康检查
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'API is running' });
});

if (require.main === module) {
  // 启动服务器
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

module.exports = app;