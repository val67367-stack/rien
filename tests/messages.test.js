const request = require('supertest');
const app = require('../server/server');

describe('Messaging', ()=>{
  let aliceToken, bobId;
  it('create two users and send a message with attachment', async ()=>{
    const a = 'alice' + Date.now();
    const b = 'bob' + Date.now();
    await request(app).post('/api/auth/register').send({username:a,password:'apass'}).expect(200);
    await request(app).post('/api/auth/register').send({username:b,password:'bpass'}).expect(200);
    const la = await request(app).post('/api/auth/login').send({username:a,password:'apass'}).expect(200);
    aliceToken = la.body.token;
    // get bob id via admin listing: register returns user but we didn't capture bob id; instead contact users/me? login bob to get id
    const lb = await request(app).post('/api/auth/login').send({username:b,password:'bpass'}).expect(200);
    bobId = lb.body.user.id;

    const res = await request(app)
      .post('/api/messages')
      .set('Authorization','Bearer '+aliceToken)
      .field('to_id', String(bobId))
      .field('subject','Hello')
      .field('body','This is a test')
      .attach('attachments', Buffer.from('filecontent'), 'note.txt')
      .expect(200);
    expect(res.body.id).toBeDefined();
  });
});
