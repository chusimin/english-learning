const express = require('express');
const Word = require('../models/Word');
const cache = require('../config/redis');

const router = express.Router();

// 模拟模型功能
const modelService = {
  // 出题功能
  generateQuestions: async (category, difficulty, count = 5) => {
    try {
      let words = await Word.findAll({ 
        where: { category },
        limit: count * 3 // 获取更多单词以确保有足够的选项
      });
      
      // 随机选择单词
      words = words.sort(() => Math.random() - 0.5).slice(0, count);
      
      // 如果单词数量不足，生成模拟数据
      while (words.length < count) {
        const mockWord = {
          id: Math.floor(Math.random() * 1000000),
          word: `mockword${Date.now()}_${words.length}`,
          meaning: `模拟单词含义${words.length}`
        };
        words.push(mockWord);
      }
      
      return words.map(word => ({
        id: word.id,
        word: word.word,
        question: `What does "${word.word}" mean?`,
        options: [
          word.meaning,
          `选项2-${Math.random().toString(36).substr(2, 5)}`,
          `选项3-${Math.random().toString(36).substr(2, 5)}`,
          `选项4-${Math.random().toString(36).substr(2, 5)}`
        ].sort(() => Math.random() - 0.5),
        correctAnswer: word.meaning
      }));
    } catch (error) {
      throw new Error('Failed to generate questions');
    }
  },
  
  // 判分功能
  evaluateAnswer: (questionId, userAnswer, correctAnswer) => {
    try {
      const isCorrect = userAnswer === correctAnswer;
      return {
        isCorrect,
        score: isCorrect ? 10 : 0,
        feedback: isCorrect ? 'Correct! Well done!' : `Incorrect. The correct answer is: ${correctAnswer}`
      };
    } catch (error) {
      throw new Error('Failed to evaluate answer');
    }
  },
  
  // 纠正发音功能
  correctPronunciation: (word, userPronunciation) => {
    try {
      // 模拟发音纠正
      return {
        word,
        correctPronunciation: `/correct-pronunciation/${word}/`,
        feedback: `Your pronunciation of "${word}" is ${Math.random() > 0.3 ? 'good' : 'needs improvement'}.`,
        confidence: Math.floor(Math.random() * 51) + 50 // 50-100%
      };
    } catch (error) {
      throw new Error('Failed to correct pronunciation');
    }
  }
};

