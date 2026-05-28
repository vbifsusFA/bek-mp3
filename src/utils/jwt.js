const jwt = require('jsonwebtoken');

exports.generateTokens = (userId) => {
  const access = jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '15m' });
  const refresh = jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
  return { accessToken: access, refreshToken: refresh };
};

exports.verifyAccess = (token) => jwt.verify(token, process.env.JWT_SECRET);
exports.verifyRefresh = (token) => jwt.verify(token, process.env.JWT_REFRESH_SECRET);