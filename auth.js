const jwt = require('jsonwebtoken');

const SECRET_KEY = 'bu-cok-gizli-bir-anahtar-degistir';

function verifyToken(req, res, next) {
  const authHeader = req.headers['authorization'];

  if (!authHeader) {
    return res.status(401).json({ error: 'Token gerekli' });
  }

  const token = authHeader.split(' ')[1];

  jwt.verify(token, SECRET_KEY, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: 'Token geçersiz' });
    }

    req.userId = decoded.userId;
    next();
  });
}

module.exports = verifyToken;