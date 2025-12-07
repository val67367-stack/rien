const request = require('supertest');
const app = require('../server/server');

describe('Auth routes', ()=>{
  it('should register and login a user', async ()=>{
    const unique = 'u' + Date.now();
    const registerRes = await request(app).post('/api/auth/register').send({username: unique, password: 'pwd123', display_name: 'Test User'});
    expect(registerRes.statusCode).toBe(200);
    expect(registerRes.body.user).toBeDefined();
    const loginRes = await request(app).post('/api/auth/login').send({username: unique, password: 'pwd123'});
    expect(loginRes.statusCode).toBe(200);
    expect(loginRes.body.token).toBeDefined();
  });
});
