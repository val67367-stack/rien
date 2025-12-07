const request = require('supertest');
const app = require('../server/server');

describe('Users and Devoirs', ()=>{
  let teacherToken, studentToken, devoirId;
  it('create teacher and student, login both', async ()=>{
    const t = 'teacher' + Date.now();
    await request(app).post('/api/auth/register').send({username:t,password:'tpass',role:'teacher'}).expect(200);
    const s = 'student' + Date.now();
    await request(app).post('/api/auth/register').send({username:s,password:'spass',role:'student'}).expect(200);
    const lt = await request(app).post('/api/auth/login').send({username:t,password:'tpass'}).expect(200);
    teacherToken = lt.body.token;
    const ls = await request(app).post('/api/auth/login').send({username:s,password:'spass'}).expect(200);
    studentToken = ls.body.token;
  });

  it('teacher creates a devoir and student can list it', async ()=>{
    const create = await request(app).post('/api/devoirs').set('Authorization','Bearer '+teacherToken).send({title:'Devoir Test',description:'Desc',due_date:'2026-01-01'}).expect(200);
    devoirId = create.body.id;
    const list = await request(app).get('/api/devoirs').set('Authorization','Bearer '+studentToken).expect(200);
    expect(Array.isArray(list.body)).toBe(true);
    expect(list.body.find(d=>d.id===devoirId)).toBeDefined();
  });

  it('student uploads a rendu for devoir', async ()=>{
    const res = await request(app).post('/api/devoirs/' + devoirId + '/rendu')
      .set('Authorization','Bearer '+studentToken)
      .attach('file', Buffer.from('hello file'), 'hello.txt')
      .expect(200);
    expect(res.body.filename).toBe('hello.txt');
  });
});
