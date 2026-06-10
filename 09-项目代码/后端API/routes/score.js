const express = require('express');
const Score = require('../models/Score');
const User = require('../models/User');

const router = express.Router();

// 记录积分
router.post('/', async (req, res) => {
  try {
    const { userId, points, type } = req.body;

    // 验证用户是否存在
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // 创建积分记录
    const score = await Score.create({
      userId,
      points,
      type
    });

    // 更新用户总积分
    await user.update({ score: user.score + points });

    res.status(201).json(score);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
});

// 获取用户积分记录
router.get('/user/:userId', async (req, res) => {
  try {
    const scores = await Score.findAll({ where: { userId: req.params.userId } });
    res.status(200).json(scores);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
});

// 获取用户总积分
router.get('/user/:userId/total', async (req, res) => {
  try {
    const user = await User.findByPk(req.params.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.status(200).json({ totalScore: user.score });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
});

module.exports = router;