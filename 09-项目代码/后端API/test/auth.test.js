const request = require('supertest');
const app = require('../app');

describe('Auth API', () => {
  // 正常场景测试
  test('should register a new user', async () => {
    // 使用随机邮箱和用户名，确保用户不存在
    const randomEmail = `test${Date.now()}@example.com`;
    const randomUsername = `testuser${Date.now()}`;
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        username: randomUsername,
        email: randomEmail,
        password: 'password123'
      });
    expect(res.statusCode).toBe(201);
    expect(res.body.message).toBe('User registered successfully');
    expect(res.body.user).toHaveProperty('id');
    expect(res.body.user.username).toBe(randomUsername);
    expect(res.body.user.email).toBe(randomEmail);
  });

  test('should login a user', async () => {
    // 先注册一个新用户
    const randomEmail = `test${Date.now()}@example.com`;
    const randomUsername = `testuser${Date.now()}`;
    await request(app)
      .post('/api/auth/register')
      .send({
        username: randomUsername,
        email: randomEmail,
        password: 'password123'
      });

    // 使用新注册的用户登录
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: randomEmail,
        password: 'password123'
      });
    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe('Login successful');
    expect(res.body).toHaveProperty('token');
    expect(res.body.user).toHaveProperty('id');
  });

  test('should get current user', async () => {
    // 先注册一个新用户
    const randomEmail = `test${Date.now()}@example.com`;
    const randomUsername = `testuser${Date.now()}`;
    await request(app)
      .post('/api/auth/register')
      .send({
        username: randomUsername,
        email: randomEmail,
        password: 'password123'
      });

    // 登录获取token
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: randomEmail,
        password: 'password123'
      });
    const token = loginRes.body.token;

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.user).toHaveProperty('id');
    expect(res.body.user.username).toBe(randomUsername);
  });

  // 边界情况和异常处理测试
  test('should not register with empty fields', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        username: '',
        email: '',
        password: ''
      });
    expect(res.statusCode).toBe(400);
  });

  test('should not register with invalid email', async () => {
    const randomUsername = `testuser${Date.now()}`;
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        username: randomUsername,
        email: 'invalid-email',
        password: 'password123'
      });
    expect(res.statusCode).toBe(400);
  });

  test('should not register with weak password', async () => {
    const randomEmail = `test${Date.now()}@example.com`;
    const randomUsername = `testuser${Date.now()}`;
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        username: randomUsername,
        email: randomEmail,
        password: '123'
      });
    expect(res.statusCode).toBe(400);
  });

  test('should not login with wrong password', async () => {
    // 先注册一个新用户
    const randomEmail = `test${Date.now()}@example.com`;
    const randomUsername = `testuser${Date.now()}`;
    await request(app)
      .post('/api/auth/register')
      .send({
        username: randomUsername,
        email: randomEmail,
        password: 'password123'
      });

    // 使用错误密码登录
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: randomEmail,
        password: 'wrongpassword'
      });
    expect(res.statusCode).toBe(401);
  });

  test('should not login with non-existent user', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: `nonexistent${Date.now()}@example.com`,
        password: 'password123'
      });
    expect(res.statusCode).toBe(401);
  });

  test('should not get current user without token', async () => {
    const res = await request(app)
      .get('/api/auth/me');
    expect(res.statusCode).toBe(401);
  });

  test('should not get current user with invalid token', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalidtoken');
    expect(res.statusCode).toBe(401);
  });
});