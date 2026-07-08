const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Absolute path so it works regardless of the process cwd, and create it on a
// fresh build/clone (git doesn't track empty dirs) so uploads never ENOENT.
const uploadDir = path.join(__dirname, '..', 'public', 'uploads', 'videos');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 500 * 1024 * 1024 }, // 500MB cap — keep in sync with nginx client_max_body_size
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('video/')) {
            cb(null, true);
        } else {
            cb(new Error('Hanya file video yang diizinkan!'), false);
        }
    }
});

module.exports = upload;
