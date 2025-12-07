const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

function authenticate(req,res,next){
  const h = req.headers.authorization || req.headers.Authorization || '';
  const token = h.split(' ')[1] || null;
  if(!token) return res.status(401).json({ error: 'NO_TOKEN' });
  try{
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload; next();
  }catch(e){ return res.status(401).json({ error: 'INVALID_TOKEN' }); }
}

module.exports = { authenticate };
const jwt = require('jsonwebtoken');
const { db } = require('../db');
const SECRET = process.env.JWT_SECRET || 'change_this_secret';

function signToken(user){
  const payload = { id: user.id, username: user.username, role: user.role };
  return jwt.sign(payload, SECRET, { expiresIn: '8h' });
}

function authenticateToken(req, res, next){
  const auth = req.headers.authorization;
  if(!auth || !auth.startsWith('Bearer ')) return res.status(401).json({error:'missing_token'});
  const token = auth.slice(7);
  try{
    const payload = jwt.verify(token, SECRET);
    req.user = payload;
    return next();
  }catch(e){
    return res.status(401).json({error:'invalid_token'});
  }
}

function requireRole(...roles){
  return function(req,res,next){
    if(!req.user) return res.status(401).json({error:'unauthenticated'});
    if(roles.includes(req.user.role)) return next();
    return res.status(403).json({error:'forbidden'});
  }
}

module.exports = { signToken, authenticateToken, requireRole };
