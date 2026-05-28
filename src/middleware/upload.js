const multer = require('multer');
const path = require('path');

module.exports = multer({
  storage: multer.memoryStorage(),
  fileFilter: (req, file, cb) => {
    const allowed = ['audio/mpeg', 'audio/mp3', 'audio/x-m4a'];
    if (allowed.includes(file.mimetype) || path.extname(file.originalname).toLowerCase() === '.mp3') {
      cb(null, true);
    } else {
      cb(new Error('Разрешены только аудиофайлы (mp3/m4a)'), false);
    }
  },
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB
});