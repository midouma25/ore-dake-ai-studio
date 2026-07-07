const multer = require('multer');
const path = require('path');

// إعدادات التخزين المؤقت
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/'); // تخزين الملفات في هذا المجلد
  },
  filename: (req, file, cb) => {
    // إنشاء اسم فريد للملف لتجنب التداخل بين المستخدمين
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// فلترة الملفات (قبول الصوتيات فقط)
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('audio/')) {
    cb(null, true);
  } else {
    cb(new Error('Not an audio file! Please upload an audio file.'), false);
  }
};

const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB Max
});

module.exports = upload;