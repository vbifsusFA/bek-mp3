const { verifyAccess } = require('../utils/jwt');

module.exports = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return res.status(401).json({ error: 'Требуется токен' });

  try {
    req.user = verifyAccess(header.split(' ')[1]);
    next();
  } catch {
    res.status(403).json({ error: 'Невалидный или истекший токен' });
  }
};