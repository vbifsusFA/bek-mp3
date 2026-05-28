FROM node:18-alpine

WORKDIR /app

# Копируем манифесты зависимостей
COPY package*.json ./

RUN npm install
# Устанавливаем все зависимости (prisma нужна для генерации клиента)
RUN npm i

# Копируем исходный код
COPY . .

# Генерируем Prisma Client под окружение контейнера
RUN npx prisma generate

# Переменные окружения для продакшена
ENV NODE_ENV=production \
    PORT=3000

# Порт приложения
EXPOSE 3000

# Запуск: применяем миграции и стартуем сервер
CMD ["sh", "-c", "npx prisma migrate deploy && node server.js"]