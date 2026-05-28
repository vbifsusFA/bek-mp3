const express = require('express');
const { upload, getStream, deleteTrack } = require('../controllers/track.controller');
const auth = require('../middleware/auth');
const uploadMiddleware = require('../middleware/upload');
const router = express.Router();

router.post('/', auth, uploadMiddleware.single('audio'), upload);
router.get('/:id/stream', auth, getStream);
router.delete('/:id', auth, deleteTrack);
module.exports = router;