const redis = require('redis');

// 创建Redis客户端
const client = redis.createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379',
  socket: {
    connectTimeout: 1000 // 1秒连接超时
  }
});

// 连接Redis
client.connect().catch(console.error);

// 缓存操作函数
const cache = {
  // 设置缓存
  async set(key, value, expiration = 3600) {
    try {
      // 添加超时处理，避免Redis操作阻塞
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Redis operation timeout')), 1000);
      });
      await Promise.race([
        client.set(key, JSON.stringify(value), { EX: expiration }),
        timeoutPromise
      ]);
      return true;
    } catch (error) {
      console.error('Error setting cache:', error.message);
      return false;
    }
  },

  // 获取缓存
  async get(key) {
    try {
      // 添加超时处理，避免Redis操作阻塞
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Redis operation timeout')), 1000);
      });
      const value = await Promise.race([
        client.get(key),
        timeoutPromise
      ]);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error('Error getting cache:', error.message);
      return null;
    }
  },

  // 删除缓存
  async del(key) {
    try {
      // 添加超时处理，避免Redis操作阻塞
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Redis operation timeout')), 1000);
      });
      await Promise.race([
        client.del(key),
        timeoutPromise
      ]);
      return true;
    } catch (error) {
      console.error('Error deleting cache:', error.message);
      return false;
    }
  },

  // 清除所有缓存
  async clear() {
    try {
      // 添加超时处理，避免Redis操作阻塞
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Redis operation timeout')), 1000);
      });
      await Promise.race([
        client.flushAll(),
        timeoutPromise
      ]);
      return true;
    } catch (error) {
      console.error('Error clearing cache:', error.message);
      return false;
    }
  }
};

module.exports = cache;