require('dotenv').config();
const app = require('./app');
require('./swagger')(app); // ← добавь эту строку
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const PORT = process.env.PORT || 3000;

prisma.$connect()
  .then(() => {
    console.log('✅ PostgreSQL подключён');
    app.listen(PORT, () => console.log(`🚀 Сервер: http://localhost:${PORT}`));
  })
  .catch(err => {
    console.error('❌ Ошибка БД:', err);
    process.exit(1);
  });