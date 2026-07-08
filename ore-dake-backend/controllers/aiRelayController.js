const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const ffmpeg = require('fluent-ffmpeg');
const ffmpegPath = require('ffmpeg-static');
ffmpeg.setFfmpegPath(ffmpegPath);

// 🧠 مخزن داخلي لتتبع حالة المهام في الخلفية (In-Memory Job Tracker)
const activeJobs = {};

const sanitizeAudio = (inputPath, outputPath) => {
  return new Promise((resolve, reject) => {
    ffmpeg(inputPath)
      .toFormat('wav')
      .audioFrequency(44100)
      .audioChannels(2)
      .on('end', () => resolve(outputPath))
      .on('error', (err) => reject(err))
      .save(outputPath);
  });
};

// 1. استقبال الطلب وإنشاء المهمة فوراً دون انتظار بايثون
const processAudio = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No audio file provided.' });
    }

    const jobId = 'job_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    const originalUploadedPath = path.resolve(req.file.path);
    const sanitizedFilePath = path.join(path.dirname(originalUploadedPath), `pure_${req.file.filename}.wav`);

    // تسجيل المهمة في المخزن كـ "تحت المعالجة"
    activeJobs[jobId] = { status: 'processing', progress: 10, fileUrl: null, error: null };

    // الرد الفوري على المتصفح بـ رقم المهمة لتحرير الواجهة تماماً!
    res.status(202).json({ success: true, jobId: jobId, message: 'Task queued successfully.' });

    // 🚀 بدء المعالجة في الخلفية (Background Asynchronous Execution)
    (async () => {
      try {
        await sanitizeAudio(originalUploadedPath, sanitizedFilePath);
        activeJobs[jobId].progress = 40;

        const pythonScriptPath = path.join(__dirname, '../../ore-dake-ai-engine/ai_studio.py');
        const pythonExecutable = path.join(__dirname, '../../ore-dake-ai-engine/venv/Scripts/python.exe');
        const effectsConfig = req.body.effects || '{}';

        const pythonProcess = spawn(pythonExecutable, [pythonScriptPath, sanitizedFilePath, effectsConfig]);
        let pythonOutput = '';

        pythonProcess.stdout.on('data', (data) => { pythonOutput += data.toString(); });

        pythonProcess.on('close', (code) => {
          try {
            const jsonMatch = pythonOutput.match(/{.*}/);
            if (code === 0 && jsonMatch) {
              const result = JSON.parse(jsonMatch[0]);
              if (result.success) {
                const processedFileName = path.basename(result.processed_file);
                
                // تحديث حالة المهمة بنجاح وتوفير رابط الملف
                activeJobs[jobId] = {
                  status: 'completed',
                  progress: 100,
                  fileUrl: `http://localhost:5000/uploads/${processedFileName}`
                };
              } else {
                activeJobs[jobId] = { status: 'failed', error: result.error };
              }
            } else {
              activeJobs[jobId] = { status: 'failed', error: 'Python core failure.' };
            }
          } catch (e) {
            activeJobs[jobId] = { status: 'failed', error: 'Failed to parse engine response.' };
          } finally {
            // تنظيف الملفات المؤقتة الخام
            fs.unlink(originalUploadedPath, () => {});
            fs.unlink(sanitizedFilePath, () => {});
          }
        });
      } catch (err) {
        activeJobs[jobId] = { status: 'failed', error: err.message };
      }
    })();

  } catch (error) {
    console.error('Queue Error:', error);
    res.status(500).json({ success: false, message: 'Server Error during queuing.' });
  }
};

// 2. نقطة فحص خفيفة يستدعيها المتصفح كل ثانية (Polling Endpoint)
const getJobStatus = (req, res) => {
  const { jobId } = req.params;
  const job = activeJobs[jobId];

  if (!job) {
    return res.status(404).json({ success: false, message: 'Job not found.' });
  }

  res.status(200).json({ success: true, ...job });

  // تنظيف الذاكرة بعد اكتمال المهمة واستلام المتصفح لها
  if (job.status === 'completed' || job.status === 'failed') {
    delete activeJobs[jobId];
  }
};


// دالة المعاينة الفورية المحمية (Live Preview)
const processPreview = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No audio preview file.' });
    }

    const originalUploadedPath = path.resolve(req.file.path);
    // 🌟 1. تجهيز مسار للملف المغسول
    const sanitizedFilePath = path.join(path.dirname(originalUploadedPath), `preview_pure_${req.file.filename}.wav`);

    // 🌟 2. تمرير الملف عبر محطة الغسيل أولاً (لمنع انهيار بايثون)
    try {
      await sanitizeAudio(originalUploadedPath, sanitizedFilePath);
    } catch (err) {
      return res.status(500).json({ success: false, error: 'Failed to format preview audio.' });
    }

    const effectsConfig = req.body.effects || '{}';
    const pythonScriptPath = path.join(__dirname, '../../ore-dake-ai-engine/ai_studio.py');
    const pythonExecutable = path.join(__dirname, '../../ore-dake-ai-engine/venv/Scripts/python.exe');

    // 3. إرسال الملف المغسول إلى بايثون
    const pythonProcess = spawn(pythonExecutable, [pythonScriptPath, sanitizedFilePath, effectsConfig]);
    let pythonOutput = '';
    let pythonError = ''; // لالتقاط أي خطأ من بايثون

    pythonProcess.stdout.on('data', (data) => { pythonOutput += data.toString(); });
    pythonProcess.stderr.on('data', (data) => { pythonError += data.toString(); });

    pythonProcess.on('close', (code) => {
      if (code === 0) {
        try {
          const jsonMatch = pythonOutput.match(/{.*}/);
          if (jsonMatch) {
            const result = JSON.parse(jsonMatch[0]);
            if (result.success) {
              const fileName = path.basename(result.processed_file);
              res.status(200).json({
                success: true,
                previewUrl: `http://localhost:5000/uploads/${fileName}`
              });
            } else {
              res.status(500).json({ success: false, error: result.error });
            }
          }
        } catch (e) {
          res.status(500).json({ success: false, error: 'Failed to parse python preview output.' });
        }
      } else {
        // طباعة خطأ بايثون في الـ Terminal لكي نعرف السبب الحقيقي إذا فشل
        console.error('\n[Python Preview Error]:', pythonError); 
        res.status(500).json({ success: false, error: 'Preview engine crashed.', details: pythonError });
      }

      // 4. تنظيف الملفات المؤقتة لتوفير المساحة
      fs.unlink(originalUploadedPath, () => {});
      fs.unlink(sanitizedFilePath, () => {});
    });

  } catch (error) {
    console.error('Preview Endpoint Error:', error);
    res.status(500).json({ success: false, message: 'Preview Server Error' });
  }
};



// تأكد من تصديرها مع الديدان الأخرى في أسفل الملف:
module.exports = { processAudio, getJobStatus, processPreview };
