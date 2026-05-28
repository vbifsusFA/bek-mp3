const swaggerAutogen = require('swagger-autogen')();
const swaggerUi = require('swagger-ui-express');
const fs = require('fs');
const path = require('path');

module.exports = (app) => {
  const outputFile = path.join(__dirname, '../swagger-output.json');
  
  // 🔥 Сканируем ТОЛЬКО app.js — там роуты монтируются с префиксом /api
  const endpointsFiles = ['./src/app.js'];

  const doc = {
    info: { title: 'MP3 API', version: '1.0.0' },
    servers: [{ url: 'http://localhost:3000' }],
  };

  swaggerAutogen(outputFile, endpointsFiles, doc).then(() => {
    const swaggerDoc = JSON.parse(fs.readFileSync(outputFile, 'utf8'));
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc));
    console.log('✅ Swagger UI: http://localhost:3000/api-docs');
  });
};