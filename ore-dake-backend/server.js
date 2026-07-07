const express = require('express');
const path = require('path'); // <-- هذا هو السطر الناقص!
const cors = require('cors');
require('dotenv').config();

const audioRoutes = require('./routes/audioRoutes');

const app = express();

// إعدادات الـ CORS
app.use(cors({
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST'],
}));

app.use(express.json());

// جعل مجلد التخزين متاحاً للواجهة الأمامية
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ربط مسارات الصوت
app.use('/api/studio', audioRoutes);

app.get('/', (req, res) => {
    res.send('Ore Dake AI Studio Backend is Running.');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`[!] Gateway Server running efficiently on port ${PORT}`);
});