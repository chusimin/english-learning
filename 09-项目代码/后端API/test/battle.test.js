const request = require('supertest');
const app = require('../app');

describe('Battle API', () => {
  // 正常场景测试
  test('should create a new battle', async () => {
    // 先注册两个用户
    const randomEmail1 = `test${Date.now()}@example.com`;
    const randomUsername1 = `testuser${Date.now()}`;
    const randomEmail2 = `test${Date.now() + 1}@example.com`;
    const randomUsername2 = `testuser${Date.now() + 1}`;
    
    const registerRes1 = await request(app)
      .post('/api/auth/register')
      .send({
        username: randomUsername1,
        email: randomEmail1,
        password: 'password123'
      });
    const userId1 = registerRes1.body.user.id;

    const registerRes2 = await request(app)
      .post('/api/auth/register')
      .send({
        username: randomUsername2,
        email: randomEmail2,
        password: 'password123'
      });
    const userId2 = registerRes2.body.user.id;

    const res = await request(app)
      .post('/api/battle')
      .send({
        userId1: userId1,
        userId2: userId2
      });
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body).toHaveProperty('status', 'active');
  });

  test('should get battles by user', async () => {
    // 先注册两个用户
    const randomEmail1 = `test${Date.now()}@example.com`;
    const randomUsername1 = `testuser${Date.now()}`;
    const randomEmail2 = `test${Date.now() + 1}@example.com`;
    const randomUsername2 = `testuser${Date.now() + 1}`;
    
    const registerRes1 = await request(app)
      .post('/api/auth/register')
      .send({
        username: randomUsername1,
        email: randomEmail1,
        password: 'password123'
      });
    const userId1 = registerRes1.body.user.id;

    const registerRes2 = await request(app)
      .post('/api/auth/register')
      .send({
        username: randomUsername2,
        email: randomEmail2,
        password: 'password123'
      });
    const userId2 = registerRes2.body.user.id;

    // 创建一个对战
    await request(app)
      .post('/api/battle')
      .send({
        userId1: userId1,
        userId2: userId2
      });

    const res = await request(app)
      .get(`/api/battle/user/${userId1}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test('should update battle result', async () => {
    // 先注册两个用户
    const randomEmail1 = `test${Date.now()}@example.com`;
    const randomUsername1 = `testuser${Date.now()}`;
    const randomEmail2 = `test${Date.now() + 1}@example.com`;
    const randomUsername2 = `testuser${Date.now() + 1}`;
    
    const registerRes1 = await request(app)
      .post('/api/auth/register')
      .send({
        username: randomUsername1,
        email: randomEmail1,
        password: 'password123'
      });
    const userId1 = registerRes1.body.user.id;

    const registerRes2 = await request(app)
      .post('/api/auth/register')
      .send({
        username: randomUsername2,
        email: randomEmail2,
        password: 'password123'
      });
    const userId2 = registerRes2.body.user.id;

    // 创建一个对战
    const createRes = await request(app)
      .post('/api/battle')
      .send({
        userId1: userId1,
        userId2: userId2
      });
    const battleId = createRes.body.id;

    const res = await request(app)
      .put(`/api/battle/${battleId}`)
      .send({
        score1: 100,
        score2: 80,
        winnerId: userId1
      });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('id', battleId);
    expect(res.body).toHaveProperty('status', 'completed');
    expect(res.body).toHaveProperty('score1', 100);
    expect(res.body).toHaveProperty('score2', 80);
  });

  test('should get battle details', async () => {
    // 先注册两个用户
    const randomEmail1 = `test${Date.now()}@example.com`;
    const randomUsername1 = `testuser${Date.now()}`;
    const randomEmail2 = `test${Date.now() + 1}@example.com`;
    const randomUsername2 = `testuser${Date.now() + 1}`;
    
    const registerRes1 = await request(app)
      .post('/api/auth/register')
      .send({
        username: randomUsername1,
        email: randomEmail1,
        password: 'password123'
      });
    const userId1 = registerRes1.body.user.id;

    const registerRes2 = await request(app)
      .post('/api/auth/register')
      .send({
        username: randomUsername2,
        email: randomEmail2,
        password: 'password123'
      });
    const userId2 = registerRes2.body.user.id;

    // 创建一个对战
    const createRes = await request(app)
      .post('/api/battle')
      .send({
        userId1: userId1,
        userId2: userId2
      });
    const battleId = createRes.body.id;

    const res = await request(app)
      .get(`/api/battle/${battleId}`);
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('id', battleId);
  });

  // 边界情况和异常处理测试
  test('should not create a battle with non-existent users', async () => {
    const res = await request(app)
      .post('/api/battle')
      .send({
        userId1: 999999,
        userId2: 999998
      });
    expect(res.statusCode).toBe(404);
  });

  test('should not update non-existent battle', async () => {
    const res = await request(app)
      .put('/api/battle/999999')
      .send({
        score1: 100,
        score2: 80,
        winnerId: 1
      });
    expect(res.statusCode).toBe(404);
  });

  test('should not get non-existent battle', async () => {
    const res = await request(app)
      .get('/api/battle/999999');
    expect(res.statusCode).toBe(404);
  });

  test('should get all battles', async () => {
    const res = await request(app)
      .get('/api/battle');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});