const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const ffmpeg = require('fluent-ffmpeg');
const ffmpegPath = require('ffmpeg-static');
ffmpeg.setFfmpegPath(ffmpegPath);

// ... (باقي الكود كما هو)
// دالة مساعدة لتحويل وتوحيد صيغة أي ملف إلى WAV نقي
const sanitizeAudio = (inputPath, outputPath) => {
  return new Promise((resolve, reject) => {
    console.log(`[!] Sanitizing audio format with FFmpeg...`);
    ffmpeg(inputPath)
      .toFormat('wav')
      .audioFrequency(44100) // توحيد التردد لمعيار الاستوديوهات
      .audioChannels(2)      // توحيد القنوات إلى Stereo
      .on('end', () => {
        console.log(`[x] Audio sanitized successfully.`);
        resolve(outputPath);
      })
      .on('error', (err) => {
        console.error(`[FFmpeg Error]: ${err.message}`);
        reject(err);
      })
      .save(outputPath);
  });
};

const processAudio = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No audio file provided.' });
    }

   // ... (تحت السطر الذي يقرأ الملف)
const originalUploadedPath = path.resolve(req.file.path);
console.log(`[x] Received raw file: ${req.file.originalname}`);

// 🌟 الجديد: استخراج إعدادات الفلاتر من الطلب (أو إرسال كائن فارغ كاحتياطي)
const effectsConfig = req.body.effects || '{}';
    // تجهيز مسار للملف "المغسول" والنقي
    const sanitizedFilePath = path.join(path.dirname(originalUploadedPath), `pure_${req.file.filename}.wav`);

    // 1. تمرير الملف عبر محطة الغسيل (FFmpeg)
    try {
      await sanitizeAudio(originalUploadedPath, sanitizedFilePath);
    } catch (err) {
      return res.status(500).json({ success: false, error: 'Failed to read or format the uploaded audio file.' });
    }

    // 2. إرسال الملف النقي إلى بايثون
    const pythonScriptPath = path.join(__dirname, '../../ore-dake-ai-engine/pedalboard_rack.py'); // تأكد من اسم الملف
    const pythonExecutable = path.join(__dirname, '../../ore-dake-ai-engine/venv/Scripts/python.exe');

    console.log(`[!] Initiating Python AI Engine...`);
    
    // استدعاء ملف ai_studio.py (نقطة الدخول) وليس مكتبة الفلاتر مباشرة
    const entryScript = path.join(__dirname, '../../ore-dake-ai-engine/ai_studio.py');
// 🌟 الجديد: إضافة effectsConfig للمصفوفة
    const pythonProcess = spawn(pythonExecutable, [entryScript, sanitizedFilePath, effectsConfig]);
    let pythonOutput = '';

    pythonProcess.stdout.on('data', (data) => {
      pythonOutput += data.toString();
      console.log(`[Python Log]: ${data.toString().trim()}`);
    });

    pythonProcess.stderr.on('data', (data) => {
      console.error(`[Python Error]: ${data.toString()}`);
    });

    pythonProcess.on('close', (code) => {
      console.log(`[!] Python process exited with code ${code}`);
      
      try {
        const jsonMatch = pythonOutput.match(/{.*}/);
        if (jsonMatch) {
          const result = JSON.parse(jsonMatch[0]);
          
          if (result.success) {
            const processedFileName = path.basename(result.processed_file);
            const fileUrl = `http://localhost:5000/uploads/${processedFileName}`;

            res.status(200).json({
              success: true,
              message: 'Audio processed successfully by AI Engine!',
              fileUrl: fileUrl
            });
            
            // تنظيف الملفات المؤقتة لتوفير المساحة
            fs.unlink(originalUploadedPath, () => {});
            fs.unlink(sanitizedFilePath, () => {});

          } else {
            res.status(500).json({ success: false, error: result.error });
          }
        } else {
          res.status(500).json({ success: false, error: 'Invalid response from AI Engine.' });
        }
      } catch (e) {
        res.status(500).json({ success: false, error: 'Failed to parse AI Engine output.' });
      }
    });

  } catch (error) {
    console.error('Error processing audio:', error);
    res.status(500).json({ success: false, message: 'Server Error during processing.' });
  }
};

module.exports = { processAudio };