// 获取所有单词（支持分页和排序）
router.get('/', async (req, res) => {
  try {
    let words;
    const { page = 1, limit = 10, sortBy = 'id', sortOrder = 'asc' } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    
    // 构建缓存键
    const cacheKey = `words:all:page:${page}:limit:${limit}:sort:${sortBy}:${sortOrder}`;
    
    // 尝试从缓存获取
    try {
      const cachedWords = await cache.get(cacheKey);
      if (cachedWords) {
        return res.status(200).json(cachedWords);
      }
    } catch (cacheError) {
      // 缓存失败，继续从数据库获取
      console.log('Cache error:', cacheError.message);
    }

    // 从数据库获取（支持分页和排序）
    words = await Word.findAll({
      limit: parseInt(limit),
      offset: offset,
      order: [[sortBy, sortOrder.toUpperCase()]]
    });
    
    // 获取总记录数
    const total = await Word.count();
    const totalPages = Math.ceil(total / parseInt(limit));
    
    const result = {
      data: words,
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
    console.error('Get words error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// 获取单个单词
router.get('/:id', async (req, res) => {
  try {
    const wordId = req.params.id;
    const parsedId = parseInt(wordId);
    
    // 确保ID是有效的数字
    if (isNaN(parsedId)) {
      return res.status(400).json({ message: 'Invalid word ID' });
    }
    
    let word;
    
    // 尝试从缓存获取
    try {
      const cachedWord = await cache.get(`words:${parsedId}`);
      if (cachedWord) {
        return res.status(200).json(cachedWord);
      }
    } catch (cacheError) {
      // 缓存失败，继续从数据库获取
      console.log('Cache error:', cacheError.message);
    }

    // 从数据库获取
    word = await Word.findByPk(parsedId);
    if (!word) {
      return res.status(404).json({ message: 'Word not found' });
    }
    
    // 尝试存入缓存，有效期1小时
    try {
      await cache.set(`words:${wordId}`, word, 3600);
    } catch (cacheError) {
      // 缓存失败，不影响正常流程
      console.log('Cache set error:', cacheError.message);
    }
    
    res.status(200).json(word);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
});

// 创建单词
router.post('/', async (req, res) => {
  try {
    const { word, meaning, pronunciation, example, category } = req.body;
    
    // 输入验证
    if (!word || !meaning || !category) {
      return res.status(400).json({ message: 'Word, meaning and category are required' });
    }
    
    const newWord = await Word.create({
      word,
      meaning,
      pronunciation,
      example,
      category
    });
    
    // 尝试清除缓存
    try {
      await cache.del('words:all');
    } catch (cacheError) {
      // 缓存失败，不影响正常流程
      console.log('Cache del error:', cacheError.message);
    }
    
    res.status(201).json(newWord);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
});

// 更新单词
router.put('/:id', async (req, res) => {
  try {
    const wordId = req.params.id;
    const parsedId = parseInt(wordId);
    
    // 确保ID是有效的数字
    if (isNaN(parsedId)) {
      return res.status(400).json({ message: 'Invalid word ID' });
    }
    
    const word = await Word.findByPk(parsedId);
    if (!word) {
      return res.status(404).json({ message: 'Word not found' });
    }

    const { word: wordValue, meaning, pronunciation, example, category } = req.body;
    await word.update({
      word: wordValue,
      meaning,
      pronunciation,
      example,
      category
    });

    // 尝试清除缓存
    try {
      await cache.del(`words:${parsedId}`);
      await cache.del('words:all');
      // 清除所有分页缓存
      await cache.del('words:all:page:*');
    } catch (cacheError) {
      // 缓存失败，不影响正常流程
      console.log('Cache del error:', cacheError.message);
    }
    
    res.status(200).json(word);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
});

// 删除单词
router.delete('/:id', async (req, res) => {
  try {
    const wordId = req.params.id;
    
    // 确保ID是有效的数字
    const parsedId = parseInt(wordId);
    if (isNaN(parsedId)) {
      return res.status(400).json({ message: 'Invalid word ID' });
    }
    
    const word = await Word.findByPk(parsedId);
    if (!word) {
      return res.status(404).json({ message: 'Word not found' });
    }

    await word.destroy();
    
    // 尝试清除缓存
    try {
      await cache.del(`words:${wordId}`);
      await cache.del('words:all');
      // 清除所有分页缓存
      await cache.del('words:all:page:*');
    } catch (cacheError) {
      // 缓存失败，不影响正常流程
      console.log('Cache del error:', cacheError.message);
    }
    
    res.status(200).json({ message: 'Word deleted successfully' });
  } catch (error) {
    console.error('Delete word error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// 按分类获取单词
router.get('/category/:category', async (req, res) => {
  try {
    const category = req.params.category;
    let words;
    
    // 尝试从缓存获取
    try {
      const cachedWords = await cache.get(`words:category:${category}`);
      if (cachedWords) {
        return res.status(200).json(cachedWords);
      }
    } catch (cacheError) {
      // 缓存失败，继续从数据库获取
      console.log('Cache error:', cacheError.message);
    }

    // 从数据库获取
    words = await Word.findAll({ where: { category } });
    
    // 尝试存入缓存，有效期1小时
    try {
      await cache.set(`words:category:${category}`, words, 3600);
    } catch (cacheError) {
      // 缓存失败，不影响正常流程
      console.log('Cache set error:', cacheError.message);
    }
    
    res.status(200).json(words);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
});

// 模型相关API端点

// 出题功能
router.post('/generate-questions', async (req, res) => {
  try {
    const { category, difficulty, count } = req.body;
    
    if (!category) {
      return res.status(400).json({ message: 'Category is required' });
    }
    
    const questions = await modelService.generateQuestions(category, difficulty, count);
    res.status(200).json({ questions });
  } catch (error) {
    res.status(500).json({ message: 'Failed to generate questions', error: error.message });
  }
});

// 判分功能
router.post('/evaluate', async (req, res) => {
  try {
    const { questionId, userAnswer, correctAnswer } = req.body;
    
    if (!questionId || !userAnswer || !correctAnswer) {
      return res.status(400).json({ message: 'Missing required parameters' });
    }
    
    const result = modelService.evaluateAnswer(questionId, userAnswer, correctAnswer);
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ message: 'Failed to evaluate answer', error: error.message });
  }
});

// 纠正发音功能
router.post('/correct-pronunciation', async (req, res) => {
  try {
    const { word, userPronunciation } = req.body;
    
    if (!word) {
      return res.status(400).json({ message: 'Word is required' });
    }
    
    const result = modelService.correctPronunciation(word, userPronunciation);
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ message: 'Failed to correct pronunciation', error: error.message });
  }
});

module.exports = router;