const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const cache = require('../config/redis');

const router = express.Router();

// 获取所有用户（支持分页）
router.get('/', async (req, res) => {
  try {
    let users;
    const { page = 1, limit = 10 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    
    // 构建缓存键
    const cacheKey = `users:all:page:${page}:limit:${limit}`;
    
    // 尝试从缓存获取
    try {
      const cachedUsers = await cache.get(cacheKey);
      if (cachedUsers) {
        return res.status(200).json(cachedUsers);
      }
    } catch (cacheError) {
      // 缓存失败，继续从数据库获取
      console.log('Cache error:', cacheError.message);
    }

    // 从数据库获取（支持分页）
    users = await User.findAll({
      limit: parseInt(limit),
      offset: offset,
      attributes: ['id', 'username', 'email', 'score', 'createdAt', 'updatedAt']
    });
    
    // 获取总记录数
    const total = await User.count();
    const totalPages = Math.ceil(total / parseInt(limit));
    
    const result = {
      data: users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages
      }
    };
    
    // 尝试存入缓存，有效期1小时
    try {
      await cache.set(cacheKey, result, 3600);
    } catch (cacheError) {
      // 缓存失败，不影响正常流程
      console.log('Cache set error:', cacheError.message);
    }
    
    res.status(200).json(result);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// 获取单个用户
router.get('/:id', async (req, res) => {
  try {
    const userId = req.params.id;
    const parsedId = parseInt(userId);
    
    // 确保ID是有效的数字
    if (isNaN(parsedId)) {
      return res.status(400).json({ message: 'Invalid user ID' });
    }
    
    let user;
    
    // 尝试从缓存获取
    try {
      const cachedUser = await cache.get(`users:${parsedId}`);
      if (cachedUser) {
        return res.status(200).json(cachedUser);
      }
    } catch (cacheError) {
      // 缓存失败，继续从数据库获取
      console.log('Cache error:', cacheError.message);
    }

    // 从数据库获取
    user = await User.findByPk(parsedId, {
      attributes: ['id', 'username', 'email', 'score', 'createdAt', 'updatedAt']
    });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // 尝试存入缓存，有效期1小时
    try {
      await cache.set(`users:${userId}`, user, 3600);
    } catch (cacheError) {
      // 缓存失败，不影响正常流程
      console.log('Cache set error:', cacheError.message);
    }
    
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
});

// 创建用户
router.post('/', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    
    // 输入验证
    if (!username || !email || !password) {
      return res.status(400).json({ message: 'Username, email, and password are required' });
    }
    
    // 邮箱格式验证
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }
    
    // 密码强度验证
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      return res.status(400).json({ message: 'Password must be at least 8 characters and contain both letters and numbers' });
    }

    // 检查用户是否已存在（邮箱或用户名）
    const existingUserByEmail = await User.findOne({ where: { email } });
    const existingUserByUsername = await User.findOne({ where: { username } });
    
    if (existingUserByEmail) {
      return res.status(400).json({ message: 'Email already exists' });
    }
    
    if (existingUserByUsername) {
      return res.status(400).json({ message: 'Username already exists' });
    }

    // 哈希密码
    const hashedPassword = await bcrypt.hash(password, 10);

    // 创建新用户
    const user = await User.create({
      username,
      email,
      password: hashedPassword
    });
    
    // 尝试清除缓存
    try {
      await cache.del('users:all');
    } catch (cacheError) {
      // 缓存失败，不影响正常流程
      console.log('Cache del error:', cacheError.message);
    }
    
    res.status(201).json({
      id: user.id,
      username: user.username,
      email: user.email,
      score: user.score
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
});

// 更新用户
router.put('/:id', async (req, res) => {
  try {
    const userId = req.params.id;
    const parsedId = parseInt(userId);
    
    // 确保ID是有效的数字
    if (isNaN(parsedId)) {
      return res.status(400).json({ message: 'Invalid user ID' });
    }
    
    const user = await User.findByPk(parsedId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const { username, email, password } = req.body;
    
    // 检查用户名是否已存在（如果更新了用户名）
    if (username && username !== user.username) {
      const existingUserByUsername = await User.findOne({ where: { username } });
      if (existingUserByUsername) {
        return res.status(400).json({ message: 'Username already exists' });
      }
    }
    
    // 检查邮箱是否已存在（如果更新了邮箱）
    if (email && email !== user.email) {
      const existingUserByEmail = await User.findOne({ where: { email } });
      if (existingUserByEmail) {
        return res.status(400).json({ message: 'Email already exists' });
      }
    }

    // 准备更新数据
    const updateData = {};
    if (username) updateData.username = username;
    if (email) updateData.email = email;
    if (password) {
      // 密码强度验证
      if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
        return res.status(400).json({ message: 'Password must be at least 8 characters and contain both letters and numbers' });
      }
      updateData.password = await bcrypt.hash(password, 10);
    }

    await user.update(updateData);

    // 尝试清除缓存
    try {
      await cache.del(`users:${parsedId}`);
      await cache.del('users:all');
      // 清除所有分页缓存
      await cache.del('users:all:page:*');
    } catch (cacheError) {
      // 缓存失败，不影响正常流程
      console.log('Cache del error:', cacheError.message);
    }
    
    res.status(200).json({
      id: user.id,
      username: user.username,
      email: user.email,
      score: user.score
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
});

// 删除用户
router.delete('/:id', async (req, res) => {
  try {
    const userId = req.params.id;
    
    // 确保ID是有效的数字
    const parsedId = parseInt(userId);
    if (isNaN(parsedId)) {
      return res.status(400).json({ message: 'Invalid user ID' });
    }
    
    const user = await User.findByPk(parsedId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await user.destroy();
    
    // 尝试清除缓存
    try {
      await cache.del(`users:${userId}`);
      await cache.del('users:all');
      // 清除所有分页缓存
      await cache.del('users:all:page:*');
    } catch (cacheError) {
      // 缓存失败，不影响正常流程
      console.log('Cache del error:', cacheError.message);
    }
    
    res.status(200).json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;