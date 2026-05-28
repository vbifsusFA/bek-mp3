const { PrismaClient } = require('@prisma/client');
const { uploadToS3, deleteFromS3, getStreamUrl } = require('../utils/s3');
//const { fromBuffer } = require('music-metadata');
const prisma = new PrismaClient();

// 3 & 6. Добавление / Загрузка трека
exports.upload = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'Файл не прикреплён' });
    const { title, artist, album } = req.body;
    if (!title || !artist) return res.status(400).json({ error: 'Название и исполнитель обязательны' });

    // Извлекаем длительность из бинарника
    let duration = 0;
    try { const meta = await fromBuffer(req.file.buffer); duration = Math.round(meta.format.duration || 0); } catch {}

    const s3Key = await uploadToS3(req.file.buffer, req.file.originalname, req.file.mimetype);

    const track = await prisma.track.create({
      data: { title, artist, album: album || null, duration, fileSize: req.file.size, s3Key, userId: req.user.id }
    });
    res.status(201).json(track);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Ошибка загрузки' });
  }
};

// 4. Запрос на загрузку/стрим
exports.getStream = async (req, res) => {
  try {
    const track = await prisma.track.findUnique({ where: { id: req.params.id } });
    if (!track) return res.status(404).json({ error: 'Трек не найден' });

    const url = await getStreamUrl(track.s3Key);
    res.json({ streamUrl: url });
  } catch (e) {
    res.status(500).json({ error: 'Ошибка генерации ссылки' });
  }
};

// 5. Удаление трека
exports.deleteTrack = async (req, res) => {
  try {
    const track = await prisma.track.findUnique({ where: { id: req.params.id } });
    if (!track || track.userId !== req.user.id) return res.status(403).json({ error: 'Нет доступа' });

    await deleteFromS3(track.s3Key);
    await prisma.track.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (e) {
    res.status(500).json({ error: 'Ошибка удаления' });
  }
};