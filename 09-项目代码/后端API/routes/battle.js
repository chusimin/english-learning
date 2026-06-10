const express = require('express');
const { Op } = require('sequelize');
const Battle = require('../models/Battle');
const User = require('../models/User');

const router = express.Router();

// 创建对战
router.post('/', async (req, res) => {
  try {
    const { userId1, userId2 } = req.body;

    // 验证用户是否存在
    const user1 = await User.findByPk(userId1);
    const user2 = await User.findByPk(userId2);

    if (!user1 || !user2) {
      return res.status(404).json({ message: 'User not found' });
    }

    // 创建对战
    const battle = await Battle.create({
      userId1,
      userId2,
      status: 'active'
    });

    res.status(201).json(battle);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
});

// 获取对战列表
router.get('/', async (req, res) => {
  try {
    const battles = await Battle.findAll();
    res.status(200).json(battles);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
});

// 获取单个对战
router.get('/:id', async (req, res) => {
  try {
    const battle = await Battle.findByPk(req.params.id);
    if (!battle) {
      return res.status(404).json({ message: 'Battle not found' });
    }
    res.status(200).json(battle);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
});

// 更新对战结果
router.put('/:id', async (req, res) => {
  try {
    const battle = await Battle.findByPk(req.params.id);
    if (!battle) {
      return res.status(404).json({ message: 'Battle not found' });
    }

    const { score1, score2, winnerId } = req.body;
    await battle.update({
      score1,
      score2,
      winnerId,
      status: 'completed'
    });

    // 更新用户积分
    if (winnerId) {
      const winner = await User.findByPk(winnerId);
      if (winner) {
        await winner.update({ score: winner.score + 10 });
      }
    }

    res.status(200).json(battle);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
});

// 获取用户的对战记录
router.get('/user/:userId', async (req, res) => {
  try {
    const battles = await Battle.findAll({
      where: {
        [Op.or]: [
          { userId1: req.params.userId },
          { userId2: req.params.userId }
        ]
      }
    });
    res.status(200).json(battles);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
});

module.exports = router;