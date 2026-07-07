
const express = require('express');
const router = express.Router();
const upload = require('../middleware/uploadMiddleware');
const { processAudio } = require('../controllers/aiRelayController');

// مسار الـ POST لاستقبال الصوت وتطبيق المعالجة
router.post('/process', upload.single('audioFile'), processAudio);

module.exports = router;