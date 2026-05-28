const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const { generateTokens } = require('../utils/jwt');
const prisma = new PrismaClient();

// 2. Регистрация
exports.register = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email и пароль обязательны' });

    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) return res.status(409).json({ error: 'Пользователь уже существует' });

    const hash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({ data: { email, password: hash } });
    const { accessToken, refreshToken } = generateTokens(user.id);

    await prisma.refreshToken.create({ data: { token: refreshToken, userId: user.id, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) } });
    res.status(201).json({ accessToken, refreshToken });
  } catch (e) {
    res.status(500).json({ error: 'Ошибка регистрации' });
  }
};

// 1. Авторизация
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Неверный email или пароль' });
    }

    const { accessToken, refreshToken } = generateTokens(user.id);
    await prisma.refreshToken.create({ data: { token: refreshToken, userId: user.id, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) } });
    res.json({ accessToken, refreshToken });
  } catch (e) {
    res.status(500).json({ error: 'Ошибка авторизации' });
  }
};