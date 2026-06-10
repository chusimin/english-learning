const request = require('supertest');
const app = require('../app');

describe('Score API', () => {
  // 正常场景测试
  test('should record a new score', async () => {
    // 先注册用户
    const randomEmail = `test${Date.now()}@example.com`;
    const randomUsername = `testuser${Date.now()}`;
    
    const registerRes = await request(app)
      .post('/api/auth/register')
      .send({
        username: randomUsername,
        email: randomEmail,
        password: 'password123'
      });
    const userId = registerRes.body.user.id;

    const res = await request(app)
      .post('/api/score')
      .send({
        userId: userId,
        points: 100,
        type: 'battle'
      });
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body).toHaveProperty('points', 100);
    expect(res.body).toHaveProperty('type', 'battle');
  });

  test('should get user score history', async () => {
    // 先注册用户
    const randomEmail = `test${Date.now()}@example.com`;
    const randomUsername = `testuser${Date.now()}`;
    
    const registerRes = await request(app)
      .post('/api/auth/register')
      .send({
        username: randomUsername,
        email: randomEmail,
        password: 'password123'
      });
    const userId = registerRes.body.user.id;

    // 记录一个分数
    await request(app)
      .post('/api/score')
      .send({
        userId: userId,
        points: 100,
        type: 'battle'
      });

    const res = await request(app)
      .get(`/api/score/user/${userId}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test('should get user total score', async () => {
    // 先注册用户
    const randomEmail = `test${Date.now()}@example.com`;
    const randomUsername = `testuser${Date.now()}`;
    
    const registerRes = await request(app)
      .post('/api/auth/register')
      .send({
        username: randomUsername,
        email: randomEmail,
        password: 'password123'
      });
    const userId = registerRes.body.user.id;

    // 记录一个分数
    await request(app)
      .post('/api/score')
      .send({
        userId: userId,
        points: 100,
        type: 'battle'
      });

    const res = await request(app)
      .get(`/api/score/user/${userId}/total`);
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('totalScore');
    expect(typeof res.body.totalScore).toBe('number');
  });

  // 边界情况和异常处理测试
  test('should not record score with non-existent user', async () => {
    const res = await request(app)
      .post('/api/score')
      .send({
        userId: 999999,
        points: 100,
        type: 'battle'
      });
    expect(res.statusCode).toBe(404);
  });

  test('should not get score history for non-existent user', async () => {
    const res = await request(app)
      .get('/api/score/user/999999');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(0);
  });

  test('should not get total score for non-existent user', async () => {
    const res = await request(app)
      .get('/api/score/user/999999/total');
    expect(res.statusCode).toBe(404);
  });

  test('should record score with different types', async () => {
    // 先注册用户
    const randomEmail = `test${Date.now()}@example.com`;
    const randomUsername = `testuser${Date.now()}`;
    
    const registerRes = await request(app)
      .post('/api/auth/register')
      .send({
        username: randomUsername,
        email: randomEmail,
        password: 'password123'
      });
    const userId = registerRes.body.user.id;

    // 记录不同类型的分数
    const types = ['battle', 'learning', 'reward'];
    for (const type of types) {
      const res = await request(app)
        .post('/api/score')
        .send({
          userId: userId,
          points: 50,
          type: type
        });
      console.log(`Recording score for type ${type}:`, res.statusCode, res.body);
      expect(res.statusCode).toBe(201);
      expect(res.body).toHaveProperty('type', type);
    }
  });
});