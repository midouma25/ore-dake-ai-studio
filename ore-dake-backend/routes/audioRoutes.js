const express = require('express');
const router = express.Router();
// استدعاء الميدل وير الخاص برفع الملفات (Multer)
const upload = require('../middleware/uploadMiddleware'); // تأكد من المسار الصحيح

// استدعاء الدوال الثلاث من الكنترولر
const { processAudio, getJobStatus, processPreview } = require('../controllers/aiRelayController');

// 1. مسار المعالجة النهائية (موجود لديك سابقاً)
router.post('/process', upload.single('audioFile'), processAudio);

// 2. مسار فحص حالة المهام (يجب إضافته 🟢)
router.get('/status/:jobId', getJobStatus);

// 3. مسار المعاينة الفورية (يجب إضافته 🟢)
router.post('/preview', upload.single('audioFile'), processPreview);

module.exports = router;